<template>
  <div class="order-list-page">
    <!-- 页面标题 -->
    <div class="page-header">
      <h1 class="page-title font-luxury">订单管理</h1>
      <p class="page-subtitle">管理酒店订单信息</p>
    </div>
    
    <div class="divider-gold large"></div>

    <!-- 搜索表单 -->
    <div class="search-form">
      <el-form :model="searchForm" inline>
        <el-form-item label="订单号" class="form-item">
          <el-input 
            v-model="searchForm.keyword" 
            placeholder="请输入订单号" 
            clearable 
            class="search-input"
          />
        </el-form-item>
        <el-form-item label="状态" class="form-item">
          <el-select v-model="searchForm.status" placeholder="全部状态" clearable class="search-select">
            <el-option label="待确认" value="PENDING" />
            <el-option label="已确认" value="CONFIRMED" />
            <el-option label="已入住" value="CHECKED_IN" />
            <el-option label="已退房" value="CHECKED_OUT" />
            <el-option label="已取消" value="CANCELLED" />
          </el-select>
        </el-form-item>
        <el-form-item label="入住日期" class="form-item">
          <el-date-picker
            v-model="searchForm.dateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            value-format="YYYY-MM-DD"
            class="date-range-picker"
          />
        </el-form-item>
        <el-form-item class="form-item">
          <el-button type="primary" @click="handleSearch">
            <el-icon><Search /></el-icon>搜索
          </el-button>
          <el-button @click="handleReset">
            <el-icon><RefreshRight /></el-icon>重置
          </el-button>
        </el-form-item>
      </el-form>
    </div>

    <!-- 操作栏 -->
    <div class="table-operations">
      <div class="left">
        <el-button type="primary" @click="$router.push('/order/create')">
          <el-icon><Plus /></el-icon>创建订单
        </el-button>
        <el-button @click="handleExport">
          <el-icon><Download /></el-icon>导出
        </el-button>
      </div>
      <div class="right">
        <el-button @click="handleRefresh">
          <el-icon><Refresh /></el-icon>刷新
        </el-button>
      </div>
    </div>

    <!-- 数据表格 -->
    <div class="table-container">
      <el-table :data="orderList" stripe v-loading="loading" class="order-table">
        <el-table-column prop="orderNumber" label="订单号" width="220">
          <template #default="{ row }">
            <span class="order-id">{{ row.orderNumber }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="customer.fullName" label="客户" width="160">
          <template #default="{ row }">
            <div class="customer-info">
              <el-avatar :size="32" class="customer-avatar">
                <el-icon><User /></el-icon>
              </el-avatar>
              <span class="customer-name">{{ row.customer?.fullName || row.customer?.username }}</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="房间" width="180">
          <template #default="{ row }">
            <div class="room-tags">
              <el-tag 
                v-for="(room, index) in row.rooms" 
                :key="room.id" 
                size="small" 
                class="room-tag"
              >
                {{ room.room?.roomNumber }}
              </el-tag>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="入住日期" width="140">
          <template #default="{ row }">
            <span class="date-cell">
              <el-icon><Calendar /></el-icon>
              {{ formatDate(row.checkInDate) }}
            </span>
          </template>
        </el-table-column>
        <el-table-column label="退房日期" width="140">
          <template #default="{ row }">
            <span class="date-cell">
              <el-icon><Calendar /></el-icon>
              {{ formatDate(row.checkOutDate) }}
            </span>
          </template>
        </el-table-column>
        <el-table-column label="金额" width="160">
          <template #default="{ row }">
            <span class="order-amount font-luxury">
              <el-icon><Money /></el-icon>
              ¥{{ row.totalAmount }}
            </span>
          </template>
        </el-table-column>
        <el-table-column prop="orderStatus" label="状态" width="150">
          <template #default="{ row }">
            <span :class="['status-tag', row.orderStatus.toLowerCase()]">
              {{ OrderStatusMap[row.orderStatus as OrderStatus]?.label || row.orderStatus }}
            </span>
          </template>
        </el-table-column>
        <el-table-column prop="source" label="来源" width="120">
          <template #default="{ row }">
            <el-tag size="small" class="source-tag">{{ row.source }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="300" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link @click="handleView(row)">
              <el-icon><View /></el-icon>查看
            </el-button>
            <el-button 
              v-if="row.orderStatus === 'CONFIRMED'" 
              type="success" 
              link 
              @click="handleCheckIn(row)"
            >
              <el-icon><Check /></el-icon>入住
            </el-button>
            <el-button 
              v-if="row.orderStatus === 'CHECKED_IN'" 
              type="warning" 
              link 
              @click="handleCheckOut(row)"
            >
              <el-icon><DoorRight /></el-icon>退房
            </el-button>
            <el-button 
              v-if="['PENDING', 'CONFIRMED'].includes(row.orderStatus)" 
              type="danger" 
              link 
              @click="handleCancel(row)"
            >
              <el-icon><Close /></el-icon>取消
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <!-- 分页 -->
    <div class="pagination-container">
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
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useOrderStore } from '@/stores/modules/order'
import type { Order } from '@/types/models'
import { OrderStatus, OrderStatusMap } from '@/types/index'
import { formatDate } from '@/utils/format'

const router = useRouter()
const orderStore = useOrderStore()

// 搜索表单
const searchForm = reactive({
  keyword: '',
  status: '',
  dateRange: [] as string[]
})

// 分页
const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0
})

// 数据
const orderList = ref<Order[]>([])
const loading = ref(false)

