<template>
  <div class="employee-list-page">
    <!-- 搜索表单 -->
    <div class="search-form">
      <el-form :model="searchForm" inline>
        <el-form-item label="员工姓名">
          <el-input v-model="searchForm.keyword" placeholder="请输入员工姓名" clearable />
        </el-form-item>
        <el-form-item label="部门">
          <el-select v-model="searchForm.department" placeholder="全部部门" clearable>
            <el-option label="管理层" value="管理层" />
            <el-option label="前厅部" value="前厅部" />
            <el-option label="客房部" value="客房部" />
            <el-option label="财务部" value="财务部" />
            <el-option label="餐饮部" value="餐饮部" />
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
          <el-icon><Plus /></el-icon>新增员工
        </el-button>
      </div>
    </div>

    <!-- 数据表格 -->
    <el-table :data="employeeList" stripe v-loading="loading">
      <el-table-column prop="employeeCode" label="员工编号" width="150" />
      <el-table-column prop="fullName" label="姓名" width="120" />
      <el-table-column prop="department" label="部门" width="120" />
      <el-table-column prop="position" label="职位" width="120" />
      <el-table-column prop="phone" label="手机号" width="150" />
      <el-table-column prop="hireDate" label="入职日期" width="120">
        <template #default="{ row }">
          {{ formatDate(row.hireDate) }}
        </template>
      </el-table-column>
      <el-table-column prop="employmentStatus" label="状态" width="100">
        <template #default="{ row }">
          <el-tag :type="getStatusType(row.employmentStatus)">
            {{ getStatusLabel(row.employmentStatus) }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="操作" width="200" fixed="right">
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
      :title="isEdit ? '编辑员工' : '新增员工'"
      width="600px"
    >
      <el-form :model="form" :rules="formRules" ref="formRef" label-width="100px">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="姓" prop="firstName">
              <el-input v-model="form.firstName" placeholder="请输入姓" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="名" prop="lastName">
              <el-input v-model="form.lastName" placeholder="请输入名" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="手机号" prop="phone">
          <el-input v-model="form.phone" placeholder="请输入手机号" />
        </el-form-item>
        <el-form-item label="邮箱" prop="email">
          <el-input v-model="form.email" placeholder="请输入邮箱" />
        </el-form-item>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="部门" prop="department">
              <el-select v-model="form.department" placeholder="请选择部门" style="width: 100%">
                <el-option label="管理层" value="管理层" />
                <el-option label="前厅部" value="前厅部" />
                <el-option label="客房部" value="客房部" />
                <el-option label="财务部" value="财务部" />
                <el-option label="餐饮部" value="餐饮部" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="职位" prop="position">
              <el-input v-model="form.position" placeholder="请输入职位" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="入职日期" prop="hireDate">
          <el-date-picker v-model="form.hireDate" type="date" placeholder="选择入职日期" style="width: 100%" />
        </el-form-item>
        <el-form-item label="状态">
          <el-radio-group v-model="form.employmentStatus">
            <el-radio label="ACTIVE">在职</el-radio>
            <el-radio label="INACTIVE">休假</el-radio>
            <el-radio label="TERMINATED">离职</el-radio>
          </el-radio-group>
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
import type { Employee } from '@/types/models'
import { formatDate } from '@/utils/format'

// 搜索表单
const searchForm = reactive({
  keyword: '',
  department: ''
})

// 分页
const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0
})

// 数据
const employeeList = ref<Employee[]>([])
const loading = ref(false)

// 模拟数据
const mockEmployees: Employee[] = [
  {
    id: 1,
    hotelId: 1,
    employeeCode: 'EMP202501010001',
    firstName: '李',
    lastName: '经理',
    fullName: '李经理',
    phone: '13900139000',
    email: 'manager@example.com',
    department: '管理层',
    position: '酒店经理',
    hireDate: '2020-01-01',
    employmentStatus: 'ACTIVE',
    salary: 15000,
    createdAt: '2025-01-01',
    updatedAt: '2025-01-30'
  },
  {
    id: 2,
    hotelId: 1,
    employeeCode: 'EMP202501010002',
    firstName: '王',
    lastName: '前台',
    fullName: '王前台',
    phone: '13900139001',
    email: 'wang@example.com',
    department: '前厅部',
    position: '前台主管',
    hireDate: '2021-03-15',
    employmentStatus: 'ACTIVE',
    salary: 6000,
    createdAt: '2025-01-01',
    updatedAt: '2025-01-30'
  }
]

// 对话框
const dialogVisible = ref(false)
const isEdit = ref(false)
const formRef = ref<FormInstance>()
const form = reactive({
  id: 0,
  firstName: '',
  lastName: '',
  phone: '',
  email: '',
  department: '',
  position: '',
  hireDate: '',
  employmentStatus: 'ACTIVE'
})

const formRules: FormRules = {
  firstName: [{ required: true, message: '请输入姓', trigger: 'blur' }],
  lastName: [{ required: true, message: '请输入名', trigger: 'blur' }],
  phone: [{ required: true, message: '请输入手机号', trigger: 'blur' }],
  department: [{ required: true, message: '请选择部门', trigger: 'change' }],
  position: [{ required: true, message: '请输入职位', trigger: 'blur' }]
}

const submitLoading = ref(false)

// 获取状态类型
const getStatusType = (status: string) => {
  const typeMap: Record<string, string> = {
    'ACTIVE': 'success',
    'INACTIVE': 'warning',
    'TERMINATED': 'danger'
  }
  return typeMap[status] || 'info'
}

const getStatusLabel = (status: string) => {
  const labelMap: Record<string, string> = {
    'ACTIVE': '在职',
    'INACTIVE': '休假',
    'TERMINATED': '离职'
  }
  return labelMap[status] || status
}

// 获取列表
const getList = async () => {
  loading.value = true
  try {
    await new Promise(resolve => setTimeout(resolve, 500))
    employeeList.value = mockEmployees
    pagination.total = mockEmployees.length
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
  searchForm.keyword = ''
  searchForm.department = ''
  handleSearch()
}

// 新增
const handleAdd = () => {
  isEdit.value = false
  form.id = 0
  form.firstName = ''
  form.lastName = ''
  form.phone = ''
  form.email = ''
  form.department = ''
  form.position = ''
  form.hireDate = ''
  form.employmentStatus = 'ACTIVE'
  dialogVisible.value = true
}

// 编辑
const handleEdit = (row: Employee) => {
  isEdit.value = true
  form.id = row.id
  form.firstName = row.firstName
  form.lastName = row.lastName
  form.phone = row.phone
  form.email = row.email || ''
  form.department = row.department
  form.position = row.position
  form.hireDate = row.hireDate
  form.employmentStatus = row.employmentStatus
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
const handleDelete = async (row: Employee) => {
  try {
    await ElMessageBox.confirm('确定要删除该员工吗？', '提示', { type: 'warning' })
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
.employee-list-page {
  .pagination {
    display: flex;
    justify-content: flex-end;
    margin-top: 24px;
  }
}
</style>