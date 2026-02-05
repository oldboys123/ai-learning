import { defineStore } from 'pinia'
import { ref } from 'vue'
import { request } from '@/utils/request'
import { mockOrderStorage, mockRoomStorage, mockCustomerStorage } from '@/utils/mockStorage'
import type { Order, OrderRoom, OrderService } from '@/types/models'
import type { PageResponse, PageParams } from '@/types/index'

// 是否使用Mock数据 - 基于环境变量控制
const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true'

interface OrderQueryParams extends PageParams {
  orderStatus?: string
  customerId?: number
  roomId?: number
  startDate?: string
  endDate?: string
  keyword?: string
}

interface OrderCreateParams {
  customerId: number
  roomIds: number[]
  checkInDate: string
  checkOutDate: string
  expectedArrivalTime?: string
  expectedDepartureTime?: string
  adultsCount: number
  childrenCount?: number
  specialRequests?: string
  orderType?: 'ROOM' | 'MEETING' | 'BANQUET'
  source?: 'DIRECT' | 'OTA' | 'PHONE' | 'WALK_IN' | 'CORPORATE'
  remark?: string
}

interface OrderUpdateParams extends Partial<OrderCreateParams> {}

// 订单服务存储键
const ORDER_SERVICE_KEY = 'mock_order_services'

