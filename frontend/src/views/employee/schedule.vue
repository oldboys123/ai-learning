<template>
  <div class="schedule-page">
    <!-- 搜索表单 -->
    <div class="search-form">
      <el-form :model="searchForm" inline>
        <el-form-item label="员工">
          <el-select v-model="searchForm.employeeId" placeholder="选择员工" clearable filterable>
            <el-option
              v-for="emp in employeeStore.employeeList"
              :key="emp.id"
              :label="emp.fullName"
              :value="emp.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="日期范围">
          <el-date-picker
            v-model="dateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            value-format="YYYY-MM-DD"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">
            <el-icon><Search /></el-icon>搜索
          </el-button>
          <el-button @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>
    </div>

    <!-- 操作栏 -->
    <div class="table-operations">
      <div class="left">
        <el-button type="primary" @click="handleAdd">
          <el-icon><Plus /></el-icon>新增排班
        </el-button>
      </div>
      <div class="right">
        <el-radio-group v-model="viewMode">
          <el-radio-button value="list">列表视图</el-radio-button>
          <el-radio-button value="calendar">日历视图</el-radio-button>
        </el-radio-group>
      </div>
    </div>

    <!-- 列表视图 -->
    <el-table v-if="viewMode === 'list'" :data="employeeStore.scheduleList" stripe v-loading="employeeStore.scheduleLoading">
      <el-table-column prop="employeeName" label="员工姓名" width="120">
        <template #default="{ row }">
          {{ getEmployeeName(row.employeeId) }}
        </template>
      </el-table-column>
      <el-table-column prop="scheduleDate" label="排班日期" width="120" />
      <el-table-column prop="shiftType" label="班次类型" width="120">
        <template #default="{ row }">
          <el-tag :type="getShiftTypeType(row.shiftType)">
            {{ getShiftTypeLabel(row.shiftType) }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="shiftStart" label="上班时间" width="120" />
      <el-table-column prop="shiftEnd" label="下班时间" width="120" />
      <el-table-column prop="status" label="状态" width="100">
        <template #default="{ row }">
          <el-tag :type="row.status === 'SCHEDULED' ? 'primary' : row.status === 'COMPLETED' ? 'success' : 'danger'">
            {{ getStatusLabel(row.status) }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="notes" label="备注" show-overflow-tooltip />
      <el-table-column label="操作" width="200" fixed="right">
        <template #default="{ row }">
          <el-button type="primary" link @click="handleEdit(row)">编辑</el-button>
          <el-button type="danger" link @click="handleDelete(row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <!-- 日历视图 -->
    <div v-else class="calendar-view">
      <el-calendar v-model="calendarDate">
        <template #date-cell="{ data }">
          <div class="calendar-cell">
            <div class="date">{{ data.day.split('-')[2] }}</div>
            <div class="schedules">
              <el-tag
                v-for="schedule in getSchedulesByDate(data.day)"
                :key="schedule.id"
                size="small"
                :type="getShiftTypeType(schedule.shiftType)"
                class="schedule-tag"
              >
                {{ getEmployeeName(schedule.employeeId) }} - {{ getShiftTypeLabel(schedule.shiftType) }}
              </el-tag>
            </div>
          </div>
        </template>
      </el-calendar>
    </div>

    <!-- 分页 -->
    <div v-if="viewMode === 'list'" class="pagination">
      <el-pagination
        v-model:current-page="pagination.page"
        v-model:page-size="pagination.pageSize"
        :page-sizes="[10, 20, 50, 100]"
        :total="pagination.total"
        layout="total, sizes, prev, pager, next, jumper"
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
      />
    </div>

    <!-- 新增/编辑对话框 -->
    <el-dialog
      v-model="dialogVisible"
      :title="isEdit ? '编辑排班' : '新增排班'"
      width="500px"
    >
      <el-form :model="form" :rules="formRules" ref="formRef" label-width="100px">
        <el-form-item label="员工" prop="employeeId">
          <el-select v-model="form.employeeId" placeholder="选择员工" filterable style="width: 100%">
            <el-option
              v-for="emp in employeeStore.employeeList"
              :key="emp.id"
              :label="emp.fullName"
              :value="emp.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="排班日期" prop="scheduleDate">
          <el-date-picker
            v-model="form.scheduleDate"
            type="date"
            placeholder="选择日期"
            value-format="YYYY-MM-DD"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="班次类型" prop="shiftType">
          <el-select v-model="form.shiftType" placeholder="选择班次" style="width: 100%">
            <el-option label="早班" value="MORNING" />
            <el-option label="中班" value="AFTERNOON" />
            <el-option label="晚班" value="NIGHT" />
            <el-option label="随叫随到" value="ON_CALL" />
          </el-select>
        </el-form-item>
        <el-form-item label="上班时间" prop="shiftStart">
          <el-time-picker
            v-model="form.shiftStart"
            placeholder="选择时间"
            format="HH:mm"
            value-format="HH:mm:ss"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="下班时间" prop="shiftEnd">
          <el-time-picker
            v-model="form.shiftEnd"
            placeholder="选择时间"
            format="HH:mm"
            value-format="HH:mm:ss"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="备注">
          <el-input v-model="form.notes" type="textarea" :rows="3" placeholder="请输入备注" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit" :loading="submitLoading">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, computed } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { FormInstance, FormRules } from 'element-plus'
import type { EmployeeSchedule } from '@/types/models'
import { useEmployeeStore } from '@/stores/modules/employee'

const employeeStore = useEmployeeStore()

// 视图模式
const viewMode = ref<'list' | 'calendar'>('list')
const calendarDate = ref(new Date())

// 搜索表单
const searchForm = reactive({
  employeeId: undefined as number | undefined,
  startDate: '',
  endDate: ''
})

const dateRange = computed({
  get: () => {
    if (searchForm.startDate && searchForm.endDate) {
      return [searchForm.startDate, searchForm.endDate]
    }
    return []
  },
  set: (val: string[]) => {
    if (val && val.length === 2) {
      searchForm.startDate = val[0]
      searchForm.endDate = val[1]
    } else {
      searchForm.startDate = ''
      searchForm.endDate = ''
    }
  }
})

// 分页
const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0
})

