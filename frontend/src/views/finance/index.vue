<template>
  <div class="finance-overview-page">
    <!-- 统计卡片 -->
    <el-row :gutter="24" class="stat-row">
      <el-col :xs="24" :sm="12" :lg="6">
        <div class="stat-card">
          <div class="stat-header">
            <span class="stat-title">今日收入</span>
            <div class="stat-icon blue">
              <el-icon><Money /></el-icon>
            </div>
          </div>
          <div class="stat-value">¥{{ formatNumber(stats.todayRevenue) }}</div>
          <div class="stat-footer">
            较昨日
            <span class="trend up">
              <el-icon><ArrowUp /></el-icon>8%
            </span>
          </div>
        </div>
      </el-col>
      <el-col :xs="24" :sm="12" :lg="6">
        <div class="stat-card">
          <div class="stat-header">
            <span class="stat-title">本月收入</span>
            <div class="stat-icon green">
              <el-icon><Wallet /></el-icon>
            </div>
          </div>
          <div class="stat-value">¥{{ formatNumber(stats.monthRevenue) }}</div>
          <div class="stat-footer">
            较上月
            <span class="trend up">
              <el-icon><ArrowUp /></el-icon>12%
            </span>
          </div>
        </div>
      </el-col>
      <el-col :xs="24" :sm="12" :lg="6">
        <div class="stat-card">
          <div class="stat-header">
            <span class="stat-title">本月支出</span>
            <div class="stat-icon orange">
              <el-icon><ShoppingCart /></el-icon>
            </div>
          </div>
          <div class="stat-value">¥{{ formatNumber(stats.monthExpense) }}</div>
          <div class="stat-footer">
            较上月
            <span class="trend down">
              <el-icon><ArrowDown /></el-icon>5%
            </span>
          </div>
        </div>
      </el-col>
      <el-col :xs="24" :sm="12" :lg="6">
        <div class="stat-card">
          <div class="stat-header">
            <span class="stat-title">本月净利润</span>
            <div class="stat-icon red">
              <el-icon><Coin /></el-icon>
            </div>
          </div>
          <div class="stat-value">¥{{ formatNumber(stats.monthProfit) }}</div>
          <div class="stat-footer">
            利润率 {{ stats.profitRate }}%
          </div>
        </div>
      </el-col>
    </el-row>

    <!-- 图表区域 -->
    <el-row :gutter="24" class="chart-row">
      <el-col :xs="24" :lg="16">
        <div class="card">
          <div class="card-header">
            <h3>收支趋势</h3>
            <el-radio-group v-model="chartPeriod" size="small">
              <el-radio-button value="week">本周</el-radio-button>
              <el-radio-button value="month">本月</el-radio-button>
              <el-radio-button value="year">本年</el-radio-button>
            </el-radio-group>
          </div>
          <div class="chart-container">
            <v-chart class="chart" :option="trendChartOption" autoresize />
          </div>
        </div>
      </el-col>
      <el-col :xs="24" :lg="8">
        <div class="card">
          <div class="card-header">
            <h3>收入构成</h3>
          </div>
          <div class="chart-container">
            <v-chart class="chart" :option="pieChartOption" autoresize />
          </div>
        </div>
      </el-col>
    </el-row>

    <!-- 快捷操作 -->
    <el-row :gutter="24">
      <el-col :xs="24">
        <div class="card">
          <div class="card-header">
            <h3>快捷操作</h3>
          </div>
          <div class="quick-actions">
            <el-button type="primary" size="large" @click="$router.push('/finance/revenue')">
              <el-icon><Plus /></el-icon>记录收入
            </el-button>
            <el-button type="warning" size="large" @click="$router.push('/finance/expense')">
              <el-icon><Plus /></el-icon>记录支出
            </el-button>
            <el-button type="success" size="large" @click="$router.push('/finance/report')">
              <el-icon><Document /></el-icon>生成报表
            </el-button>
          </div>
        </div>
      </el-col>
    </el-row>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { use } from 'echarts/core'
import { CanvasRenderer } from 'echarts/renderers'
import { LineChart, PieChart, BarChart } from 'echarts/charts'
import {
  GridComponent,
  TooltipComponent,
  LegendComponent,
  TitleComponent
} from 'echarts/components'
import VChart from 'vue-echarts'
import { formatNumber } from '@/utils/format'

// 注册ECharts组件
use([
  CanvasRenderer,
  LineChart,
  PieChart,
  BarChart,
  GridComponent,
  TooltipComponent,
  LegendComponent,
  TitleComponent
])

// 统计数据
const stats = ref({
  todayRevenue: 15800,
  monthRevenue: 356800,
  monthExpense: 128000,
  monthProfit: 228800,
  profitRate: 64.1
})

// 图表周期
const chartPeriod = ref('month')

// 收支趋势图表
const trendChartOption = computed(() => ({
  tooltip: {
    trigger: 'axis',
    axisPointer: { type: 'cross' }
  },
  legend: {
    data: ['收入', '支出', '净利润']
  },
  grid: {
    left: '3%',
    right: '4%',
    bottom: '3%',
    containLabel: true
  },
  xAxis: {
    type: 'category',
    data: ['1日', '5日', '10日', '15日', '20日', '25日', '30日']
  },
  yAxis: {
    type: 'value'
  },
  series: [
    {
      name: '收入',
      type: 'bar',
      data: [12000, 15000, 18000, 14000, 22000, 19000, 25000],
      itemStyle: { color: '#52c41a' }
    },
    {
      name: '支出',
      type: 'bar',
      data: [8000, 6000, 9000, 7000, 8000, 7500, 8500],
      itemStyle: { color: '#f5222d' }
    },
    {
      name: '净利润',
      type: 'line',
      data: [4000, 9000, 9000, 7000, 14000, 11500, 16500],
      itemStyle: { color: '#1890ff' }
    }
  ]
}))

// 收入构成饼图
const pieChartOption = computed(() => ({
  tooltip: {
    trigger: 'item',
    formatter: '{b}: {c} ({d}%)'
  },
  legend: {
    orient: 'vertical',
    right: '10%',
    top: 'center'
  },
  series: [
    {
      name: '收入构成',
      type: 'pie',
      radius: ['50%', '70%'],
      center: ['35%', '50%'],
      avoidLabelOverlap: false,
      itemStyle: {
        borderRadius: 6,
        borderColor: '#fff',
        borderWidth: 2
      },
      label: {
        show: false
      },
      data: [
        { value: 285000, name: '房费收入', itemStyle: { color: '#1890ff' } },
        { value: 45000, name: '餐饮收入', itemStyle: { color: '#52c41a' } },
        { value: 20000, name: '服务收入', itemStyle: { color: '#faad14' } },
        { value: 6800, name: '其他收入', itemStyle: { color: '#722ed1' } }
      ]
    }
  ]
}))
</script>

<style scoped lang="scss">
.finance-overview-page {
  .stat-row {
    margin-bottom: 24px;
  }

  .chart-row {
    margin-bottom: 24px;

    .card {
      height: 400px;

      .card-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 20px;

        h3 {
          font-size: 16px;
          font-weight: 600;
          color: #262626;
        }
      }

      .chart-container {
        height: 320px;

        .chart {
          width: 100%;
          height: 100%;
        }
      }
    }
  }

  .quick-actions {
    display: flex;
    gap: 16px;

    .el-button {
      height: 48px;
      padding: 0 32px;

      .el-icon {
        margin-right: 8px;
      }
    }
  }
}
</style>