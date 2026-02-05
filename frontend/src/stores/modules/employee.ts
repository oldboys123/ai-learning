import { defineStore } from 'pinia'
import { ref } from 'vue'
import { request } from '@/utils/request'
import { mockEmployeeStorage } from '@/utils/mockStorage'
import type { Employee, EmployeeSchedule } from '@/types/models'
import type { PageResponse, PageParams } from '@/types/index'

// 是否使用Mock数据 - 基于环境变量控制
const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true'

interface EmployeeQueryParams extends PageParams {
  department?: string
  employmentStatus?: string
  keyword?: string
}

interface EmployeeCreateParams {
  firstName: string
  lastName: string
  phone: string
  email?: string
  department: string
  position: string
  hireDate?: string
  employmentStatus?: 'ACTIVE' | 'INACTIVE' | 'TERMINATED'
  salary?: number
  emergencyContactName?: string
  emergencyContactPhone?: string
  address?: string
  idCard?: string
  remark?: string
}

interface EmployeeUpdateParams extends Partial<EmployeeCreateParams> {}

interface ScheduleQueryParams extends PageParams {
  employeeId?: number
  startDate?: string
  endDate?: string
}

interface ScheduleCreateParams {
  employeeId: number
  scheduleDate: string
  shiftStart: string
  shiftEnd: string
  shiftType: 'MORNING' | 'AFTERNOON' | 'NIGHT' | 'ON_CALL'
  notes?: string
}

// 排班数据存储键
const SCHEDULE_STORAGE_KEY = 'mock_employee_schedules'