// 对话框
const dialogVisible = ref(false)
const isEdit = ref(false)
const formRef = ref<FormInstance>()
const form = reactive({
  id: 0,
  employeeId: undefined as number | undefined,
  scheduleDate: '',
  shiftType: 'MORNING' as 'MORNING' | 'AFTERNOON' | 'NIGHT' | 'ON_CALL',
  shiftStart: '08:00:00',
  shiftEnd: '16:00:00',
  notes: ''
})

const formRules: FormRules = {
  employeeId: [{ required: true, message: '请选择员工', trigger: 'change' }],
  scheduleDate: [{ required: true, message: '请选择排班日期', trigger: 'change' }],
  shiftType: [{ required: true, message: '请选择班次类型', trigger: 'change' }],
  shiftStart: [{ required: true, message: '请选择上班时间', trigger: 'change' }],
  shiftEnd: [{ required: true, message: '请选择下班时间', trigger: 'change' }]
}

const submitLoading = ref(false)

// 获取员工名称
const getEmployeeName = (employeeId: number) => {
  const employee = employeeStore.employeeList.find(e => e.id === employeeId)
  return employee?.fullName || '未知'
}

// 获取班次类型标签
const getShiftTypeLabel = (type: string) => {
  const map: Record<string, string> = {
    MORNING: '早班',
    AFTERNOON: '中班',
    NIGHT: '晚班',
    ON_CALL: '随叫随到'
  }
  return map[type] || type
}

// 获取班次类型样式
const getShiftTypeType = (type: string) => {
  const map: Record<string, any> = {
    MORNING: 'success',
    AFTERNOON: 'warning',
    NIGHT: 'danger',
    ON_CALL: 'info'
  }
  return map[type] || ''
}

// 获取状态标签
const getStatusLabel = (status: string) => {
  const map: Record<string, string> = {
    SCHEDULED: '已排班',
    COMPLETED: '已完成',
    CANCELLED: '已取消'
  }
  return map[status] || status
}

// 获取某天的排班
const getSchedulesByDate = (date: string) => {
  return employeeStore.scheduleList.filter(s => s.scheduleDate === date)
}