export const useOrderStore = defineStore('order', () => {
  // 状态
  const orderList = ref<Order[]>([])
  const currentOrder = ref<Order | null>(null)
  const orderServices = ref<OrderService[]>([])
  const loading = ref(false)

  // 获取订单列表
  const getOrderList = async (params: OrderQueryParams) => {
    loading.value = true
    try {
      if (USE_MOCK) {
        const filter = (order: Order) => {
          if (params.orderStatus && order.orderStatus !== params.orderStatus) return false
          if (params.customerId && order.customerId !== params.customerId) return false
          if (params.roomId) {
            const hasRoom = order.rooms?.some(r => r.roomId === params.roomId)
            if (!hasRoom) return false
          }
          if (params.startDate && order.checkInDate < params.startDate) return false
          if (params.endDate && order.checkOutDate > params.endDate) return false
          if (params.keyword) {
            const keyword = params.keyword.toLowerCase()
            const matchOrderNumber = order.orderNumber.toLowerCase().includes(keyword)
            const matchCustomer = order.customer?.fullName.toLowerCase().includes(keyword)
            if (!matchOrderNumber && !matchCustomer) return false
          }
          return true
        }
        const result = mockOrderStorage.getPage(params.page, params.pageSize, filter)
        
        // 填充关联数据
        result.list = result.list.map(order => ({
          ...order,
          customer: mockCustomerStorage.getById(order.customerId),
          rooms: order.rooms?.map((room: OrderRoom) => ({
            ...room,
            room: mockRoomStorage.getById(room.roomId)
          }))
        }))
        
        orderList.value = result.list
        return result
      } else {
        const response = await request.get<PageResponse<Order>>('/api/orders', { params })
        orderList.value = response.list
        return response
      }
    } finally {
      loading.value = false
    }
  }

  // 获取订单详情
  const getOrderDetail = async (id: number) => {
    try {
      if (USE_MOCK) {
        const order = mockOrderStorage.getById(id)
        if (!order) throw new Error('订单不存在')
        
        // 填充关联数据
        const enrichedOrder = {
          ...order,
          customer: mockCustomerStorage.getById(order.customerId),
          rooms: order.rooms?.map((room: OrderRoom) => ({
            ...room,
            room: mockRoomStorage.getById(room.roomId)
          }))
        }
        
        currentOrder.value = enrichedOrder
        return enrichedOrder
      } else {
        const response = await request.get<Order>(`/api/orders/${id}`)
        currentOrder.value = response
        return response
      }
    } catch (error) {
      throw error
    }
  }

  // 创建订单
  const createOrder = async (data: OrderCreateParams) => {
    try {
      if (USE_MOCK) {
        const orderNumber = 'ORD' + Date.now()
        
        // 计算订单金额
        let totalAmount = 0
        const orderRooms: OrderRoom[] = data.roomIds.map(roomId => {
          const room = mockRoomStorage.getById(roomId)
          if (!room) throw new Error('房间不存在')
          
          const nights = Math.ceil((new Date(data.checkOutDate).getTime() - new Date(data.checkInDate).getTime()) / (1000 * 60 * 60 * 24))
          const roomPrice = room.roomType?.basePrice || 0
          totalAmount += roomPrice * nights
          
          return {
            id: Date.now() + Math.random(),
            orderId: 0,
            roomId,
            roomPrice,
            assignedAt: new Date().toISOString(),
            room
          }
        })
        
        const newOrder = mockOrderStorage.create({
          ...data,
          hotelId: 1,
          orderNumber,
          orderStatus: 'PENDING',
          totalAmount,
          paidAmount: 0,
          depositAmount: 0,
          refundAmount: 0,
          currency: 'CNY',
          actualCheckInTime: '',
          actualCheckOutTime: '',
          createdBy: 1,
          customer: mockCustomerStorage.getById(data.customerId),
          rooms: orderRooms
        })
        
        // 更新房间状态为预订
        data.roomIds.forEach(roomId => {
          mockRoomStorage.update(roomId, { status: 'RESERVED' })
        })
        
        return newOrder
      } else {
        return await request.post('/api/orders', data)
      }
    } catch (error) {
      throw error
    }
  }

  // 更新订单
  const updateOrder = async (id: number, data: OrderUpdateParams) => {
    try {
      if (USE_MOCK) {
        const updated = mockOrderStorage.update(id, data)
        if (!updated) throw new Error('订单不存在')
        return updated
      } else {
        return await request.put(`/api/orders/${id}`, data)
      }
    } catch (error) {
      throw error
    }
  }

  // 取消订单
  const cancelOrder = async (id: number, reason?: string) => {
    try {
      if (USE_MOCK) {
        const order = mockOrderStorage.getById(id)
        if (!order) throw new Error('订单不存在')
        
        // 释放房间
        order.rooms?.forEach((room: OrderRoom) => {
          mockRoomStorage.update(room.roomId, { status: 'VACANT' })
        })
        
        const updated = mockOrderStorage.update(id, { 
          orderStatus: 'CANCELLED',
          remark: reason || '已取消'
        })
        return updated
      } else {
        return await request.post(`/api/orders/${id}/cancel`, { reason })
      }
    } catch (error) {
      throw error
    }
  }

  // 办理入住
  const checkIn = async (id: number) => {
    try {
      if (USE_MOCK) {
        const order = mockOrderStorage.getById(id)
        if (!order) throw new Error('订单不存在')
        
        // 更新房间状态为入住
        order.rooms?.forEach((room: OrderRoom) => {
          mockRoomStorage.update(room.roomId, { status: 'OCCUPIED' })
        })
        
        const updated = mockOrderStorage.update(id, { 
          orderStatus: 'CHECKED_IN',
          actualCheckInTime: new Date().toISOString()
        })
        return updated
      } else {
        return await request.post(`/api/orders/${id}/check-in`)
      }
    } catch (error) {
      throw error
    }
  }

  // 办理退房
  const checkOut = async (id: number) => {
    try {
      if (USE_MOCK) {
        const order = mockOrderStorage.getById(id)
        if (!order) throw new Error('订单不存在')
        
        // 更新房间状态为脏房
        order.rooms?.forEach((room: OrderRoom) => {
          mockRoomStorage.update(room.roomId, { status: 'DIRTY' })
        })
        
        const updated = mockOrderStorage.update(id, { 
          orderStatus: 'CHECKED_OUT',
          actualCheckOutTime: new Date().toISOString()
        })
        return updated
      } else {
        return await request.post(`/api/orders/${id}/check-out`)
      }
    } catch (error) {
      throw error
    }
  }

  // 获取订单服务列表
  const getOrderServices = async (orderId: number) => {
    try {
      if (USE_MOCK) {
        const services = getServicesFromStorage().filter(s => s.orderId === orderId)
        orderServices.value = services
        return services
      } else {
        const response = await request.get<OrderService[]>(`/api/orders/${orderId}/services`)
        orderServices.value = response
        return response
      }
    } catch (error) {
      throw error
    }
  }

  // 添加订单服务
  const addOrderService = async (orderId: number, serviceData: any) => {
    try {
      if (USE_MOCK) {
        const services = getServicesFromStorage()
        const newService: OrderService = {
          id: Date.now(),
          orderId,
          serviceItemId: serviceData.serviceItemId,
          serviceName: serviceData.serviceName,
          quantity: serviceData.quantity || 1,
          unitPrice: serviceData.unitPrice,
          totalPrice: (serviceData.quantity || 1) * serviceData.unitPrice,
          serviceTime: new Date().toISOString(),
          status: 'COMPLETED',
          remark: serviceData.remark || '',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        }
        services.push(newService)
        saveServicesToStorage(services)
        
        // 更新订单总金额
        const order = mockOrderStorage.getById(orderId)
        if (order) {
          mockOrderStorage.update(orderId, { 
            totalAmount: order.totalAmount + newService.totalPrice 
          })
        }
        
        return newService
      } else {
        return await request.post(`/api/orders/${orderId}/services`, serviceData)
      }
    } catch (error) {
      throw error
    }
  }

  // 从localStorage获取服务数据
  const getServicesFromStorage = (): OrderService[] => {
    const data = localStorage.getItem(ORDER_SERVICE_KEY)
    return data ? JSON.parse(data) : []
  }

  // 保存服务数据到localStorage
  const saveServicesToStorage = (services: OrderService[]) => {
    localStorage.setItem(ORDER_SERVICE_KEY, JSON.stringify(services))
  }

  return {
    // 状态
    orderList,
    currentOrder,
    orderServices,
    loading,
    
    // 方法
    getOrderList,
    getOrderDetail,
    createOrder,
    updateOrder,
    cancelOrder,
    checkIn,
    checkOut,
    getOrderServices,
    addOrderService
  }
})
