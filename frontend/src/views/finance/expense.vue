<template>
  <div class="expense-page">
    <!-- 搜索表单 -->
    <div class="search-form">
      <el-form :model="searchForm" inline>
        <el-form-item label="日期">
          <el-date-picker
            v-model="searchForm.dateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            value-format="YYYY-MM-DD"
          />
        </el-form-item>
        <el-form-item label="支出类型">
          <el-select v-model="searchForm.expenseType" placeholder="全部类型" clearable>
            <el-option label="工资" value="SALARY" />
            <el-option label="房租" value="RENT" />
            <el-option label="维修" value="MAINTENANCE" />
            <el-option label="水电" value="UTILITY" />
            <el-option label="物料" value="SUPPLY" />
            <el-option label="其他" value="OTHER" />
          </el-select>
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
          <el-icon><Plus /></el-icon>记录支出
        </el-button>
      </div>
    </div>

    <!-- 数据表格 -->
    <el-table :data="expenseList" stripe v-loading="loading">
      <el-table-column prop="id" label="ID" width="80" />
      <el-table-column prop="expenseDate" label="日期" width="120">
        <template #default="{ row }">
          {{ formatDate(row.expenseDate) }}
        </template>
      </el-table-column>
      <el-table-column prop="expenseType" label="类型" width="120">
        <template #default="{ row }">
          <el-tag type="warning">{{ ExpenseTypeMap[row.expenseType as ExpenseType] }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="description" label="描述" />
      <el-table-column prop="amount" label="金额" width="120">
        <template #default="{ row }">
          <span class="amount">¥{{ row.amount }}</span>
        </template>
      </el-table-column>
      <el-table-column prop="status" label="状态" width="100">
        <template #default="{ row }">
          <el-tag :type="getStatusType(row.status)">
            {{ getStatusLabel(row.status) }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="操作" width="150" fixed="right">
        <template #default="{ row }">
          <el-button type="primary" link @click="handleEdit(row)">编辑</el-button>
          <el-button type="danger" link @click="handleDelete(row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <!-- 分页 -->
    <div class="pagination">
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
      :title="isEdit ? '编辑支出' : '记录支出'"
      width="500px"
    >
      <el-form :model="form" :rules="formRules" ref="formRef" label-width="100px">
        <el-form-item label="支出类型" prop="expenseType">
          <el-select v-model="form.expenseType" placeholder="请选择类型" style="width: 100%">
            <el-option label="工资" value="SALARY" />
            <el-option label="房租" value="RENT" />
            <el-option label="维修" value="MAINTENANCE" />
            <el-option label="水电" value="UTILITY" />
            <el-option label="物料" value="SUPPLY" />
            <el-option label="其他" value="OTHER" />
          </el-select>
        </el-form-item>
        <el-form-item label="金额" prop="amount">
          <el-input-number v-model="form.amount" :min="0" :precision="2" style="width: 100%" />
        </el-form-item>
        <el-form-item label="日期" prop="expenseDate">
          <el-date-picker v-model="form.expenseDate" type="date" placeholder="选择日期" style="width: 100%" />
        </el-form-item>
        <el-form-item label="描述" prop="description">
          <el-input v-model="form.description" type="textarea" :rows="3" placeholder="请输入描述" />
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
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { FormInstance, FormRules } from 'element-plus'
import { ExpenseType, ExpenseTypeMap } from '@/types/index'
import { formatDate } from '@/utils/format'

// 搜索表单
const searchForm = reactive({
  dateRange: [] as string[],
  expenseType: ''
})

// 分页
const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0
})

// 数据
const expenseList = ref<any[]>([])
const loading = ref(false)

// 模拟数据
const mockExpense = [
  {
    id: 1,
    expenseDate: '2025-01-30',
    expenseType: 'SALARY',
    description: '员工工资',
    amount: 50000,
    status: 'PAID'
  },
  {
    id: 2,
    expenseDate: '2025-01-30',
    expenseType: 'UTILITY',
    description: '水电费',
    amount: 8000,
    status: 'PAID'
  }
]

// 对话框
const dialogVisible = ref(false)
const isEdit = ref(false)
const formRef = ref<FormInstance>()
const form = reactive({
  id: 0,
  expenseType: '',
  amount: 0,
  expenseDate: '',
  description: ''
})

const formRules: FormRules = {
  expenseType: [{ required: true, message: '请选择支出类型', trigger: 'change' }],
  amount: [{ required: true, message: '请输入金额', trigger: 'blur' }],
  expenseDate: [{ required: true, message: '请选择日期', trigger: 'change' }]
}

const submitLoading = ref(false)

// 获取状态类型
const getStatusType = (status: string) => {
  const typeMap: Record<string, string> = {
    'PENDING': 'info',
    'APPROVED': 'warning',
    'PAID': 'success',
    'REJECTED': 'danger'
  }
  return typeMap[status] || 'info'
}

const getStatusLabel = (status: string) => {
  const labelMap: Record<string, string> = {
    'PENDING': '待审批',
    'APPROVED': '已审批',
    'PAID': '已支付',
    'REJECTED': '已拒绝'
  }
  return labelMap[status] || status
}

// 获取列表
const getList = async () => {
  loading.value = true
  try {
    await new Promise(resolve => setTimeout(resolve, 500))
    expenseList.value = mockExpense
    pagination.total = mockExpense.length
  } finally {
    loading.value = false
  }
}

// 搜索
const handleSearch = () => {
  pagination.page = 1
  getList()
}

// 重置
const handleReset = () => {
  searchForm.dateRange = []
  searchForm.expenseType = ''
  handleSearch()
}

// 新增
const handleAdd = () => {
  isEdit.value = false
  form.id = 0
  form.expenseType = ''
  form.amount = 0
  form.expenseDate = ''
  form.description = ''
  dialogVisible.value = true
}

// 编辑
const handleEdit = (row: any) => {
  isEdit.value = true
  form.id = row.id
  form.expenseType = row.expenseType
  form.amount = row.amount
  form.expenseDate = row.expenseDate
  form.description = row.description
  dialogVisible.value = true
}

// 提交
const handleSubmit = async () => {
  if (!formRef.value) return
  
  await formRef.value.validate(async (valid) => {
    if (valid) {
      submitLoading.value = true
      try {
        await new Promise(resolve => setTimeout(resolve, 500))
        ElMessage.success(isEdit.value ? '更新成功' : '创建成功')
        dialogVisible.value = false
        getList()
      } finally {
        submitLoading.value = false
      }
    }
  })
}

// 删除
const handleDelete = async (row: any) => {
  try {
    await ElMessageBox.confirm('确定要删除该记录吗？', '提示', { type: 'warning' })
    ElMessage.success('删除成功')
    getList()
  } catch {}
}

// 分页
const handleSizeChange = (val: number) => {
  pagination.pageSize = val
  getList()
}

const handleCurrentChange = (val: number) => {
  pagination.page = val
  getList()
}

onMounted(() => {
  getList()
})
</script>

<style scoped lang="scss">
.expense-page {
  .amount {
    color: #f5222d;
    font-weight: 500;
  }

  .pagination {
    display: flex;
    justify-content: flex-end;
    margin-top: 24px;
  }
}
</style>