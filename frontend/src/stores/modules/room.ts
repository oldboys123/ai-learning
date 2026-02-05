import { defineStore } from 'pinia'
import { ref } from 'vue'
import { request } from '@/utils/request'
import { mockRoomStorage, mockRoomTypeStorage, mockFloorStorage } from '@/utils/mockStorage'
import type { Room, RoomType, Floor, RoomStatusOverview } from '@/types/models'
import type { PageResponse, PageParams } from '@/types/index'

// 是否使用Mock数据 - 基于环境变量控制
const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true'

interface RoomQueryParams extends PageParams {
  status?: string
  roomTypeId?: number
  floorId?: number
  keyword?: string
}

interface RoomCreateParams {
  floorId: number
  roomTypeId: number
  roomNumber: string
  status: string
  description?: string
}

interface RoomUpdateParams extends Partial<RoomCreateParams> {}

interface RoomStatusUpdateParams {
  status: string
  notes?: string
}

export const useRoomStore = defineStore('room', () => {
  // 状态
  const roomList = ref<Room[]>([])
  const roomTypes = ref<RoomType[]>([])
  const floors = ref<Floor[]>([])
  const selectedRoom = ref<Room | null>(null)
  const roomStatusOverview = ref<RoomStatusOverview | null>(null)
  const loading = ref(false)

  // 获取房间列表
  const getRoomList = async (params: RoomQueryParams) => {
    loading.value = true
    try {
      if (USE_MOCK) {
        // 使用Mock数据
        const filter = (room: Room) => {
          if (params.status && room.status !== params.status) return false
          if (params.roomTypeId && room.roomTypeId !== params.roomTypeId) return false
          if (params.floorId && room.floorId !== params.floorId) return false
          if (params.keyword && !room.roomNumber.includes(params.keyword)) return false
          return true
        }
        const result = mockRoomStorage.getPage(params.page, params.pageSize, filter)
        roomList.value = result.list
        return result
      } else {
        const response = await request.get<PageResponse<Room>>('/api/rooms', { params })
        roomList.value = response.list
        return response
      }
    } finally {
      loading.value = false
    }
  }

  // 获取房间详情
  const getRoomDetail = async (id: number) => {
    try {
      if (USE_MOCK) {
        const room = mockRoomStorage.getById(id)
        if (!room) throw new Error('房间不存在')
        selectedRoom.value = room
        return room
      } else {
        const response = await request.get<Room>(`/api/rooms/${id}`)
        selectedRoom.value = response
        return response
      }
    } catch (error) {
      throw error
    }
  }

  // 创建房间
  const createRoom = async (data: RoomCreateParams) => {
    try {
      if (USE_MOCK) {
        const floor = mockFloorStorage.getById(data.floorId)
        const roomType = mockRoomTypeStorage.getById(data.roomTypeId)
        if (!floor || !roomType) throw new Error('楼层或房型不存在')
        
        const newRoom = mockRoomStorage.create({
          ...data,
          hotelId: 1,
          floor,
          roomType,
          features: [],
          images: []
        })
        return newRoom
      } else {
        return await request.post('/api/rooms', data)
      }
    } catch (error) {
      throw error
    }
  }

  // 更新房间
  const updateRoom = async (id: number, data: RoomUpdateParams) => {
    try {
      if (USE_MOCK) {
        const updateData: any = { ...data }
        if (data.floorId) {
          updateData.floor = mockFloorStorage.getById(data.floorId)
        }
        if (data.roomTypeId) {
          updateData.roomType = mockRoomTypeStorage.getById(data.roomTypeId)
        }
        const updated = mockRoomStorage.update(id, updateData)
        if (!updated) throw new Error('房间不存在')
        return updated
      } else {
        return await request.put(`/api/rooms/${id}`, data)
      }
    } catch (error) {
      throw error
    }
  }

  // 删除房间
  const deleteRoom = async (id: number) => {
    try {
      if (USE_MOCK) {
        const success = mockRoomStorage.delete(id)
        if (!success) throw new Error('房间不存在')
        return { success: true }
      } else {
        return await request.delete(`/api/rooms/${id}`)
      }
    } catch (error) {
      throw error
    }
  }

  // 更新房间状态
  const updateRoomStatus = async (id: number, data: RoomStatusUpdateParams) => {
    try {
      if (USE_MOCK) {
        const updated = mockRoomStorage.update(id, { status: data.status })
        if (!updated) throw new Error('房间不存在')
        return updated
      } else {
        return await request.patch(`/api/rooms/${id}/status`, data)
      }
    } catch (error) {
      throw error
    }
  }

  // 获取房态概览
  const getRoomStatusOverview = async () => {
    try {
      if (USE_MOCK) {
        const allRooms = mockRoomStorage.getAll()
        const overview: RoomStatusOverview = {
          vacant: allRooms.filter(r => r.status === 'VACANT').length,
          occupied: allRooms.filter(r => r.status === 'OCCUPIED').length,
          dirty: allRooms.filter(r => r.status === 'DIRTY').length,
          maintenance: allRooms.filter(r => r.status === 'MAINTENANCE').length,
          total: allRooms.length
        }
        roomStatusOverview.value = overview
        return overview
      } else {
        const response = await request.get<RoomStatusOverview>('/api/rooms/status/overview')
        roomStatusOverview.value = response
        return response
      }
    } catch (error) {
      throw error
    }
  }

  // 获取房型列表
  const getRoomTypeList = async (params?: PageParams) => {
    try {
      if (USE_MOCK) {
        const result = mockRoomTypeStorage.getPage(params?.page || 1, params?.pageSize || 100)
        roomTypes.value = result.list
        return result
      } else {
        const response = await request.get<PageResponse<RoomType>>('/api/room-types', { params })
        roomTypes.value = response.list
        return response
      }
    } catch (error) {
      throw error
    }
  }

  // 创建房型
  const createRoomType = async (data: any) => {
    try {
      if (USE_MOCK) {
        return mockRoomTypeStorage.create({ ...data, hotelId: 1 })
      } else {
        return await request.post('/api/room-types', data)
      }
    } catch (error) {
      throw error
    }
  }

  // 更新房型
  const updateRoomType = async (id: number, data: any) => {
    try {
      if (USE_MOCK) {
        const updated = mockRoomTypeStorage.update(id, data)
        if (!updated) throw new Error('房型不存在')
        return updated
      } else {
        return await request.put(`/api/room-types/${id}`, data)
      }
    } catch (error) {
      throw error
    }
  }

  // 删除房型
  const deleteRoomType = async (id: number) => {
    try {
      if (USE_MOCK) {
        const success = mockRoomTypeStorage.delete(id)
        if (!success) throw new Error('房型不存在')
        return { success: true }
      } else {
        return await request.delete(`/api/room-types/${id}`)
      }
    } catch (error) {
      throw error
    }
  }

  // 获取楼层列表
  const getFloorList = async (params?: PageParams) => {
    try {
      if (USE_MOCK) {
        const result = mockFloorStorage.getPage(params?.page || 1, params?.pageSize || 100)
        floors.value = result.list
        return result
      } else {
        const response = await request.get<PageResponse<Floor>>('/api/floors', { params })
        floors.value = response.list
        return response
      }
    } catch (error) {
      throw error
    }
  }

  // 创建楼层
  const createFloor = async (data: any) => {
    try {
      if (USE_MOCK) {
        return mockFloorStorage.create({ ...data, hotelId: 1 })
      } else {
        return await request.post('/api/floors', data)
      }
    } catch (error) {
      throw error
    }
  }

  // 更新楼层
  const updateFloor = async (id: number, data: any) => {
    try {
      if (USE_MOCK) {
        const updated = mockFloorStorage.update(id, data)
        if (!updated) throw new Error('楼层不存在')
        return updated
      } else {
        return await request.put(`/api/floors/${id}`, data)
      }
    } catch (error) {
      throw error
    }
  }

  // 删除楼层
  const deleteFloor = async (id: number) => {
    try {
      if (USE_MOCK) {
        const success = mockFloorStorage.delete(id)
        if (!success) throw new Error('楼层不存在')
        return { success: true }
      } else {
        return await request.delete(`/api/floors/${id}`)
      }
    } catch (error) {
      throw error
    }
  }

  return {
    // 状态
    roomList,
    roomTypes,
    floors,
    selectedRoom,
    roomStatusOverview,
    loading,
    
    // 方法
    getRoomList,
    getRoomDetail,
    createRoom,
    updateRoom,
    deleteRoom,
    updateRoomStatus,
    getRoomStatusOverview,
    getRoomTypeList,
    createRoomType,
    updateRoomType,
    deleteRoomType,
    getFloorList,
    createFloor,
    updateFloor,
    deleteFloor
  }
})
