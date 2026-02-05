import { defineStore } from 'pinia'
import { ref } from 'vue'
import { request } from '@/utils/request'
import type { RevenueRecord, ExpenseRecord, FinancialReport } from '@/types/models'
import type { PageResponse, PageParams } from '@/types/index'

// 是否使用Mock数据 - 基于环境变量控制
const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true'

// 存储键
const REVENUE_KEY = 'mock_revenue_records'
const EXPENSE_KEY = 'mock_expense_records'
const REPORT_KEY = 'mock_financial_reports'

interface RevenueQueryParams extends PageParams {
  startDate?: string
  endDate?: string
  category?: string
  orderId?: number
}

interface ExpenseQueryParams extends PageParams {
  startDate?: string
  endDate?: string
  category?: string
}

interface RevenueCreateParams {
  orderId?: number
  category: string
  amount: number
  description?: string
  paymentMethod?: string
  transactionId?: string
  recordedBy: number
}

interface ExpenseCreateParams {
  category: string
  amount: number
  description?: string
  expenseDate: string
  approvedBy?: number
  recordedBy: number
}

export const useFinanceStore = defineStore('finance', () => {
  // 状态
  const revenueList = ref<RevenueRecord[]>([])
  const expenseList = ref<ExpenseRecord[]>([])
  const financialReports = ref<FinancialReport[]>([])
  const financeOverview = ref({
    todayRevenue: 0,
    todayExpense: 0,
    monthRevenue: 0,
    monthExpense: 0,
    yearRevenue: 0,
    yearExpense: 0
  })
  const loading = ref(false)

  // 从localStorage获取数据
  const getRevenuesFromStorage = (): RevenueRecord[] => {
    const data = localStorage.getItem(REVENUE_KEY)
    return data ? JSON.parse(data) : []
  }

  const getExpensesFromStorage = (): ExpenseRecord[] => {
    const data = localStorage.getItem(EXPENSE_KEY)
    return data ? JSON.parse(data) : []
  }

  const getReportsFromStorage = (): FinancialReport[] => {
    const data = localStorage.getItem(REPORT_KEY)
    return data ? JSON.parse(data) : []
  }

  // 保存数据到localStorage
  const saveRevenuesToStorage = (data: RevenueRecord[]) => {
    localStorage.setItem(REVENUE_KEY, JSON.stringify(data))
  }

  const saveExpensesToStorage = (data: ExpenseRecord[]) => {
    localStorage.setItem(EXPENSE_KEY, JSON.stringify(data))
  }

  const saveReportsToStorage = (data: FinancialReport[]) => {
    localStorage.setItem(REPORT_KEY, JSON.stringify(data))
  }

  // 初始化示例数据
  const initSampleData = () => {
    if (!localStorage.getItem(REVENUE_KEY)) {
      const today = new Date()
      const revenues: RevenueRecord[] = []
      
      // 生成最近30天的收入数据
      for (let i = 0; i < 30; i++) {
        const date = new Date(today)
        date.setDate(date.getDate() - i)
        const dateStr = date.toISOString().split('T')[0]
        
        // 每天2-5笔收入
        const count = Math.floor(Math.random() * 4) + 2
        for (let j = 0; j < count; j++) {
          revenues.push({
            id: Date.now() + Math.random(),
            hotelId: 1,
            orderId: Math.floor(Math.random() * 100) + 1,
            category: ['ROOM', 'FOOD', 'SERVICE', 'OTHER'][Math.floor(Math.random() * 4)],
            amount: Math.floor(Math.random() * 1000) + 200,
            description: '收入记录',
            paymentMethod: ['CASH', 'CARD', 'WECHAT', 'ALIPAY'][Math.floor(Math.random() * 4)],
            transactionId: 'TRX' + Date.now() + Math.random(),
            recordedBy: 1,
            recordedAt: dateStr + ' ' + String(Math.floor(Math.random() * 24)).padStart(2, '0') + ':00:00',
            createdAt: date.toISOString(),
            updatedAt: date.toISOString()
          })
        }
      }
      
      saveRevenuesToStorage(revenues)
    }

    if (!localStorage.getItem(EXPENSE_KEY)) {
      const today = new Date()
      const expenses: ExpenseRecord[] = []
      
      // 生成最近30天的支出数据
      for (let i = 0; i < 30; i++) {
        const date = new Date(today)
        date.setDate(date.getDate() - i)
        const dateStr = date.toISOString().split('T')[0]
        
        // 每天1-3笔支出
        const count = Math.floor(Math.random() * 3) + 1
        for (let j = 0; j < count; j++) {
          expenses.push({
            id: Date.now() + Math.random(),
            hotelId: 1,
            category: ['SALARY', 'UTILITIES', 'MAINTENANCE', 'SUPPLIES', 'OTHER'][Math.floor(Math.random() * 5)],
            amount: Math.floor(Math.random() * 500) + 100,
            description: '支出记录',
            expenseDate: dateStr,
            approvedBy: 1,
            recordedBy: 1,
            recordedAt: date.toISOString(),
            createdAt: date.toISOString(),
            updatedAt: date.toISOString()
          })
        }
      }
      
      saveExpensesToStorage(expenses)
    }
  }

  // 获取收入列表
  const getRevenueList = async (params: RevenueQueryParams) => {
    loading.value = true
    try {
      if (USE_MOCK) {
        let revenues = getRevenuesFromStorage()
        
        // 筛选
        if (params.startDate) {
          revenues = revenues.filter(r => r.recordedAt >= params.startDate!)
        }
        if (params.endDate) {
          revenues = revenues.filter(r => r.recordedAt <= params.endDate! + ' 23:59:59')
        }
        if (params.category) {
          revenues = revenues.filter(r => r.category === params.category)
        }
        if (params.orderId) {
          revenues = revenues.filter(r => r.orderId === params.orderId)
        }
        
        // 按时间倒序
        revenues.sort((a, b) => new Date(b.recordedAt).getTime() - new Date(a.recordedAt).getTime())
        
        // 分页
        const total = revenues.length
        const start = (params.page - 1) * params.pageSize
        const end = start + params.pageSize
        const list = revenues.slice(start, end)
        
        revenueList.value = list
        return { list, total }
      } else {
        const response = await request.get<PageResponse<RevenueRecord>>('/api/finance/revenues', { params })
        revenueList.value = response.list
        return response
      }
    } finally {
      loading.value = false
    }
  }

  // 创建收入记录
  const createRevenue = async (data: RevenueCreateParams) => {
    try {
      if (USE_MOCK) {
        const revenues = getRevenuesFromStorage()
        const newRevenue: RevenueRecord = {
          id: Date.now(),
          hotelId: 1,
          ...data,
          recordedAt: new Date().toISOString(),
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        }
        revenues.push(newRevenue)
        saveRevenuesToStorage(revenues)
        return newRevenue
      } else {
        return await request.post('/api/finance/revenues', data)
      }
    } catch (error) {
      throw error
    }
  }

  // 获取支出列表
  const getExpenseList = async (params: ExpenseQueryParams) => {
    loading.value = true
    try {
      if (USE_MOCK) {
        let expenses = getExpensesFromStorage()
        
        // 筛选
        if (params.startDate) {
          expenses = expenses.filter(e => e.expenseDate >= params.startDate!)
        }
        if (params.endDate) {
          expenses = expenses.filter(e => e.expenseDate <= params.endDate!)
        }
        if (params.category) {
          expenses = expenses.filter(e => e.category === params.category)
        }
        
        // 按日期倒序
        expenses.sort((a, b) => new Date(b.expenseDate).getTime() - new Date(a.expenseDate).getTime())
        
        // 分页
        const total = expenses.length
        const start = (params.page - 1) * params.pageSize
        const end = start + params.pageSize
        const list = expenses.slice(start, end)
        
        expenseList.value = list
        return { list, total }
      } else {
        const response = await request.get<PageResponse<ExpenseRecord>>('/api/finance/expenses', { params })
        expenseList.value = response.list
        return response
      }
    } finally {
      loading.value = false
    }
  }

  // 创建支出记录
  const createExpense = async (data: ExpenseCreateParams) => {
    try {
      if (USE_MOCK) {
        const expenses = getExpensesFromStorage()
        const newExpense: ExpenseRecord = {
          id: Date.now(),
          hotelId: 1,
          ...data,
          recordedAt: new Date().toISOString(),
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        }
        expenses.push(newExpense)
        saveExpensesToStorage(expenses)
        return newExpense
      } else {
        return await request.post('/api/finance/expenses', data)
      }
    } catch (error) {
      throw error
    }
  }

  // 获取财务概览
  const getFinanceOverview = async () => {
    try {
      if (USE_MOCK) {
        const revenues = getRevenuesFromStorage()
        const expenses = getExpensesFromStorage()
        
        const today = new Date().toISOString().split('T')[0]
        const monthStart = today.substring(0, 7) + '-01'
        const yearStart = today.substring(0, 4) + '-01-01'
        
        const todayRevenue = revenues
          .filter(r => r.recordedAt.startsWith(today))
          .reduce((sum, r) => sum + r.amount, 0)
        
        const todayExpense = expenses
          .filter(e => e.expenseDate === today)
          .reduce((sum, e) => sum + e.amount, 0)
        
        const monthRevenue = revenues
          .filter(r => r.recordedAt >= monthStart)
          .reduce((sum, r) => sum + r.amount, 0)
        
        const monthExpense = expenses
          .filter(e => e.expenseDate >= monthStart)
          .reduce((sum, e) => sum + e.amount, 0)
        
        const yearRevenue = revenues
          .filter(r => r.recordedAt >= yearStart)
          .reduce((sum, r) => sum + r.amount, 0)
        
        const yearExpense = expenses
          .filter(e => e.expenseDate >= yearStart)
          .reduce((sum, e) => sum + e.amount, 0)
        
        financeOverview.value = {
          todayRevenue,
          todayExpense,
          monthRevenue,
          monthExpense,
          yearRevenue,
          yearExpense
        }
        
        return financeOverview.value
      } else {
        const response = await request.get('/api/finance/overview')
        financeOverview.value = response
        return response
      }
    } catch (error) {
      throw error
    }
  }

  // 获取财务报表
  const getFinancialReports = async (params?: { year?: number; month?: number }) => {
    try {
      if (USE_MOCK) {
        let reports = getReportsFromStorage()
        
        if (params?.year) {
          reports = reports.filter(r => r.reportYear === params.year)
        }
        if (params?.month) {
          reports = reports.filter(r => r.reportMonth === params.month)
        }
        
        financialReports.value = reports
        return reports
      } else {
        const response = await request.get<FinancialReport[]>('/api/finance/reports', { params })
        financialReports.value = response
        return response
      }
    } catch (error) {
      throw error
    }
  }

  // 生成报表
  const generateReport = async (year: number, month: number) => {
    try {
      if (USE_MOCK) {
        const revenues = getRevenuesFromStorage()
        const expenses = getExpensesFromStorage()
        
        const monthStart = `${year}-${String(month).padStart(2, '0')}-01`
        const monthEnd = `${year}-${String(month).padStart(2, '0')}-31`
        
        const monthRevenues = revenues.filter(r => r.recordedAt >= monthStart && r.recordedAt <= monthEnd)
        const monthExpenses = expenses.filter(e => e.expenseDate >= monthStart && e.expenseDate <= monthEnd)
        
        const totalRevenue = monthRevenues.reduce((sum, r) => sum + r.amount, 0)
        const totalExpense = monthExpenses.reduce((sum, e) => sum + e.amount, 0)
        
        // 按类别统计
        const revenueByCategory: Record<string, number> = {}
        const expenseByCategory: Record<string, number> = {}
        
        monthRevenues.forEach(r => {
          revenueByCategory[r.category] = (revenueByCategory[r.category] || 0) + r.amount
        })
        
        monthExpenses.forEach(e => {
          expenseByCategory[e.category] = (expenseByCategory[e.category] || 0) + e.amount
        })
        
        const reports = getReportsFromStorage()
        const newReport: FinancialReport = {
          id: Date.now(),
          hotelId: 1,
          reportYear: year,
          reportMonth: month,
          reportType: 'MONTHLY',
          totalRevenue,
          totalExpense,
          netProfit: totalRevenue - totalExpense,
          revenueByCategory: JSON.stringify(revenueByCategory),
          expenseByCategory: JSON.stringify(expenseByCategory),
          roomRevenue: revenueByCategory['ROOM'] || 0,
          foodRevenue: revenueByCategory['FOOD'] || 0,
          otherRevenue: revenueByCategory['OTHER'] || 0,
          salaryExpense: expenseByCategory['SALARY'] || 0,
          utilitiesExpense: expenseByCategory['UTILITIES'] || 0,
          maintenanceExpense: expenseByCategory['MAINTENANCE'] || 0,
          otherExpense: expenseByCategory['OTHER'] || 0,
          generatedBy: 1,
          generatedAt: new Date().toISOString(),
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        }
        
        reports.push(newReport)
        saveReportsToStorage(reports)
        
        return newReport
      } else {
        return await request.post('/api/finance/reports/generate', { year, month })
      }
    } catch (error) {
      throw error
    }
  }

  // 初始化
  initSampleData()

  return {
    // 状态
    revenueList,
    expenseList,
    financialReports,
    financeOverview,
    loading,
    
    // 方法
    getRevenueList,
    createRevenue,
    getExpenseList,
    createExpense,
    getFinanceOverview,
    getFinancialReports,
    generateReport
  }
})
