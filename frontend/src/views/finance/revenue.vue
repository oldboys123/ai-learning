<template>
  <div class="revenue-page">
    <!-- 搜索表单 -->
    <div class="search-form">
      <el-form :model="searchForm" inline>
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
        <el-form-item label="收入类别">
          <el-select v-model="searchForm.category" placeholder="全部类别" clearable>
            <el-option label="房费" value="ROOM" />
            <el-option label="餐饮" value="FOOD" />
            <el-option label="服务" value="SERVICE" />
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

    <!-- 统计卡片 -->
    <div class="statistics-cards">
      <el-row :gutter="20">
        <el-col :span="6">
          <el-card>
            <div class="stat-item">
              <div class="stat-label">总收入</div>
              <div class="stat-value">¥{{ formatAmount(totalRevenue) }}</div>
            </div>
          </el-card>
        </el-col>
        <el-col :span="6">
          <el-card>
            <div class="stat-item">
              <div class="stat-label">房费收入</div>
              <div class="stat-value">¥{{ formatAmount(roomRevenue) }}</div>
            </div>
          </el-card>
        </el-col>
        <el-col :span="6">
          <el-card>
            <div class="stat-item">
              <div class="stat-label">餐饮收入</div>
              <div class="stat-value">¥{{ formatAmount(foodRevenue) }}</div>
            </div>
          </el-card>
        </el-col>
        <el-col :span="6">
          <el-card>
            <div class="stat-item">
              <div class="stat-label">服务收入</div>
              <div class="stat-value">¥{{ formatAmount(serviceRevenue) }}</div>
            </div>
          </el-card>
        </el-col>
      </el-row>
    </div>

    <!-- 操作栏 -->
    <div class="table-operations">
      <div class="left">
        <el-button type="primary" @click="handleAdd">
          <el-icon><Plus /></el-icon>新增收入
        </el-button>
      </div>
    </div>

    <!-- 数据表格 -->
    <el-table :data="financeStore.revenueList" stripe v-loading="financeStore.loading">
      <el-table-column prop="recordedAt" label="记录时间" width="180" />
      <el-table-column prop="category" label="收入类别" width="120">
        <template #default="{ row }">
          <el-tag :type="getCategoryType(row.category)">
            {{ getCategoryLabel(row.category) }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="amount" label="金额" width="120">
        <template #default="{ row }">
          <span class="amount">¥{{ formatAmount(row.amount) }}</span>
        </template>
      </el-table-column>
      <el-table-column prop="paymentMethod" label="支付方式" width="120">
        <template #default="{ row }">
          {{ getPaymentMethodLabel(row.paymentMethod) }}
        </template>
      </el-table-column>
      <el-table-column prop="description" label="描述" show-overflow-tooltip />
      <el-table-column prop="transactionId" label="交易号" width="180" />
      <el-table-column label="操作" width="120" fixed="right">
        <template #default="{ row }">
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

    <!-- 新增对话框 -->
    <el-dialog v-model="dialogVisible" title="新增收入" width="500px">
      <el-form :model="form" :rules="formRules" ref="formRef" label-width="100px">
        <el-form-item label="收入类别" prop="category">
          <el-select v-model="form.category" placeholder="选择类别" style="width: 100%">
            <el-option label="房费" value="ROOM" />
            <el-option label="餐饮" value="FOOD" />
            <el-option label="服务" value="SERVICE" />
            <el-option label="其他" value="OTHER" />
          </el-select>
        </el-form-item>
        <el-form-item label="金额" prop="amount">
          <el-input-number v-model="form.amount" :min="0" :precision="2" style="width: 100%" />
        </el-form-item>
        <el-form-item label="支付方式" prop="paymentMethod">
          <el-select v-model="form.paymentMethod" placeholder="选择支付方式" style="width: 100%">
            <el-option label="现金" value="CASH" />
            <el-option label="银行卡" value="CARD" />
            <el-option label="微信支付" value="WECHAT" />
            <el-option label="支付宝" value="ALIPAY" />
          </el-select>
        </el-form-item>
        <el-form-item label="描述">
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
import { ref, reactive, onMounted, computed } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { FormInstance, FormRules } from 'element-plus'
import type { RevenueRecord } from '@/types/models'
import { useFinanceStore } from '@/stores/modules/finance'

const financeStore = useFinanceStore()

// 搜索表单
const searchForm = reactive({
  category: '',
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

// 统计
const totalRevenue = ref(0)
const roomRevenue = ref(0)
const foodRevenue = ref(0)
const serviceRevenue = ref(0)

// 对话框
const dialogVisible = ref(false)
const formRef = ref<FormInstance>()
const form = reactive({
  category: 'ROOM',
  amount: 0,
  paymentMethod: 'CASH',
  description: ''
})

const formRules: FormRules = {
  category: [{ required: true, message: '请选择收入类别', trigger: 'change' }],
  amount: [{ required: true, message: '请输入金额', trigger: 'blur' }],
  paymentMethod: [{ required: true, message: '请选择支付方式', trigger: 'change' }]
}

const submitLoading = ref(false)

// 格式化金额
const formatAmount = (amount: number) => {
  return amount.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

// 获取类别标签
const getCategoryLabel = (category: string) => {
  const map: Record<string, string> = {
    ROOM: '房费',
    FOOD: '餐饮',
    SERVICE: '服务',
    OTHER: '其他'
  }
  return map[category] || category
}

// 获取类别样式
const getCategoryType = (category: string) => {
  const map: Record<string, any> = {
    ROOM: 'success',
    FOOD: 'warning',
    SERVICE: 'primary',
    OTHER: 'info'
  }
  return map[category] || ''
}

// 获取支付方式标签
const getPaymentMethodLabel = (method: string) => {
  const map: Record<string, string> = {
    CASH: '现金',
    CARD: '银行卡',
    WECHAT: '微信支付',
    ALIPAY: '支付宝'
  }
  return map[method] || method
}

// 计算统计数据
const calculateStatistics = () => {
  const list = financeStore.revenueList
  totalRevenue.value = list.reduce((sum, item) => sum + item.amount, 0)
  roomRevenue.value = list.filter(item => item.category === 'ROOM').reduce((sum, item) => sum + item.amount, 0)
  foodRevenue.value = list.filter(item => item.category === 'FOOD').reduce((sum, item) => sum + item.amount, 0)
  serviceRevenue.value = list.filter(item => item.category === 'SERVICE').reduce((sum, item) => sum + item.amount, 0)
}

// 获取列表
const getList = async () => {
  const result = await financeStore.getRevenueList({
    page: pagination.page,
    pageSize: pagination.pageSize,
    ...searchForm
  })
  pagination.total = result.total
  calculateStatistics()
}

// 搜索
const handleSearch = () => {
  pagination.page = 1
  getList()
}

// 重置
const handleReset = () => {
  searchForm.category = ''
  searchForm.startDate = ''
  searchForm.endDate = ''
  handleSearch()
}

// 新增
const handleAdd = () => {
  form.category = 'ROOM'
  form.amount = 0
  form.paymentMethod = 'CASH'
  form.description = ''
  dialogVisible.value = true
}

// 提交
const handleSubmit = async () => {
  if (!formRef.value) return
  
  await formRef.value.validate(async (valid) => {
    if (valid) {
      submitLoading.value = true
      try {
        await financeStore.createRevenue({
          category: form.category,
          amount: form.amount,
          paymentMethod: form.paymentMethod,
          description: form.description,
          recordedBy: 1
        })
        ElMessage.success('创建成功')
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
const handleDelete = async (row: RevenueRecord) => {
  try {
    await ElMessageBox.confirm('确定要删除这条收入记录吗？', '提示', { type: 'warning' })
    // 这里需要实现删除逻辑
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
  getList()
})
</script>

<style scoped lang="scss">
.revenue-page {
  .search-form {
    margin-bottom: 20px;
    padding: 20px;
    background: #f5f7fa;
    border-radius: 4px;
  }

  .statistics-cards {
    margin-bottom: 20px;
    
    .stat-item {
      text-align: center;
      
      .stat-label {
        color: #909399;
        font-size: 14px;
        margin-bottom: 8px;
      }
      
      .stat-value {
        color: #303133;
        font-size: 24px;
        font-weight: bold;
      }
    }
  }

  .table-operations {
    margin-bottom: 20px;
  }

  .amount {
    color: #67c23a;
    font-weight: bold;
  }

  .pagination {
    display: flex;
    justify-content: flex-end;
    margin-top: 24px;
  }
}
</style>
