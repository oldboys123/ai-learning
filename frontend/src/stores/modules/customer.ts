import { defineStore } from 'pinia'
import { ref } from 'vue'
import { request } from '@/utils/request'
import { mockCustomerStorage } from '@/utils/mockStorage'
import type { Customer, CustomerStatistics } from '@/types/models'
import type { PageResponse, PageParams } from '@/types/index'

// 是否使用Mock数据 - 基于环境变量控制
const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true'

interface CustomerQueryParams extends PageParams {
  customerType?: string
  memberLevel?: string
  keyword?: string
}

interface CustomerCreateParams {
  customerNumber: string
  firstName: string
  lastName: string
  phone: string
  email?: string
  idCard?: string
  passport?: string
  address?: string
  gender?: 'MALE' | 'FEMALE' | 'OTHER'
  birthDate?: string
  nationality?: string
  customerType?: 'REGULAR' | 'VIP' | 'CORPORATE'
}

interface CustomerUpdateParams extends Partial<CustomerCreateParams> {}

export const useCustomerStore = defineStore('customer', () => {
  // 状态
  const customerList = ref<Customer[]>([])
  const currentCustomer = ref<Customer | null>(null)
  const customerStatistics = ref<CustomerStatistics | null>(null)
  const loading = ref(false)

  // 获取客户列表
  const getCustomerList = async (params: CustomerQueryParams) => {
    loading.value = true
    try {
      if (USE_MOCK) {
        const filter = (customer: Customer) => {
          if (params.customerType && customer.customerType !== params.customerType) return false
          if (params.memberLevel && customer.memberLevel !== params.memberLevel) return false
          if (params.keyword) {
            const keyword = params.keyword.toLowerCase()
            const matchName = customer.fullName.toLowerCase().includes(keyword)
            const matchPhone = customer.phone.includes(keyword)
            const matchIdCard = customer.idCard?.includes(keyword)
            if (!matchName && !matchPhone && !matchIdCard) return false
          }
          return true
        }
        const result = mockCustomerStorage.getPage(params.page, params.pageSize, filter)
        customerList.value = result.list
        return result
      } else {
        const response = await request.get<PageResponse<Customer>>('/api/customers', { params })
        customerList.value = response.list
        return response
      }
    } finally {
      loading.value = false
    }
  }

  // 获取客户详情
  const getCustomerDetail = async (id: number) => {
    try {
      if (USE_MOCK) {
        const customer = mockCustomerStorage.getById(id)
        if (!customer) throw new Error('客户不存在')
        currentCustomer.value = customer
        return customer
      } else {
        const response = await request.get<Customer>(`/api/customers/${id}`)
        currentCustomer.value = response
        return response
      }
    } catch (error) {
      throw error
    }
  }

  // 创建客户
  const createCustomer = async (data: CustomerCreateParams) => {
    try {
      if (USE_MOCK) {
        const newCustomer = mockCustomerStorage.create({
          ...data,
          hotelId: 1,
          fullName: data.firstName + data.lastName,
          passport: '',
          address: '',
          nationality: '中国',
          memberLevel: '普通会员',
          totalSpent: 0,
          totalNights: 0,
          lastVisitedDate: '',
          remark: '',
          status: 1
        })
        return newCustomer
      } else {
        return await request.post('/api/customers', data)
      }
    } catch (error) {
      throw error
    }
  }

  // 更新客户
  const updateCustomer = async (id: number, data: CustomerUpdateParams) => {
    try {
      if (USE_MOCK) {
        const updateData: any = { ...data }
        if (data.firstName || data.lastName) {
          const customer = mockCustomerStorage.getById(id)
          const firstName = data.firstName || customer?.firstName || ''
          const lastName = data.lastName || customer?.lastName || ''
          updateData.fullName = firstName + lastName
        }
        const updated = mockCustomerStorage.update(id, updateData)
        if (!updated) throw new Error('客户不存在')
        return updated
      } else {
        return await request.put(`/api/customers/${id}`, data)
      }
    } catch (error) {
      throw error
    }
  }

  // 删除客户
  const deleteCustomer = async (id: number) => {
    try {
      if (USE_MOCK) {
        const success = mockCustomerStorage.delete(id)
        if (!success) throw new Error('客户不存在')
        return { success: true }
      } else {
        return await request.delete(`/api/customers/${id}`)
      }
    } catch (error) {
      throw error
    }
  }

  // 获取客户订单历史
  const getCustomerOrders = async (id: number, params?: PageParams) => {
    try {
      if (USE_MOCK) {
        // 模拟返回空数组
        return { list: [], total: 0 }
      } else {
        return await request.get<PageResponse<any>>(`/api/customers/${id}/orders`, { params })
      }
    } catch (error) {
      throw error
    }
  }

  // 获取客户统计信息
  const getCustomerStatistics = async (id: number) => {
    try {
      if (USE_MOCK) {
        const customer = mockCustomerStorage.getById(id)
        if (!customer) throw new Error('客户不存在')
        
        const stats: CustomerStatistics = {
          totalOrders: Math.floor(Math.random() * 20) + 1,
          totalNights: customer.totalNights,
          totalSpent: customer.totalSpent,
          averageSpent: customer.totalSpent / (customer.totalNights || 1),
          lastVisitDate: customer.lastVisitedDate
        }
        customerStatistics.value = stats
        return stats
      } else {
        const response = await request.get<CustomerStatistics>(`/api/customers/${id}/statistics`)
        customerStatistics.value = response
        return response
      }
    } catch (error) {
      throw error
    }
  }

  return {
    // 状态
    customerList,
    currentCustomer,
    customerStatistics,
    loading,
    
    // 方法
    getCustomerList,
    getCustomerDetail,
    createCustomer,
    updateCustomer,
    deleteCustomer,
    getCustomerOrders,
    getCustomerStatistics
  }
})
