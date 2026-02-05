<template>
  <div class="report-page">
    <el-card>
      <template #header>
        <div class="card-header">
          <h3>财务报表</h3>
          <el-button type="primary" @click="handleGenerate">
            <el-icon><Plus /></el-icon>生成报表
          </el-button>
        </div>
      </template>

      <el-table :data="reportList" stripe>
        <el-table-column prop="title" label="报表名称" />
        <el-table-column prop="reportType" label="类型" width="120">
          <template #default="{ row }">
            <el-tag>{{ getReportTypeLabel(row.reportType) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="时间范围" width="200">
          <template #default="{ row }">
            {{ formatDate(row.startDate) }} ~ {{ formatDate(row.endDate) }}
          </template>
        </el-table-column>
        <el-table-column prop="totalRevenue" label="总收入" width="120">
          <template #default="{ row }">
            <span class="revenue">¥{{ row.totalRevenue }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="totalExpenses" label="总支出" width="120">
          <template #default="{ row }">
            <span class="expense">¥{{ row.totalExpenses }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="netProfit" label="净利润" width="120">
          <template #default="{ row }">
            <span class="profit">¥{{ row.netProfit }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="generatedAt" label="生成时间" width="180">
          <template #default="{ row }">
            {{ formatDateTime(row.generatedAt) }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="150" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link @click="handleView(row)">查看</el-button>
            <el-button type="primary" link @click="handleDownload(row)">下载</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <!-- 生成报表对话框 -->
    <el-dialog v-model="dialogVisible" title="生成报表" width="500px">
      <el-form :model="form" label-width="100px">
        <el-form-item label="报表类型">
          <el-select v-model="form.reportType" placeholder="请选择报表类型" style="width: 100%">
            <el-option label="日报" value="DAILY" />
            <el-option label="周报" value="WEEKLY" />
            <el-option label="月报" value="MONTHLY" />
            <el-option label="年报" value="YEARLY" />
          </el-select>
        </el-form-item>
        <el-form-item label="时间范围">
          <el-date-picker
            v-model="form.dateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="报表名称">
          <el-input v-model="form.title" placeholder="请输入报表名称" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit" :loading="submitLoading">生成</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { formatDate, formatDateTime } from '@/utils/format'

// 数据
const reportList = ref<any[]>([])

// 模拟数据
const mockReports = [
  {
    id: 1,
    title: '2025年1月财务报表',
    reportType: 'MONTHLY',
    startDate: '2025-01-01',
    endDate: '2025-01-31',
    totalRevenue: 356800,
    totalExpenses: 128000,
    netProfit: 228800,
    generatedAt: '2025-01-30 10:00:00'
  },
  {
    id: 2,
    title: '2025年第4周财务报表',
    reportType: 'WEEKLY',
    startDate: '2025-01-20',
    endDate: '2025-01-26',
    totalRevenue: 98500,
    totalExpenses: 32000,
    netProfit: 66500,
    generatedAt: '2025-01-26 18:00:00'
  }
]

// 对话框
const dialogVisible = ref(false)
const form = reactive({
  reportType: '',
  dateRange: [] as Date[],
  title: ''
})
const submitLoading = ref(false)

// 获取报表类型标签
const getReportTypeLabel = (type: string) => {
  const labelMap: Record<string, string> = {
    'DAILY': '日报',
    'WEEKLY': '周报',
    'MONTHLY': '月报',
    'YEARLY': '年报'
  }
  return labelMap[type] || type
}

// 生成报表
const handleGenerate = () => {
  form.reportType = ''
  form.dateRange = []
  form.title = ''
  dialogVisible.value = true
}

// 提交
const handleSubmit = async () => {
  submitLoading.value = true
  try {
    await new Promise(resolve => setTimeout(resolve, 500))
    ElMessage.success('报表生成成功')
    dialogVisible.value = false
    getList()
  } finally {
    submitLoading.value = false
  }
}

// 查看
const handleView = (row: any) => {
  // 查看报表详情
}

// 下载
const handleDownload = (row: any) => {
  ElMessage.success('报表下载成功')
}

// 获取列表
const getList = async () => {
  reportList.value = mockReports
}

onMounted(() => {
  getList()
})
</script>

<style scoped lang="scss">
.report-page {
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

  .revenue {
    color: #52c41a;
    font-weight: 500;
  }

  .expense {
    color: #f5222d;
    font-weight: 500;
  }

  .profit {
    color: #1890ff;
    font-weight: 500;
  }
}
</style>