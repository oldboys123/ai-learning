<template>
  <div class="dashboard-page">
    <!-- 页面标题 -->
    <div class="page-header">
      <h1 class="page-title font-luxury">仪表盘</h1>
      <p class="page-subtitle">欢迎使用酒店管理系统</p>
    </div>
    
    <div class="divider-gold large"></div>

    <!-- 统计卡片区域 -->
    <el-row :gutter="24" class="stat-row">
      <el-col :xs="24" :sm="12" :lg="6">
        <div class="stat-card stat-card-gold">
          <div class="stat-icon">
            <el-icon><User /></el-icon>
          </div>
          <div class="stat-content">
            <div class="stat-value">{{ stats.todayCheckIn }}</div>
            <div class="stat-label">今日入住</div>
          </div>
          <div class="stat-trend">
            <el-icon><ArrowUp /></el-icon> 12%
          </div>
        </div>
      </el-col>
      
      <el-col :xs="24" :sm="12" :lg="6">
        <div class="stat-card stat-card-success">
          <div class="stat-icon">
            <el-icon><Check /></el-icon>
          </div>
          <div class="stat-content">
            <div class="stat-value">{{ stats.todayCheckOut }}</div>
            <div class="stat-label">今日退房</div>
          </div>
          <div class="stat-trend">
            <el-icon><ArrowDown /></el-icon> 5%
          </div>
        </div>
      </el-col>
      
      <el-col :xs="24" :sm="12" :lg="6">
        <div class="stat-card stat-card-gold">
          <div class="stat-icon">
            <el-icon><Money /></el-icon>
          </div>
          <div class="stat-content">
            <div class="stat-value">¥{{ formatNumber(stats.todayRevenue) }}</div>
            <div class="stat-label">今日收入</div>
          </div>
          <div class="stat-trend">
            <el-icon><ArrowUp /></el-icon> 8%
          </div>
        </div>
      </el-col>
      
      <el-col :xs="24" :sm="12" :lg="6">
        <div class="stat-card stat-card-blue">
          <div class="stat-icon">
            <el-icon><House /></el-icon>
          </div>
          <div class="stat-content">
            <div class="stat-value">{{ stats.occupancyRate }}%</div>
            <div class="stat-label">房间占用率</div>
          </div>
          <div class="stat-trend">
            {{ stats.totalRooms }} 间
          </div>
        </div>
      </el-col>
    </el-row>

    <!-- 图表区域 -->
    <el-row :gutter="24" class="chart-row">
      <el-col :xs="24" :lg="16">
        <div class="card chart-card">
          <div class="card-header">
            <h3 class="font-luxury">
              <el-icon><TrendCharts /></el-icon>
              收入趋势
            </h3>
            <el-radio-group v-model="revenuePeriod" size="small" class="period-selector">
              <el-radio-button value="week">本周</el-radio-button>
              <el-radio-button value="month">本月</el-radio-button>
              <el-radio-button value="year">本年</el-radio-button>
            </el-radio-group>
          </div>
          <div class="chart-container">
            <v-chart class="chart" :option="revenueChartOption" autoresize />
          </div>
        </div>
      </el-col>
      
      <el-col :xs="24" :lg="8">
        <div class="card chart-card">
          <div class="card-header">
            <h3 class="font-luxury">
              <el-icon><PieChart /></el-icon>
              房态分布
            </h3>
          </div>
          <div class="chart-container">
            <v-chart class="chart" :option="roomStatusChartOption" autoresize />
          </div>
        </div>
      </el-col>
    </el-row>

    <!-- 快捷操作和最新订单 -->
    <el-row :gutter="24" class="bottom-row">
      <el-col :xs="24" :lg="8">
        <div class="card quick-actions-card">
          <div class="card-header">
            <h3 class="font-luxury">
              <el-icon><Operation /></el-icon>
              快捷操作
            </h3>
          </div>
          <div class="quick-actions">
            <el-button type="primary" size="large" @click="$router.push('/order/create')">
              <el-icon><Plus /></el-icon>创建订单
            </el-button>
            <el-button type="success" size="large" @click="$router.push('/room/status')">
              <el-icon><View /></el-icon>查看房态
            </el-button>
            <el-button type="warning" size="large" @click="$router.push('/customer/list')">
              <el-icon><User /></el-icon>客户登记
            </el-button>
            <el-button type="default" size="large" @click="$router.push('/finance/overview')">
              <el-icon><TrendCharts /></el-icon>财务报表
            </el-button>
          </div>
        </div>
      </el-col>
      
      <el-col :xs="24" :lg="16">
        <div class="card">
          <div class="card-header">
            <h3 class="font-luxury">
              <el-icon><List /></el-icon>
              最新订单
            </h3>
            <el-link type="primary" @click="$router.push('/order/list')" class="view-all-link">
              查看全部 <el-icon><ArrowRight /></el-icon>
            </el-link>
          </div>
          <el-table :data="recentOrders" stripe class="orders-table">
            <el-table-column prop="orderNumber" label="订单号" width="200">
              <template #default="{ row }">
                <span class="order-id">{{ row.orderNumber }}</span>
              </template>
            </el-table-column>
            <el-table-column prop="customerName" label="客户" width="140">
              <template #default="{ row }">
                <div class="customer-cell">
                  <el-icon><User /></el-icon>
                  <span>{{ row.customerName }}</span>
                </div>
              </template>
            </el-table-column>
            <el-table-column prop="roomNumber" label="房间" width="100" />
            <el-table-column prop="checkInDate" label="入住日期" width="130">
              <template #default="{ row }">
                <span class="date-cell">{{ formatDate(row.checkInDate) }}</span>
              </template>
            </el-table-column>
            <el-table-column prop="totalAmount" label="金额" width="130">
              <template #default="{ row }">
                <span class="amount font-luxury">¥{{ row.totalAmount }}</span>
              </template>
            </el-table-column>
            <el-table-column prop="orderStatus" label="状态" width="140">
              <template #default="{ row }">
                <span :class="['status-tag', row.orderStatus.toLowerCase()]">
                  {{ OrderStatusMap[row.orderStatus as OrderStatus]?.label || row.orderStatus }}
                </span>
              </template>
            </el-table-column>
          </el-table>
        </div>
      </el-col>
    </el-row>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { use } from 'echarts/core'
