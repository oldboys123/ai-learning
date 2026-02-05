<template>
  <div class="customer-list-page">
    <!-- 搜索表单 -->
    <div class="search-form">
      <el-form :model="searchForm" inline>
        <el-form-item label="客户姓名">
          <el-input v-model="searchForm.keyword" placeholder="请输入客户姓名" clearable />
        </el-form-item>
        <el-form-item label="客户类型">
          <el-select v-model="searchForm.customerType" placeholder="全部类型" clearable>
            <el-option label="普通客户" value="REGULAR" />
            <el-option label="VIP客户" value="VIP" />
            <el-option label="企业客户" value="CORPORATE" />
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
          <el-icon><Plus /></el-icon>新增客户
        </el-button>
        <el-button @click="handleExportList">
          <el-icon><Download /></el-icon>导出列表
        </el-button>
      </div>
    </div>

    <!-- 数据表格 -->
    <el-table :data="customerList" stripe v-loading="loading">
      <el-table-column prop="customerNumber" label="客户编号" width="150" />
      <el-table-column prop="fullName" label="姓名" width="120" />
      <el-table-column prop="phone" label="手机号" width="150" />
      <el-table-column prop="idCard" label="身份证号" width="180">
        <template #default="{ row }">
          {{ formatIdCard(row.idCard) }}
        </template>
      </el-table-column>
      <el-table-column prop="customerType" label="客户类型" width="120">
        <template #default="{ row }">
          <el-tag :type="getCustomerTypeType(row.customerType)">
            {{ CustomerTypeMap[row.customerType] }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="memberLevel" label="会员等级" width="120" />
      <el-table-column prop="totalSpent" label="总消费" width="120">
        <template #default="{ row }">
          ¥{{ row.totalSpent }}
        </template>
      </el-table-column>
      <el-table-column prop="totalNights" label="入住天数" width="100" />
      <el-table-column label="操作" width="280" fixed="right">
        <template #default="{ row }">
          <el-button type="primary" link @click="handleView(row)">查看</el-button>
          <el-button type="primary" link @click="handleEdit(row)">编辑</el-button>
          <el-button type="danger" link @click="handleDelete(row)">删除</el-button>
          <el-dropdown @command="(cmd) => handleReimbursementCommand(cmd, row)" style="margin-left: 8px;">
            <el-button type="success" link>
              报销<el-icon class="el-icon--right"><arrow-down /></el-icon>
            </el-button>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item command="print">
                  <el-icon><Printer /></el-icon>打印报销单
                </el-dropdown-item>
                <el-dropdown-item command="pdf">
                  <el-icon><Document /></el-icon>导出PDF
                </el-dropdown-item>
                <el-dropdown-item command="excel">
                  <el-icon><DocumentChecked /></el-icon>导出Excel
                </el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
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
      :title="isEdit ? '编辑客户' : '新增客户'"
      width="600px"
    >
      <el-form :model="form" :rules="formRules" ref="formRef" label-width="100px">
        <el-form-item label="姓名" required>
          <el-col :span="11">
            <el-form-item prop="firstName">
              <el-input v-model="form.firstName" placeholder="姓" />
            </el-form-item>
          </el-col>
          <el-col :span="11" :offset="2">
            <el-form-item prop="lastName">
              <el-input v-model="form.lastName" placeholder="名" />
            </el-form-item>
          </el-col>
        </el-form-item>
        <el-form-item label="手机号" prop="phone">
          <el-input v-model="form.phone" placeholder="请输入手机号" />
        </el-form-item>
        <el-form-item label="身份证号" prop="idCard">
          <el-input v-model="form.idCard" placeholder="请输入身份证号" />
        </el-form-item>
        <el-form-item label="邮箱">
          <el-input v-model="form.email" placeholder="请输入邮箱" />
        </el-form-item>
        <el-form-item label="客户类型">
          <el-select v-model="form.customerType" style="width: 100%">
            <el-option label="普通客户" value="REGULAR" />
            <el-option label="VIP客户" value="VIP" />
            <el-option label="企业客户" value="CORPORATE" />
          </el-select>
        </el-form-item>
        <el-form-item label="备注">
          <el-input v-model="form.remark" type="textarea" :rows="3" placeholder="请输入备注" />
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
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { FormInstance, FormRules } from 'element-plus'
import { useCustomerStore } from '@/stores/modules/customer'
import { useOrderStore } from '@/stores/modules/order'
import type { Customer } from '@/types/models'
import { CustomerTypeMap } from '@/types/index'
import { formatIdCard } from '@/utils/format'
import { 
  printReimbursement, 
  exportToPDF, 
  exportToExcel, 
  exportCustomerListToExcel 
} from '@/utils/export'

const router = useRouter()
const customerStore = useCustomerStore()
const orderStore = useOrderStore()

// 搜索表单
const searchForm = reactive({
  keyword: '',
  customerType: ''
})

// 分页
const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0
})

