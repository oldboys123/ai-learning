import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { aiAnalyticsApi, type AIReport, type AIReportDetail, type GenerateReportParams } from '@/api/aiAnalytics'

export const useAIReportStore = defineStore('aiReport', () => {
  // State
  const reports = ref<AIReport[]>([])
  const currentReport = ref<AIReportDetail | null>(null)
  const generatingContent = ref('')
  const isGenerating = ref(false)
  const total = ref(0)
  const loading = ref(false)

  // Getters
  const reportList = computed(() => reports.value)
  const hasCurrentReport = computed(() => currentReport.value !== null)

  // Actions
  // 获取报告列表
  const fetchReports = async (page: number = 1, size: number = 10) => {
    loading.value = true
    try {
      const res = await aiAnalyticsApi.getReports(page, size)
      reports.value = res.data.list || []
      total.value = res.data.total || 0
      return res.data
    } catch (error) {
      console.error('获取报告列表失败:', error)
      throw error
    } finally {
      loading.value = false
    }
  }

  // 获取报告详情
  const fetchReportDetail = async (id: number) => {
    loading.value = true
    try {
      const res = await aiAnalyticsApi.getReportDetail(id)
      currentReport.value = res.data
      return res.data
    } catch (error) {
      console.error('获取报告详情失败:', error)
      throw error
    } finally {
      loading.value = false
    }
  }

  // 流式生成报告
  const generateReport = async (params: GenerateReportParams) => {
    isGenerating.value = true
    generatingContent.value = ''
    
    return new Promise<void>((resolve, reject) => {
      aiAnalyticsApi.generateReportStream(
        params,
        (chunk) => {
          generatingContent.value += chunk
        },
        () => {
          isGenerating.value = false
          resolve()
        },
        (error) => {
          isGenerating.value = false
          reject(error)
        }
      )
    })
  }

  // 删除报告
  const deleteReport = async (id: number) => {
    try {
      await aiAnalyticsApi.deleteReport(id)
      // 从列表中移除
      reports.value = reports.value.filter(r => r.id !== id)
      return true
    } catch (error) {
      console.error('删除报告失败:', error)
      throw error
    }
  }

  // 清空当前报告
  const clearCurrentReport = () => {
    currentReport.value = null
    generatingContent.value = ''
  }

  return {
    // State
    reports,
    currentReport,
    generatingContent,
    isGenerating,
    total,
    loading,
    // Getters
    reportList,
    hasCurrentReport,
    // Actions
    fetchReports,
    fetchReportDetail,
    generateReport,
    deleteReport,
    clearCurrentReport
  }
})
