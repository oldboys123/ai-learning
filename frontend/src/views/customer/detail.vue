<template>
  <div class="customer-detail-page">
    <el-page-header @back="$router.back()" title="客户详情" />
    
    <el-row :gutter="24" class="detail-row">
      <el-col :xs="24" :lg="8">
        <el-card class="info-card" v-loading="loading">
          <template #header>
            <div class="card-header">
              <h3>基本信息</h3>
              <el-button type="primary" link @click="handleEdit">编辑</el-button>
            </div>
          </template>
          
          <div class="customer-avatar">
            <el-avatar :size="80" :src="customer?.avatarUrl || defaultAvatar" />
            <h3>{{ customer?.fullName }}</h3>
            <el-tag :type="getCustomerTypeType(customer?.customerType)">
              {{ CustomerTypeMap[customer?.customerType as CustomerType] }}
            </el-tag>
          </div>

          <el-descriptions :column="1">
            <el-descriptions-item label="客户编号">{{ customer?.customerNumber }}</el-descriptions-item>
            <el-descriptions-item label="手机号">{{ customer?.phone }}</el-descriptions-item>
            <el-descriptions-item label="身份证号">{{ formatIdCard(customer?.idCard || '') }}</el-descriptions-item>
            <el-descriptions-item label="邮箱">{{ customer?.email || '-' }}</el-descriptions-item>
            <el-descriptions-item label="会员等级">{{ customer?.memberLevel }}</el-descriptions-item>
            <el-descriptions-item label="地址">{{ customer?.address || '-' }}</el-descriptions-item>
            <el-descriptions-item label="备注">{{ customer?.remark || '-' }}</el-descriptions-item>
          </el-descriptions>
        </el-card>
      </el-col>

      <el-col :xs="24" :lg="16">
        <el-card class="stats-card">
          <template #header>
            <h3>消费统计</h3>
          </template>
          
          <el-row :gutter="24">
            <el-col :span="8">
              <div class="stat-item">
                <div class="stat-value">{{ statistics?.totalOrders || 0 }}</div>
                <div class="stat-label">总订单数</div>
              </div>
            </el-col>
            <el-col :span="8">
              <div class="stat-item">
                <div class="stat-value">{{ statistics?.totalNights || 0 }}</div>
                <div class="stat-label">入住天数</div>
              </div>
            </el-col>
            <el-col :span="8">
              <div class="stat-item">
                <div class="stat-value">¥{{ statistics?.totalSpent || 0 }}</div>
                <div class="stat-label">总消费</div>
              </div>
            </el-col>
          </el-row>
        </el-card>

        <el-card class="history-card">
          <template #header>
            <h3>历史订单</h3>
          </template>
          
          <el-table :data="orderHistory" stripe>
            <el-table-column prop="orderNumber" label="订单号" width="150" />
            <el-table-column label="入住日期" width="120">
              <template #default="{ row }">
                {{ formatDate(row.checkInDate) }}
              </template>
            </el-table-column>
            <el-table-column label="退房日期" width="120">
              <template #default="{ row }">
                {{ formatDate(row.checkOutDate) }}
              </template>
            </el-table-column>
            <el-table-column label="金额" width="120">
              <template #default="{ row }">
                ¥{{ row.totalAmount }}
              </template>
            </el-table-column>
            <el-table-column prop="orderStatus" label="状态">
              <template #default="{ row }">
                <el-tag :type="getStatusType(row.orderStatus)">
                  {{ OrderStatusMap[row.orderStatus as OrderStatus]?.label }}
                </el-tag>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { useCustomerStore } from '@/stores/modules/customer'
import type { Customer, CustomerStatistics } from '@/types/models'
import { CustomerType, CustomerTypeMap, OrderStatus, OrderStatusMap } from '@/types/index'
import { formatDate, formatIdCard } from '@/utils/format'

const route = useRoute()
const customerStore = useCustomerStore()

const customer = ref<Customer | null>(null)
const statistics = ref<CustomerStatistics | null>(null)
const orderHistory = ref<any[]>([])
const loading = ref(false)

const defaultAvatar = 'https://cube.elemecdn.com/3/7c/3ea6beec64369c2642b92c6726f1epng.png'

const customerId = computed(() => Number(route.params.id))

const getCustomerTypeType = (type?: string) => {
  const typeMap: Record<string, string> = {
    'REGULAR': '',
    'VIP': 'warning',
    'CORPORATE': 'success'
  }
  return typeMap[type || ''] || ''
}

const getStatusType = (status: string) => {
  const typeMap: Record<string, string> = {
    'PENDING': 'info',
    'CONFIRMED': 'primary',
    'CHECKED_IN': 'success',
    'CHECKED_OUT': 'warning',
    'CANCELLED': 'danger'
  }
  return typeMap[status] || 'info'
}

const getDetail = async () => {
  loading.value = true
  try {
    const [customerRes, statsRes, ordersRes] = await Promise.all([
      customerStore.getCustomerDetail(customerId.value),
      customerStore.getCustomerStatistics(customerId.value),
      customerStore.getCustomerOrders(customerId.value)
    ])
    customer.value = customerRes
    statistics.value = statsRes
    orderHistory.value = ordersRes.list
  } finally {
    loading.value = false
  }
}

const handleEdit = () => {
  // 编辑客户信息
}

onMounted(() => {
  getDetail()
})
</script>

<style scoped lang="scss">
.customer-detail-page {
  .detail-row {
    margin-top: 24px;
  }

  .info-card {
    .card-header {
      display: flex;
      justify-content: space-between;
      align-items: center;

      h3 {
        margin: 0;
        font-size: 16px;
        font-weight: 600;
      }
    }

    .customer-avatar {
      text-align: center;
      margin-bottom: 24px;

      h3 {
        margin: 16px 0 8px;
        font-size: 20px;
        font-weight: 600;
      }
    }
  }

  .stats-card {
    margin-bottom: 24px;

    h3 {
      margin: 0;
      font-size: 16px;
      font-weight: 600;
    }

    .stat-item {
      text-align: center;
      padding: 20px;
      background: #f5f5f5;
      border-radius: 8px;

      .stat-value {
        font-size: 28px;
        font-weight: 600;
        color: #1890ff;
        margin-bottom: 8px;
      }

      .stat-label {
        font-size: 14px;
        color: #8c8c8c;
      }
    }
  }

  .history-card {
    h3 {
      margin: 0;
      font-size: 16px;
      font-weight: 600;
    }
  }
}
</style>