// 获取列表
const getList = async () => {
  const result = await employeeStore.getScheduleList({
    page: pagination.page,
    pageSize: pagination.pageSize,
    employeeId: searchForm.employeeId,
    startDate: searchForm.startDate,
    endDate: searchForm.endDate
  })
  pagination.total = result.total
}

// 获取员工列表
const getEmployeeList = async () => {
  await employeeStore.getEmployeeList({
    page: 1,
    pageSize: 100
  })
}

// 搜索
const handleSearch = () => {
  pagination.page = 1
  getList()
}

// 重置
const handleReset = () => {
  searchForm.employeeId = undefined
  searchForm.startDate = ''
  searchForm.endDate = ''
  handleSearch()
}

// 新增
const handleAdd = () => {
  isEdit.value = false
  form.id = 0
  form.employeeId = undefined
  form.scheduleDate = ''
  form.shiftType = 'MORNING'
  form.shiftStart = '08:00:00'
  form.shiftEnd = '16:00:00'
  form.notes = ''
  dialogVisible.value = true
}

// 编辑
const handleEdit = (row: EmployeeSchedule) => {
  isEdit.value = true
  form.id = row.id
  form.employeeId = row.employeeId
  form.scheduleDate = row.scheduleDate
  form.shiftType = row.shiftType
  form.shiftStart = row.shiftStart
  form.shiftEnd = row.shiftEnd
  form.notes = row.notes || ''
  dialogVisible.value = true
}

// 提交
const handleSubmit = async () => {
  if (!formRef.value) return
  
  await formRef.value.validate(async (valid) => {
    if (valid) {
      submitLoading.value = true
      try {
        if (isEdit.value) {
          await employeeStore.updateSchedule(form.id, {
            employeeId: form.employeeId,
            scheduleDate: form.scheduleDate,
            shiftType: form.shiftType,
            shiftStart: form.shiftStart,
            shiftEnd: form.shiftEnd,
            notes: form.notes
          })
          ElMessage.success('更新成功')
        } else {
          await employeeStore.createSchedule({
            employeeId: form.employeeId!,
            scheduleDate: form.scheduleDate,
            shiftType: form.shiftType,
            shiftStart: form.shiftStart,
            shiftEnd: form.shiftEnd,
            notes: form.notes
          })
          ElMessage.success('创建成功')
        }
        dialogVisible.value = false
        getList()
      } catch (error: any) {
        ElMessage.error(error.message || '操作失败')
      } finally {
        submitLoading.value = false
      }
    }
  })
}

// 删除
const handleDelete = async (row: EmployeeSchedule) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除 ${getEmployeeName(row.employeeId)} ${row.scheduleDate} 的排班吗？`,
      '提示',
      { type: 'warning' }
    )
    await employeeStore.deleteSchedule(row.id)
    ElMessage.success('删除成功')
    getList()
  } catch (error: any) {
    if (error !== 'cancel') {
      ElMessage.error(error.message || '删除失败')
    }
  }
}

// 分页变化
const handleSizeChange = (val: number) => {
  pagination.pageSize = val
  getList()
}

const handleCurrentChange = (val: number) => {
  pagination.page = val
  getList()
}

onMounted(() => {
  getEmployeeList()
  getList()
})
</script>

<style scoped lang="scss">
.schedule-page {
  .search-form {
    margin-bottom: 20px;
    padding: 20px;
    background: #f5f7fa;
    border-radius: 4px;
  }

  .table-operations {
    margin-bottom: 20px;
    display: flex;
    justify-content: space-between;
    align-items: center;
  }

  .pagination {
    display: flex;
    justify-content: flex-end;
    margin-top: 24px;
  }

  .calendar-view {
    .calendar-cell {
      min-height: 80px;
      
      .date {
        font-weight: bold;
        margin-bottom: 5px;
      }
      
      .schedules {
        display: flex;
        flex-direction: column;
        gap: 2px;
        
        .schedule-tag {
          font-size: 10px;
          padding: 0 4px;
          height: 18px;
          line-height: 16px;
        }
      }
    }
  }
}
</style>