import { CanvasRenderer } from 'echarts/renderers'
import { LineChart, PieChart } from 'echarts/charts'
import {
  GridComponent,
  TooltipComponent,
  LegendComponent,
  TitleComponent
} from 'echarts/components'
import VChart from 'vue-echarts'
import { formatDate, formatNumber } from '@/utils/format'
import { OrderStatus, OrderStatusMap } from '@/types/index'

// 注册ECharts组件
use([
  CanvasRenderer,
  LineChart,
  PieChart,
  GridComponent,
  TooltipComponent,
  LegendComponent,
  TitleComponent
])

// 统计数据
const stats = ref({
  todayCheckIn: 12,
  todayCheckOut: 8,
  todayRevenue: 15800,
  occupancyRate: 78,
  totalRooms: 50
})

// 收入周期
const revenuePeriod = ref('week')

// 收入趋势图表配置 - 奢华风格
const revenueChartOption = computed(() => ({
  tooltip: {
    trigger: 'axis',
    axisPointer: {
      type: 'shadow',
      shadowStyle: {
        color: 'rgba(212, 175, 55, 0.1)'
      }
    },
    backgroundColor: 'rgba(255, 255, 255, 0.98)',
    borderColor: '#d4af37',
    borderWidth: 1,
    borderRadius: 12,
    textStyle: {
      color: '#2d2d2d'
    },
    formatter: (params: any) => {
      return `<div style="padding: 12px 16px;">
        <div style="font-family: 'Playfair Display', serif; font-weight: 600; font-size: 14px; margin-bottom: 8px; color: #1a365d;">
          ${params[0].name}
        </div>
        <div style="font-size: 24px; font-weight: 700; color: #d4af37; font-family: 'Playfair Display', serif;">
          ¥${params[0].value.toLocaleString()}
        </div>
      </div>`;
    }
  },
  grid: {
    left: '3%',
    right: '4%',
    bottom: '3%',
    top: '10%',
    containLabel: true
  },
  xAxis: {
    type: 'category',
    data: ['周一', '周二', '周三', '周四', '周五', '周六', '周日'],
    axisLine: {
      lineStyle: {
        color: 'rgba(212, 175, 55, 0.3)'
      }
    },
    axisLabel: {
      color: '#6b7280',
      fontSize: 12,
      fontFamily: 'Lato, sans-serif'
    },
    axisTick: {
      show: false
    }
  },
  yAxis: {
    type: 'value',
    axisLine: {
      show: false
    },
    axisTick: {
      show: false
    },
    splitLine: {
      lineStyle: {
        color: 'rgba(212, 175, 55, 0.1)'
      }
    },
    axisLabel: {
      color: '#6b7280',
      fontSize: 12,
      fontFamily: 'Lato, sans-serif',
      formatter: (value: number) => {
        if (value >= 10000) {
          return (value / 10000) + '万';
        }
        return value;
      }
    }
  },
  series: [
    {
      name: '收入',
      type: 'line',
      smooth: 0.4,
      symbol: 'circle',
      symbolSize: 10,
      data: [12000, 13200, 10100, 13400, 9000, 15800, 14200],
      lineStyle: {
        width: 4,
        color: '#d4af37',
        shadowColor: 'rgba(212, 175, 55, 0.5)',
        shadowBlur: 10
      },
      itemStyle: {
        color: '#d4af37',
        borderColor: '#fff',
        borderWidth: 3,
        shadowColor: 'rgba(212, 175, 55, 0.5)',
        shadowBlur: 10
      },
      areaStyle: {
        color: {
          type: 'linear',
          x: 0,
          y: 0,
          x2: 0,
          y2: 1,
          colorStops: [
            { offset: 0, color: 'rgba(212, 175, 55, 0.4)' },
            { offset: 0.4, color: 'rgba(212, 175, 55, 0.1)' },
            { offset: 1, color: 'rgba(212, 175, 55, 0)' }
          ]
        }
      }
    }
  ]
}))

