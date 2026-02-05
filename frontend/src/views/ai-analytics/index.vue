<template>
  <div class="ai-analytics-page">
    <el-page-header title="AI数据分析" @back="$router.back()" />
    
    <div class="page-content">
      <!-- 生成报告区域 -->
      <el-card class="generate-card">
        <template #header>
          <div class="card-header">
            <span>生成AI分析报告</span>
          </div>
        </template>
        
        <el-form :model="form" label-width="100px">
          <el-form-item label="分析类型">
            <el-radio-group v-model="form.reportType">
              <el-radio-button label="overview">经营概览</el-radio-button>
              <el-radio-button label="finance">财务分析</el-radio-button>
              <el-radio-button label="customer">客户分析</el-radio-button>
              <el-radio-button label="room">房型分析</el-radio-button>
            </el-radio-group>
          </el-form-item>
          
          <el-form-item label="时间范围">
            <el-date-picker
              v-model="dateRange"
              type="daterange"
              range-separator="至"
              start-placeholder="开始日期"
              end-placeholder="结束日期"
              value-format="YYYY-MM-DD"
            />
          </el-form-item>
          
          <el-form-item>
            <el-button 
              type="primary" 
              :loading="isGenerating"
              @click="handleGenerate"
            >
              {{ isGenerating ? '生成中...' : '生成报告' }}
            </el-button>
          </el-form-item>
        </el-form>
        
        <!-- 生成进度展示 -->
        <div v-if="isGenerating" class="generating-area">
          <el-progress :percentage="progress" :status="progressStatus" />
          <div class="generating-text">AI正在分析数据并生成报告...</div>
        </div>
      </el-card>
      
      <!-- 报告列表 -->
      <el-card class="reports-card">
        <template #header>
          <div class="card-header">
            <span>历史报告</span>
            <el-button type="primary" link @click="refreshList">
              <el-icon><Refresh /></el-icon>刷新
            </el-button>
          </div>
        </template>
        
        <el-table :data="reports" v-loading="loading" style="width: 100%">
          <el-table-column prop="title" label="报告标题" min-width="200" />
          <el-table-column prop="reportType" label="类型" width="120">
            <template #default="{ row }">
              <el-tag :type="getTypeTag(row.reportType)">
                {{ getTypeText(row.reportType) }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="status" label="状态" width="100">
            <template #default="{ row }">
              <el-tag :type="getStatusTag(row.status)">
                {{ getStatusText(row.status) }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="createdAt" label="创建时间" width="180">
            <template #default="{ row }">
              {{ formatDate(row.createdAt) }}
            </template>
          </el-table-column>
          <el-table-column label="操作" width="150" fixed="right">
            <template #default="{ row }">
              <el-button type="primary" link @click="viewReport(row.id)">
                查看
              </el-button>
              <el-button type="danger" link @click="deleteReport(row.id)">
                删除
              </el-button>
            </template>
          </el-table-column>
        </el-table>
        
        <el-pagination
          v-model:current-page="page"
          v-model:page-size="pageSize"
          :total="total"
          layout="total, prev, pager, next"
          @current-change="handlePageChange"
        />
      </el-card>
    </div>
    
    <!-- 报告详情对话框 -->
    <el-dialog
      v-model="dialogVisible"
      title="AI分析报告"
      width="80%"
      :close-on-click-modal="false"
    >
      <div v-if="currentReport" class="report-content">
        <div class="report-header">
          <h2>{{ currentReport.title }}</h2>
          <div class="report-meta">
            <span>类型: {{ getTypeText(currentReport.reportType) }}</span>
            <span>创建时间: {{ formatDate(currentReport.createdAt) }}</span>
            <span v-if="currentReport.tokensUsed">Token消耗: {{ currentReport.tokensUsed }}</span>
          </div>
        </div>
        <div class="report-body" v-html="renderMarkdown(currentReport.content)" />
      </div>
      <div v-else-if="generatingContent" class="generating-report">
        <div class="report-body" v-html="renderMarkdown(generatingContent)" />
      </div>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Refresh } from '@element-plus/icons-vue'
import { useAIReportStore } from '@/stores/modules/aiReport'
import dayjs from 'dayjs'

const store = useAIReportStore()

// 表单数据
const form = ref({
  reportType: 'overview',
  startDate: '',
  endDate: ''
})
const dateRange = ref<[string, string] | null>(null)

// 列表数据
const page = ref(1)
const pageSize = ref(10)
const dialogVisible = ref(false)

// 计算属性
const reports = computed(() => store.reportList)
const total = computed(() => store.total)
const loading = computed(() => store.loading)
const isGenerating = computed(() => store.isGenerating)
const generatingContent = computed(() => store.generatingContent)
const currentReport = computed(() => store.currentReport)
const progress = ref(0)
const progressStatus = ref('')

// 初始化
const init = () => {
  // 默认选择最近7天
  const end = dayjs()
  const start = end.subtract(7, 'day')
  dateRange.value = [start.format('YYYY-MM-DD'), end.format('YYYY-MM-DD')]
  
  fetchReports()
}

// 获取报告列表
const fetchReports = async () => {
  try {
    await store.fetchReports(page.value, pageSize.value)
  } catch (error) {
    ElMessage.error('获取报告列表失败')
  }
}

// 生成报告
const handleGenerate = async () => {
  if (!dateRange.value) {
    ElMessage.warning('请选择时间范围')
    return
  }
  
  form.value.startDate = dateRange.value[0]
  form.value.endDate = dateRange.value[1]
  
  try {
    progress.value = 0
    progressStatus.value = ''
    dialogVisible.value = true
    store.clearCurrentReport()
    
    // 模拟进度
    const progressTimer = setInterval(() => {
      if (progress.value < 90) {
        progress.value += Math.random() * 10
      }
    }, 1000)
    
    await store.generateReport(form.value)
    
    clearInterval(progressTimer)
    progress.value = 100
    progressStatus.value = 'success'
    
    ElMessage.success('报告生成成功')
    fetchReports()
  } catch (error) {
    progressStatus.value = 'exception'
    ElMessage.error('报告生成失败')
  }
}

// 查看报告
const viewReport = async (id: number) => {
  try {
    await store.fetchReportDetail(id)
    dialogVisible.value = true
  } catch (error) {
    ElMessage.error('获取报告详情失败')
  }
}

// 删除报告
const deleteReport = async (id: number) => {
  try {
    await ElMessageBox.confirm('确定要删除这份报告吗？', '提示', {
      type: 'warning'
    })
    await store.deleteReport(id)
    ElMessage.success('删除成功')
    fetchReports()
  } catch (error) {
    // 取消删除
  }
}

// 刷新列表
const refreshList = () => {
  fetchReports()
}

// 分页变化
const handlePageChange = (val: number) => {
  page.value = val
  fetchReports()
}

// 格式化日期
const formatDate = (date: string) => {
  return dayjs(date).format('YYYY-MM-DD HH:mm')
}

// 获取类型标签
const getTypeTag = (type: string) => {
  const map: Record<string, string> = {
    overview: 'primary',
    finance: 'success',
    customer: 'warning',
    room: 'info'
  }
  return map[type] || 'info'
}

// 获取类型文本
const getTypeText = (type: string) => {
  const map: Record<string, string> = {
    overview: '经营概览',
    finance: '财务分析',
    customer: '客户分析',
    room: '房型分析'
  }
  return map[type] || type
}

// 获取状态标签
const getStatusTag = (status: string) => {
  const map: Record<string, string> = {
    generating: 'warning',
    completed: 'success',
    failed: 'danger'
  }
  return map[status] || 'info'
}

// 获取状态文本
const getStatusText = (status: string) => {
  const map: Record<string, string> = {
    generating: '生成中',
    completed: '已完成',
    failed: '失败'
  }
  return map[status] || status
}

// 渲染Markdown（简单实现）
const renderMarkdown = (content: string) => {
  if (!content) return ''
  // 简单的Markdown转HTML
  return content
    .replace(/## (.*)/g, '<h2>$1</h2>')
    .replace(/### (.*)/g, '<h3>$1</h3>')
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\n/g, '<br>')
}

init()
</script>

<style scoped lang="scss">
.ai-analytics-page {
  padding: 20px;
  
  .page-content {
    margin-top: 20px;
    display: flex;
    flex-direction: column;
    gap: 20px;
  }
  
  .generate-card {
    .generating-area {
      margin-top: 20px;
      padding: 20px;
      background: #f5f7fa;
      border-radius: 4px;
      
      .generating-text {
        margin-top: 10px;
        text-align: center;
        color: #606266;
      }
    }
  }
  
  .reports-card {
    .card-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
  }
  
  .report-content {
    .report-header {
      margin-bottom: 20px;
      padding-bottom: 20px;
      border-bottom: 1px solid #e4e7ed;
      
      h2 {
        margin: 0 0 10px 0;
      }
      
      .report-meta {
        color: #909399;
        font-size: 14px;
        
        span {
          margin-right: 20px;
        }
      }
    }
    
    .report-body {
      line-height: 1.8;
      
      :deep(h2) {
        margin: 20px 0 10px;
        color: #303133;
      }
      
      :deep(h3) {
        margin: 15px 0 10px;
        color: #606266;
      }
      
      :deep(strong) {
        color: #409eff;
      }
    }
  }
  
  .generating-report {
    min-height: 300px;
  }
}
</style>