export const useEmployeeStore = defineStore('employee', () => {
  // 状态
  const employeeList = ref<Employee[]>([])
  const currentEmployee = ref<Employee | null>(null)
  const scheduleList = ref<EmployeeSchedule[]>([])
  const loading = ref(false)
  const scheduleLoading = ref(false)

  // 获取员工列表
  const getEmployeeList = async (params: EmployeeQueryParams) => {
    loading.value = true
    try {
      if (USE_MOCK) {
        const filter = (employee: Employee) => {
          if (params.department && employee.department !== params.department) return false
          if (params.employmentStatus && employee.employmentStatus !== params.employmentStatus) return false
          if (params.keyword) {
            const keyword = params.keyword.toLowerCase()
            const matchName = employee.fullName.toLowerCase().includes(keyword)
            const matchCode = employee.employeeCode.toLowerCase().includes(keyword)
            const matchPhone = employee.phone.includes(keyword)
            if (!matchName && !matchCode && !matchPhone) return false
          }
          return true
        }
        const result = mockEmployeeStorage.getPage(params.page, params.pageSize, filter)
        employeeList.value = result.list
        return result
      } else {
        const response = await request.get<PageResponse<Employee>>('/api/employees', { params })
        employeeList.value = response.list
        return response
      }
    } finally {
      loading.value = false
    }
  }

  // 获取员工详情
  const getEmployeeDetail = async (id: number) => {
    try {
      if (USE_MOCK) {
        const employee = mockEmployeeStorage.getById(id)
        if (!employee) throw new Error('员工不存在')
        currentEmployee.value = employee
        return employee
      } else {
        const response = await request.get<Employee>(`/api/employees/${id}`)
        currentEmployee.value = response
        return response
      }
    } catch (error) {
      throw error
    }
  }

  // 创建员工
  const createEmployee = async (data: EmployeeCreateParams) => {
    try {
      if (USE_MOCK) {
        const employeeCode = 'EMP' + Date.now()
        const newEmployee = mockEmployeeStorage.create({
          ...data,
          hotelId: 1,
          employeeCode,
          fullName: data.firstName + data.lastName,
          employmentStatus: data.employmentStatus || 'ACTIVE',
          avatarUrl: '',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        })
        return newEmployee
      } else {
        return await request.post('/api/employees', data)
      }
    } catch (error) {
      throw error
    }
  }

  // 更新员工
  const updateEmployee = async (id: number, data: EmployeeUpdateParams) => {
    try {
      if (USE_MOCK) {
        const updateData: any = { ...data }
        if (data.firstName || data.lastName) {
          const employee = mockEmployeeStorage.getById(id)
          const firstName = data.firstName || employee?.firstName || ''
          const lastName = data.lastName || employee?.lastName || ''
          updateData.fullName = firstName + lastName
        }
        const updated = mockEmployeeStorage.update(id, updateData)
        if (!updated) throw new Error('员工不存在')
        return updated
      } else {
        return await request.put(`/api/employees/${id}`, data)
      }
    } catch (error) {
      throw error
    }
  }

  // 删除员工
  const deleteEmployee = async (id: number) => {
    try {
      if (USE_MOCK) {
        const success = mockEmployeeStorage.delete(id)
        if (!success) throw new Error('员工不存在')
        return { success: true }
      } else {
        return await request.delete(`/api/employees/${id}`)
      }
    } catch (error) {
      throw error
    }
  }

  // 获取排班列表
  const getScheduleList = async (params: ScheduleQueryParams) => {
    scheduleLoading.value = true
    try {
      if (USE_MOCK) {
        let schedules = getSchedulesFromStorage()
        
        // 筛选
        if (params.employeeId) {
          schedules = schedules.filter(s => s.employeeId === params.employeeId)
        }
        if (params.startDate) {
          schedules = schedules.filter(s => s.scheduleDate >= params.startDate!)
        }
        if (params.endDate) {
          schedules = schedules.filter(s => s.scheduleDate <= params.endDate!)
        }
        
        // 分页
        const total = schedules.length
        const start = (params.page - 1) * params.pageSize
        const end = start + params.pageSize
        const list = schedules.slice(start, end)
        
        scheduleList.value = list
        return { list, total }
      } else {
        const response = await request.get<PageResponse<EmployeeSchedule>>('/api/employee-schedules', { params })
        scheduleList.value = response.list
        return response
      }
    } finally {
      scheduleLoading.value = false
    }
  }

  // 创建排班
  const createSchedule = async (data: ScheduleCreateParams) => {
    try {
      if (USE_MOCK) {
        const schedules = getSchedulesFromStorage()
        const newSchedule: EmployeeSchedule = {
          id: Date.now(),
          ...data,
          status: 'SCHEDULED',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        }
        schedules.push(newSchedule)
        saveSchedulesToStorage(schedules)
        return newSchedule
      } else {
        return await request.post('/api/employee-schedules', data)
      }
    } catch (error) {
      throw error
    }
  }

  // 更新排班
  const updateSchedule = async (id: number, data: Partial<ScheduleCreateParams>) => {
    try {
      if (USE_MOCK) {
        const schedules = getSchedulesFromStorage()
        const index = schedules.findIndex(s => s.id === id)
        if (index === -1) throw new Error('排班记录不存在')
        
        schedules[index] = {
          ...schedules[index],
          ...data,
          updatedAt: new Date().toISOString()
        }
        saveSchedulesToStorage(schedules)
        return schedules[index]
      } else {
        return await request.put(`/api/employee-schedules/${id}`, data)
      }
    } catch (error) {
      throw error
    }
  }

  // 删除排班
  const deleteSchedule = async (id: number) => {
    try {
      if (USE_MOCK) {
        const schedules = getSchedulesFromStorage()
        const index = schedules.findIndex(s => s.id === id)
        if (index === -1) throw new Error('排班记录不存在')
        
        schedules.splice(index, 1)
        saveSchedulesToStorage(schedules)
        return { success: true }
      } else {
        return await request.delete(`/api/employee-schedules/${id}`)
      }
    } catch (error) {
      throw error
    }
  }

  // 从localStorage获取排班数据
  const getSchedulesFromStorage = (): EmployeeSchedule[] => {
    const data = localStorage.getItem(SCHEDULE_STORAGE_KEY)
    return data ? JSON.parse(data) : []
  }

  // 保存排班数据到localStorage
  const saveSchedulesToStorage = (schedules: EmployeeSchedule[]) => {
    localStorage.setItem(SCHEDULE_STORAGE_KEY, JSON.stringify(schedules))
  }

  // 初始化示例排班数据
  const initSampleSchedules = () => {
    if (!localStorage.getItem(SCHEDULE_STORAGE_KEY)) {
      const today = new Date()
      const sampleSchedules: EmployeeSchedule[] = []
      
      // 为每个员工生成本周的排班
      const employees = mockEmployeeStorage.getAll()
      employees.forEach(employee => {
        for (let i = 0; i < 7; i++) {
          const date = new Date(today)
          date.setDate(date.getDate() + i)
          const dateStr = date.toISOString().split('T')[0]
          
          // 随机分配班次
          const shifts: Array<{ type: 'MORNING' | 'AFTERNOON' | 'NIGHT' | 'ON_CALL', start: string, end: string }> = [
            { type: 'MORNING', start: '08:00:00', end: '16:00:00' },
            { type: 'AFTERNOON', start: '16:00:00', end: '00:00:00' },
            { type: 'NIGHT', start: '00:00:00', end: '08:00:00' }
          ]
          const shift = shifts[Math.floor(Math.random() * shifts.length)]
          
          sampleSchedules.push({
            id: Date.now() + Math.random(),
            employeeId: employee.id,
            scheduleDate: dateStr,
            shiftStart: shift.start,
            shiftEnd: shift.end,
            shiftType: shift.type,
            status: 'SCHEDULED',
            notes: '',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
          })
        }
      })
      
      saveSchedulesToStorage(sampleSchedules)
    }
  }

  // 初始化
  initSampleSchedules()

  return {
    // 状态
    employeeList,
    currentEmployee,
    scheduleList,
    loading,
    scheduleLoading,
    
    // 方法
    getEmployeeList,
    getEmployeeDetail,
    createEmployee,
    updateEmployee,
    deleteEmployee,
    getScheduleList,
    createSchedule,
    updateSchedule,
    deleteSchedule
  }
})
