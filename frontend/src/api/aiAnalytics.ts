// AI分析报告API封装
import { request } from '@/utils/request'

export interface GenerateReportParams {
  reportType: 'overview' | 'finance' | 'customer' | 'room'
  startDate: string
  endDate: string
}

export interface AIReport {
  id: number
  title: string
  reportType: string
  status: 'generating' | 'completed' | 'failed'
  createdAt: string
}

export interface AIReportDetail extends AIReport {
  content: string
  tokensUsed: number
  cost: number
}

export const aiAnalyticsApi = {
  // 流式生成报告
  generateReportStream(params: GenerateReportParams, onMessage: (chunk: string) => void, onComplete: () => void, onError: (error: Error) => void) {
    const eventSource = new EventSource(
      `/api/ai-analytics/generate?reportType=${params.reportType}&startDate=${params.startDate}&endDate=${params.endDate}`
    )
    
    eventSource.onmessage = (event) => {
      if (event.data === '[DONE]') {
        eventSource.close()
        onComplete()
      } else {
        onMessage(event.data)
      }
    }
    
    eventSource.onerror = (error) => {
      eventSource.close()
      onError(new Error('Stream error'))
    }
    
    return () => eventSource.close()
  },

  // 获取报告列表
  getReports(page: number = 1, size: number = 10) {
    return request.get('/api/ai-analytics/reports', {
      params: { page, size }
    })
  },

  // 获取报告详情
  getReportDetail(id: number) {
    return request.get(`/api/ai-analytics/reports/${id}`)
  },

  // 删除报告
  deleteReport(id: number) {
    return request.delete(`/api/ai-analytics/reports/${id}`)
  }
}