// 房态分布图表配置 - 奢华风格
const roomStatusChartOption = computed(() => ({
  tooltip: {
    trigger: 'item',
    backgroundColor: 'rgba(255, 255, 255, 0.98)',
    borderColor: '#d4af37',
    borderWidth: 1,
    borderRadius: 12,
    textStyle: {
      color: '#2d2d2d'
    },
    formatter: (params: any) => {
      return `<div style="padding: 12px 16px;">
        <div style="display: flex; align-items: center; gap: 10px; margin-bottom: 8px;">
          <span style="width: 14px; height: 14px; border-radius: 50%; background: ${params.color};"></span>
          <span style="font-family: 'Playfair Display', serif; font-weight: 600; font-size: 15px; color: #1a365d;">
            ${params.name}
          </span>
        </div>
        <div style="font-size: 28px; font-weight: 700; color: ${params.color}; font-family: 'Playfair Display', serif;">
          ${params.value} 间
        </div>
        <div style="color: #9ca3af; font-size: 13px; margin-top: 4px;">
          占比 ${params.percent}%
        </div>
      </div>`;
    }
  },
  legend: {
    orient: 'vertical',
    right: '5%',
    top: 'center',
    itemWidth: 14,
    itemHeight: 14,
    itemGap: 20,
    textStyle: {
      color: '#6b7280',
      fontSize: 13,
      fontFamily: 'Lato, sans-serif'
    }
  },
  series: [
    {
      name: '房态',
      type: 'pie',
      radius: ['45%', '70%'],
      center: ['35%', '50%'],
      avoidLabelOverlap: true,
      itemStyle: {
        borderRadius: 12,
        borderColor: '#fff',
        borderWidth: 4
      },
      label: {
        show: false,
        position: 'center'
      },
      emphasis: {
        scale: true,
        scaleSize: 12,
        label: {
          show: true,
          fontSize: 18,
          fontWeight: 'bold',
          fontFamily: 'Playfair Display, serif',
          color: '#1a365d'
        },
        itemStyle: {
          shadowBlur: 25,
          shadowColor: 'rgba(212, 175, 55, 0.3)'
        }
      },
      labelLine: {
        show: false
      },
      data: [
        { value: 35, name: '空闲', itemStyle: { color: '#10b981' } },
        { value: 39, name: '入住', itemStyle: { color: '#1a365d' } },
        { value: 8, name: '待清洁', itemStyle: { color: '#f59e0b' } },
        { value: 3, name: '维修', itemStyle: { color: '#ef4444' } }
      ]
    }
  ]
}))