// 数据
const customerList = ref<Customer[]>([])
const loading = ref(false)

// 对话框
const dialogVisible = ref(false)
const isEdit = ref(false)
const formRef = ref<FormInstance>()
const form = reactive({
  id: 0,
  firstName: '',
  lastName: '',
  phone: '',
  idCard: '',
  email: '',
  customerType: 'REGULAR',
  remark: ''
})

const formRules: FormRules = {
  firstName: [{ required: true, message: '请输入姓', trigger: 'blur' }],
  lastName: [{ required: true, message: '请输入名', trigger: 'blur' }],
  phone: [{ required: true, message: '请输入手机号', trigger: 'blur' }],
  idCard: [{ required: true, message: '请输入身份证号', trigger: 'blur' }]
}

const submitLoading = ref(false)

// 获取客户类型样式
const getCustomerTypeType = (type: string) => {
  const typeMap: Record<string, string> = {
    'REGULAR': '',
    'VIP': 'warning',
    'CORPORATE': 'success'
  }
  return typeMap[type] || ''
}

// 获取列表
const getList = async () => {
  loading.value = true
  try {
    const res = await customerStore.getCustomerList({
      page: pagination.page,
      pageSize: pagination.pageSize,
      ...searchForm
    })
    customerList.value = res.list
    pagination.total = res.total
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
  searchForm.customerType = ''
  handleSearch()
}

// 查看
const handleView = (row: Customer) => {
  router.push(`/customer/detail/${row.id}`)
}

// 新增
const handleAdd = () => {
  isEdit.value = false
  form.id = 0
  form.firstName = ''
  form.lastName = ''
  form.phone = ''
  form.idCard = ''
  form.email = ''
  form.customerType = 'REGULAR'
  form.remark = ''
  dialogVisible.value = true
}

// 编辑
const handleEdit = (row: Customer) => {
  isEdit.value = true
  form.id = row.id
  form.firstName = row.firstName
  form.lastName = row.lastName
  form.phone = row.phone
  form.idCard = row.idCard
  form.email = row.email || ''
  form.customerType = row.customerType
  form.remark = row.remark || ''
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
          await customerStore.updateCustomer(form.id, form)
          ElMessage.success('更新成功')
        } else {
          await customerStore.createCustomer({
            ...form,
            customerNumber: 'CUS' + Date.now()
          })
          ElMessage.success('创建成功')
        }
        dialogVisible.value = false
        getList()
      } finally {
        submitLoading.value = false
      }
    }
  })
}

// 删除
const handleDelete = async (row: Customer) => {
  try {
    await ElMessageBox.confirm('确定要删除该客户吗？', '提示', { type: 'warning' })
    await customerStore.deleteCustomer(row.id)
    ElMessage.success('删除成功')
    getList()
  } catch {}
}

// 导出客户列表
const handleExportList = () => {
  try {
    exportCustomerListToExcel(customerList.value)
    ElMessage.success('客户列表导出成功')
  } catch (error) {
    ElMessage.error('导出失败：' + (error as Error).message)
  }
}

// 处理报销单命令
const handleReimbursementCommand = async (command: string, row: Customer) => {
  try {
    // 获取客户的订单数据
    // 这里使用模拟数据，实际项目中应该从API获取
    const mockOrders = [
      {
        id: 1,
        orderNumber: 'ORD20250101001',
        checkInDate: '2025-01-10',
        checkOutDate: '2025-01-15',
        totalAmount: 2500,
        rooms: [
          {
            id: 1,
            roomId: 101,
            roomPrice: 500,
            room: {
              roomNumber: '801',
              roomType: { name: '豪华大床房' }
            }
          }
        ]
      },
      {
        id: 2,
        orderNumber: 'ORD20250120001',
        checkInDate: '2025-01-20',
        checkOutDate: '2025-01-22',
        totalAmount: 1200,
        rooms: [
          {
            id: 2,
            roomId: 102,
            roomPrice: 600,
            room: {
              roomNumber: '1202',
              roomType: { name: '商务套房' }
            }
          }
        ]
      }
    ]

    switch (command) {
      case 'print':
        printReimbursement(row, mockOrders as any)
        ElMessage.success('报销单打印窗口已打开')
        break
      case 'pdf':
        await exportToPDF(row, mockOrders as any)
        ElMessage.success('PDF导出成功')
        break
      case 'excel':
        exportToExcel(row, mockOrders as any)
        ElMessage.success('Excel导出成功')
        break
    }
  } catch (error) {
    ElMessage.error('操作失败：' + (error as Error).message)
  }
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
.customer-list-page {
  .pagination {
    display: flex;
    justify-content: flex-end;
    margin-top: 24px;
  }
  
  :deep(.el-dropdown) {
    vertical-align: middle;
  }
}
</style>