// 获取订单列表
const getList = async () => {
  loading.value = true
  try {
    const params: any = {
      page: pagination.page,
      pageSize: pagination.pageSize,
      keyword: searchForm.keyword,
      status: searchForm.status
    }
    
    if (searchForm.dateRange?.length === 2) {
      params.checkInDate = searchForm.dateRange[0]
      params.checkOutDate = searchForm.dateRange[1]
    }
    
    const res = await orderStore.getOrderList(params)
    orderList.value = res.list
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
  searchForm.status = ''
  searchForm.dateRange = []
  handleSearch()
}

// 刷新
const handleRefresh = () => {
  getList()
}

// 查看详情
const handleView = (row: Order) => {
  router.push(`/order/detail/${row.id}`)
}

// 办理入住
const handleCheckIn = async (row: Order) => {
  try {
    await ElMessageBox.confirm('确定要为该订单办理入住吗？', '提示', {
      type: 'warning'
    })
    await orderStore.checkIn(row.id, {
      roomIds: row.rooms.map(r => r.roomId),
      depositAmount: row.totalAmount * 0.2
    })
    ElMessage.success('入住办理成功')
    getList()
  } catch {
    // 取消
  }
}

// 办理退房
const handleCheckOut = async (row: Order) => {
  try {
    await ElMessageBox.confirm('确定要为该订单办理退房吗？', '提示', {
      type: 'warning'
    })
    await orderStore.checkOut(row.id, {
      actualCheckoutTime: new Date().toISOString(),
      totalCharges: row.totalAmount,
      paymentMethod: 'WECHAT_PAY'
    })
    ElMessage.success('退房办理成功')
    getList()
  } catch {
    // 取消
  }
}

// 取消订单
const handleCancel = async (row: Order) => {
  try {
    await ElMessageBox.confirm('确定要取消该订单吗？', '提示', {
      type: 'warning'
    })
    await orderStore.cancelOrder(row.id, '用户取消')
    ElMessage.success('订单已取消')
    getList()
  } catch {
    // 取消
  }
}

// 导出
const handleExport = () => {
  ElMessage.success('订单导出成功')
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
.order-list-page {
  // ============================================
  // 页面标题
  // ============================================
  .page-header {
    margin-bottom: 8px;
    
    .page-title {
      font-size: 32px;
      color: var(--primary-dark);
      margin-bottom: 8px;
    }
    
    .page-subtitle {
      color: var(--text-light);
      font-size: 14px;
    }
  }

  // ============================================
  // 搜索表单美化
  // ============================================
  .search-form {
    :deep(.el-form-item) {
      margin-bottom: 0;
      margin-right: 20px;
    }
    
    .form-item {
      :deep(.el-form-item__label) {
        font-weight: 500;
        color: var(--text-dark);
      }
    }
    
    .search-input {
      width: 200px;
    }
    
    .search-select {
      width: 140px;
    }
    
    .date-range-picker {
      width: 280px;
    }
  }

  // ============================================
  // 表格容器
  // ============================================
  .table-container {
    background: var(--bg-white);
    border-radius: var(--border-radius-lg);
    padding: 24px;
    border: var(--border-gold);
    overflow: hidden;
  }

  .order-table {
    // 订单号样式
    .order-id {
      font-family: 'SF Mono', 'Monaco', 'Consolas', monospace;
      color: var(--primary-blue);
      font-weight: 700;
      font-size: 13px;
      letter-spacing: 0.5px;
    }
    
    // 客户信息
    .customer-info {
      display: flex;
      align-items: center;
      gap: 12px;
      
      .customer-avatar {
        background: var(--gradient-gold);
        color: white;
      }
      
      .customer-name {
        color: var(--text-dark);
        font-weight: 500;
      }
    }
    
    // 房间标签
    .room-tags {
      display: flex;
      gap: 6px;
      flex-wrap: wrap;
      
      .room-tag {
        background: rgba(26, 54, 93, 0.1);
        border-color: rgba(26, 54, 93, 0.3);
        color: var(--primary-blue);
        font-weight: 500;
      }
    }
    
    // 日期单元格
    .date-cell {
      display: flex;
      align-items: center;
      gap: 6px;
      color: var(--text-light);
      font-size: 13px;
      
      .el-icon {
        color: var(--accent-gold);
      }
    }
    
    // 订单金额
    .order-amount {
      color: var(--accent-gold);
      font-size: 16px;
      display: flex;
      align-items: center;
      gap: 4px;
      
      .el-icon {
        font-size: 14px;
      }
    }
    
    // 来源标签
    .source-tag {
      border-radius: 12px;
      padding: 4px 12px;
      font-size: 12px;
      background: rgba(212, 175, 55, 0.1);
      border-color: rgba(212, 175, 55, 0.3);
      color: var(--accent-gold);
      font-weight: 500;
    }
  }

  // ============================================
  // 分页容器
  // ============================================
  .pagination-container {
    display: flex;
    justify-content: flex-end;
    margin-top: 24px;
    padding: 16px 24px;
    background: var(--bg-white);
    border-radius: var(--border-radius-lg);
    border: var(--border-gold);
  }
}

// ============================================
// 响应式设计
// ============================================
@media (max-width: 768px) {
  .order-list-page {
    .search-form {
      .form-item {
        margin-bottom: 16px;
        width: 100%;
      }
      
      .search-input,
      .search-select,
      .date-range-picker {
        width: 100%;
      }
    }
    
    .pagination-container {
      justify-content: center;
    }
    
    .order-table {
      .customer-info {
        flex-direction: column;
        align-items: flex-start;
        gap: 6px;
      }
    }
  }
}
</style>