// 最近订单
const recentOrders = ref([
  {
    orderNumber: 'ORD20250130001',
    customerName: '张三',
    roomNumber: '201',
    checkInDate: '2025-01-30',
    totalAmount: 399,
    orderStatus: 'CHECKED_IN'
  },
  {
    orderNumber: 'ORD20250130002',
    customerName: '李四',
    roomNumber: '302',
    checkInDate: '2025-01-30',
    totalAmount: 599,
    orderStatus: 'CONFIRMED'
  },
  {
    orderNumber: 'ORD20250130003',
    customerName: '王五',
    roomNumber: '401',
    checkInDate: '2025-01-31',
    totalAmount: 1299,
    orderStatus: 'PENDING'
  },
  {
    orderNumber: 'ORD20250129001',
    customerName: '赵六',
    roomNumber: '205',
    checkInDate: '2025-01-29',
    totalAmount: 429,
    orderStatus: 'CHECKED_OUT'
  },
  {
    orderNumber: 'ORD20250129002',
    customerName: '钱七',
    roomNumber: '303',
    checkInDate: '2025-01-29',
    totalAmount: 599,
    orderStatus: 'CHECKED_OUT'
  }
])
</script>

<style scoped lang="scss">
.dashboard-page {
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

  .stat-row {
    margin-bottom: 28px;
  }

  .chart-row {
    margin-bottom: 28px;

    .chart-card {
      height: 440px;

      .card-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 24px;
        padding-bottom: 16px;
        border-bottom: 1px solid rgba(212, 175, 55, 0.2);

        h3 {
          font-size: 18px;
          color: var(--primary-dark);
          display: flex;
          align-items: center;
          gap: 10px;
          
          .el-icon {
            color: var(--accent-gold);
            font-size: 22px;
          }
        }

        .period-selector {
          :deep(.el-radio-button__inner) {
            border-radius: var(--border-radius-sm);
            border: 1px solid rgba(212, 175, 55, 0.3);
            background: transparent;
            color: var(--text-light);
            box-shadow: none;
            
            &:hover {
              color: var(--accent-gold);
            }
          }
          
          :deep(.el-radio-button__original-radio:checked + .el-radio-button__inner) {
            background: var(--gradient-gold);
            border-color: var(--accent-gold);
            color: white;
            box-shadow: 0 4px 12px rgba(212, 175, 55, 0.3);
          }
        }
      }

      .chart-container {
        height: 340px;

        .chart {
          width: 100%;
          height: 100%;
        }
      }
    }
  }

  .bottom-row {
    .card {
      min-height: 440px;

      .card-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 24px;
        padding-bottom: 16px;
        border-bottom: 1px solid rgba(212, 175, 55, 0.2);

        h3 {
          font-size: 18px;
          color: var(--primary-dark);
          display: flex;
          align-items: center;
          gap: 10px;
          
          .el-icon {
            color: var(--accent-gold);
            font-size: 22px;
          }
        }

        .view-all-link {
          font-weight: 500;
          
          &:hover {
            color: var(--accent-gold);
          }
          
          .el-icon {
            margin-left: 4px;
          }
        }
      }

      .quick-actions-card {
        .quick-actions {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 16px;
          padding-top: 8px;

          .el-button {
            height: 80px;
            font-size: 14px;
            font-weight: 600;
            border-radius: var(--border-radius);
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            gap: 10px;
            
            .el-icon {
              font-size: 24px;
            }
          }
        }
      }
      
      .orders-table {
        .customer-cell {
          display: flex;
          align-items: center;
          gap: 8px;
          color: var(--text-dark);
          
          .el-icon {
            color: var(--accent-gold);
          }
        }
        
        .date-cell {
          color: var(--text-light);
          font-size: 13px;
        }
        
        .amount {
          font-size: 16px;
          color: var(--accent-gold);
        }
      }
    }
  }
}

// ============================================
// 响应式设计
// ============================================
@media (max-width: 768px) {
  .dashboard-page {
    .stat-card {
      padding: 24px;
      
      .stat-content .stat-value {
        font-size: 28px;
      }
    }
    
    .chart-row .chart-card,
    .bottom-row .card {
      height: auto;
      min-height: 380px;
    }
    
    .quick-actions-card .quick-actions {
      grid-template-columns: 1fr !important;
    }
  }
}
</style>
