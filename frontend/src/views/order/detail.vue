<template>
  <div class="order-detail-page">
    <el-page-header @back="$router.back()" title="订单详情" />
    
    <el-card class="detail-card" v-loading="loading">
      <template #header>
        <div class="card-header">
          <div class="order-info">
            <span class="order-number">{{ order?.orderNumber }}</span>
            <el-tag :type="getStatusType(order?.orderStatus)">
              {{ OrderStatusMap[order?.orderStatus as OrderStatus]?.label }}
            </el-tag>
          </div>
          <div class="order-actions">
            <el-button v-if="order?.orderStatus === 'CONFIRMED'" type="success" @click="handleCheckIn">
              办理入住
            </el-button>
            <el-button v-if="order?.orderStatus === 'CHECKED_IN'" type="warning" @click="handleCheckOut">
              办理退房
            </el-button>
            <el-button v-if="['PENDING', 'CONFIRMED'].includes(order?.orderStatus || '')" type="danger" @click="handleCancel">
              取消订单
            </el-button>
          </div>
        </div>
      </template>

      <el-descriptions :column="2" border v-if="order">
        <el-descriptions-item label="客户姓名">{{ order.customer?.fullName }}</el-descriptions-item>
        <el-descriptions-item label="联系电话">{{ order.customer?.phone }}</el-descriptions-item>
        <el-descriptions-item label="入住日期">{{ formatDate(order.checkInDate) }}</el-descriptions-item>
        <el-descriptions-item label="退房日期">{{ formatDate(order.checkOutDate) }}</el-descriptions-item>
        <el-descriptions-item label="入住天数">{{ stayDays }}天</el-descriptions-item>
        <el-descriptions-item label="入住人数">{{ order.adultsCount }}成人 {{ order.childrenCount }}儿童</el-descriptions-item>
        <el-descriptions-item label="订单来源">{{ order.source }}</el-descriptions-item>
        <el-descriptions-item label="创建时间">{{ formatDateTime(order.createdAt) }}</el-descriptions-item>
      </el-descriptions>

      <div class="section-title">房间信息</div>
      <el-table :data="order?.rooms" stripe>
        <el-table-column prop="room.roomNumber" label="房间号" width="120" />
        <el-table-column prop="room.roomType.name" label="房型" />
        <el-table-column prop="roomPrice" label="单价" width="120">
          <template #default="{ row }">
            ¥{{ row.roomPrice }}
          </template>
        </el-table-column>
      </el-table>

      <div class="section-title">费用明细</div>
      <div class="fee-detail">
        <div class="fee-item">
          <span>房费</span>
          <span>¥{{ order?.totalAmount }}</span>
        </div>
        <div class="fee-item">
          <span>押金</span>
          <span>¥{{ order?.depositAmount || 0 }}</span>
        </div>
        <div class="fee-item total">
          <span>订单总额</span>
          <span>¥{{ order?.totalAmount }}</span>
        </div>
      </div>

      <div class="section-title" v-if="order?.specialRequests">特殊要求</div>
      <div class="special-requests" v-if="order?.specialRequests">
        {{ order.specialRequests }}
      </div>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useOrderStore } from '@/stores/modules/order'
import type { Order } from '@/types/models'
import { OrderStatus, OrderStatusMap } from '@/types/index'
import { formatDate, formatDateTime } from '@/utils/format'
import dayjs from 'dayjs'

const route = useRoute()
const router = useRouter()
const orderStore = useOrderStore()

const order = ref<Order | null>(null)
const loading = ref(false)

const orderId = computed(() => Number(route.params.id))

const stayDays = computed(() => {
  if (!order.value) return 0
  return dayjs(order.value.checkOutDate).diff(dayjs(order.value.checkInDate), 'day')
})

const getStatusType = (status?: string) => {
  const typeMap: Record<string, string> = {
    'PENDING': 'info',
    'CONFIRMED': 'primary',
    'CHECKED_IN': 'success',
    'CHECKED_OUT': 'warning',
    'CANCELLED': 'danger'
  }
  return typeMap[status || ''] || 'info'
}

const getDetail = async () => {
  loading.value = true
  try {
    const res = await orderStore.getOrderDetail(orderId.value)
    order.value = res
  } finally {
    loading.value = false
  }
}

const handleCheckIn = async () => {
  try {
    await ElMessageBox.confirm('确定要办理入住吗？', '提示', { type: 'warning' })
    await orderStore.checkIn(orderId.value, {
      roomIds: order.value?.rooms.map(r => r.roomId) || [],
      depositAmount: (order.value?.totalAmount || 0) * 0.2
    })
    ElMessage.success('入住办理成功')
    getDetail()
  } catch {}
}

const handleCheckOut = async () => {
  try {
    await ElMessageBox.confirm('确定要办理退房吗？', '提示', { type: 'warning' })
    await orderStore.checkOut(orderId.value, {
      actualCheckoutTime: new Date().toISOString(),
      totalCharges: order.value?.totalAmount || 0,
      paymentMethod: 'WECHAT_PAY'
    })
    ElMessage.success('退房办理成功')
    getDetail()
  } catch {}
}

const handleCancel = async () => {
  try {
    await ElMessageBox.confirm('确定要取消该订单吗？', '提示', { type: 'warning' })
    await orderStore.cancelOrder(orderId.value, '用户取消')
    ElMessage.success('订单已取消')
    getDetail()
  } catch {}
}

onMounted(() => {
  getDetail()
})
</script>

<style scoped lang="scss">
.order-detail-page {
  .detail-card {
    margin-top: 24px;

    .card-header {
      display: flex;
      justify-content: space-between;
      align-items: center;

      .order-info {
        display: flex;
        align-items: center;
        gap: 16px;

        .order-number {
          font-size: 18px;
          font-weight: 600;
          color: #262626;
        }
      }

      .order-actions {
        display: flex;
        gap: 8px;
      }
    }

    .section-title {
      font-size: 16px;
      font-weight: 600;
      color: #262626;
      margin: 24px 0 16px;
      padding-bottom: 8px;
      border-bottom: 1px solid #f0f0f0;
    }

    .fee-detail {
      background: #f5f5f5;
      padding: 20px;
      border-radius: 8px;

      .fee-item {
        display: flex;
        justify-content: space-between;
        margin-bottom: 12px;
        font-size: 14px;
        color: #595959;

        &.total {
          margin-top: 16px;
          padding-top: 16px;
          border-top: 1px solid #d9d9d9;
          font-size: 18px;
          font-weight: 600;
          color: #262626;

          span:last-child {
            color: #f5222d;
          }
        }
      }
    }

    .special-requests {
      padding: 16px;
      background: #f5f5f5;
      border-radius: 8px;
      font-size: 14px;
      color: #595959;
    }
  }
}
</style>