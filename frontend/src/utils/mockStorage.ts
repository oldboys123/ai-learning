// Mock数据持久化存储管理
// 使用localStorage实现数据的持久化，刷新页面后数据不丢失

import type { Room, RoomType, Floor, Customer, Employee, Order, SysUser, SysRole } from '@/types/models'

// 存储键名定义
const STORAGE_KEYS = {
  ROOMS: 'mock_rooms',
  ROOM_TYPES: 'mock_room_types',
  FLOORS: 'mock_floors',
  CUSTOMERS: 'mock_customers',
  EMPLOYEES: 'mock_employees',
  ORDERS: 'mock_orders',
  USERS: 'mock_users',
  ROLES: 'mock_roles',
  REVENUE: 'mock_revenue',
  EXPENSES: 'mock_expenses'
}

// 初始化数据
const initialRooms: Room[] = [
  { id: 1, hotelId: 1, floorId: 2, roomTypeId: 1, roomNumber: '201', status: 'OCCUPIED', description: '标准大床房', floor: { id: 2, hotelId: 1, floorNumber: 2, name: '二楼', description: '标准客房区', status: 1, createdAt: '2025-01-01', updatedAt: '2025-01-01' }, roomType: { id: 1, hotelId: 1, name: '标准大床房', description: '舒适大床，免费WiFi', basePrice: 399, capacity: 2, bedType: '大床', area: 25, amenities: ['免费WiFi', '空调', '电视', '24小时热水', '独立卫浴'], images: [], status: 1, createdAt: '2025-01-01', updatedAt: '2025-01-01' }, createdAt: '2025-01-01', updatedAt: '2025-01-30' },
  { id: 2, hotelId: 1, floorId: 2, roomTypeId: 1, roomNumber: '202', status: 'VACANT', description: '标准大床房', floor: { id: 2, hotelId: 1, floorNumber: 2, name: '二楼', description: '标准客房区', status: 1, createdAt: '2025-01-01', updatedAt: '2025-01-01' }, roomType: { id: 1, hotelId: 1, name: '标准大床房', description: '舒适大床，免费WiFi', basePrice: 399, capacity: 2, bedType: '大床', area: 25, amenities: ['免费WiFi', '空调', '电视', '24小时热水', '独立卫浴'], images: [], status: 1, createdAt: '2025-01-01', updatedAt: '2025-01-01' }, createdAt: '2025-01-01', updatedAt: '2025-01-01' },
  { id: 3, hotelId: 1, floorId: 2, roomTypeId: 1, roomNumber: '203', status: 'VACANT', description: '标准大床房', floor: { id: 2, hotelId: 1, floorNumber: 2, name: '二楼', description: '标准客房区', status: 1, createdAt: '2025-01-01', updatedAt: '2025-01-01' }, roomType: { id: 1, hotelId: 1, name: '标准大床房', description: '舒适大床，免费WiFi', basePrice: 399, capacity: 2, bedType: '大床', area: 25, amenities: ['免费WiFi', '空调', '电视', '24小时热水', '独立卫浴'], images: [], status: 1, createdAt: '2025-01-01', updatedAt: '2025-01-01' }, createdAt: '2025-01-01', updatedAt: '2025-01-01' },
  { id: 4, hotelId: 1, floorId: 2, roomTypeId: 2, roomNumber: '205', status: 'VACANT', description: '标准双床房', floor: { id: 2, hotelId: 1, floorNumber: 2, name: '二楼', description: '标准客房区', status: 1, createdAt: '2025-01-01', updatedAt: '2025-01-01' }, roomType: { id: 2, hotelId: 1, name: '标准双床房', description: '两张单人床，适合朋友出行', basePrice: 429, capacity: 2, bedType: '双床', area: 28, amenities: ['免费WiFi', '空调', '电视', '24小时热水', '独立卫浴'], images: [], status: 1, createdAt: '2025-01-01', updatedAt: '2025-01-01' }, createdAt: '2025-01-01', updatedAt: '2025-01-01' },
  { id: 5, hotelId: 1, floorId: 2, roomTypeId: 2, roomNumber: '206', status: 'DIRTY', description: '标准双床房', floor: { id: 2, hotelId: 1, floorNumber: 2, name: '二楼', description: '标准客房区', status: 1, createdAt: '2025-01-01', updatedAt: '2025-01-01' }, roomType: { id: 2, hotelId: 1, name: '标准双床房', description: '两张单人床，适合朋友出行', basePrice: 429, capacity: 2, bedType: '双床', area: 28, amenities: ['免费WiFi', '空调', '电视', '24小时热水', '独立卫浴'], images: [], status: 1, createdAt: '2025-01-01', updatedAt: '2025-01-01' }, createdAt: '2025-01-01', updatedAt: '2025-01-30' },
  { id: 6, hotelId: 1, floorId: 2, roomTypeId: 2, roomNumber: '207', status: 'VACANT', description: '标准双床房', floor: { id: 2, hotelId: 1, floorNumber: 2, name: '二楼', description: '标准客房区', status: 1, createdAt: '2025-01-01', updatedAt: '2025-01-01' }, roomType: { id: 2, hotelId: 1, name: '标准双床房', description: '两张单人床，适合朋友出行', basePrice: 429, capacity: 2, bedType: '双床', area: 28, amenities: ['免费WiFi', '空调', '电视', '24小时热水', '独立卫浴'], images: [], status: 1, createdAt: '2025-01-01', updatedAt: '2025-01-01' }, createdAt: '2025-01-01', updatedAt: '2025-01-01' },
  { id: 7, hotelId: 1, floorId: 3, roomTypeId: 3, roomNumber: '301', status: 'VACANT', description: '商务大床房', floor: { id: 3, hotelId: 1, floorNumber: 3, name: '三楼', description: '商务客房区', status: 1, createdAt: '2025-01-01', updatedAt: '2025-01-01' }, roomType: { id: 3, hotelId: 1, name: '商务大床房', description: '宽敞舒适，办公区域', basePrice: 599, capacity: 2, bedType: '大床', area: 35, amenities: ['免费WiFi', '空调', '电视', '24小时热水', '独立卫浴', '办公桌', '迷你吧'], images: [], status: 1, createdAt: '2025-01-01', updatedAt: '2025-01-01' }, createdAt: '2025-01-01', updatedAt: '2025-01-01' },
  { id: 8, hotelId: 1, floorId: 3, roomTypeId: 3, roomNumber: '302', status: 'OCCUPIED', description: '商务大床房', floor: { id: 3, hotelId: 1, floorNumber: 3, name: '三楼', description: '商务客房区', status: 1, createdAt: '2025-01-01', updatedAt: '2025-01-01' }, roomType: { id: 3, hotelId: 1, name: '商务大床房', description: '宽敞舒适，办公区域', basePrice: 599, capacity: 2, bedType: '大床', area: 35, amenities: ['免费WiFi', '空调', '电视', '24小时热水', '独立卫浴', '办公桌', '迷你吧'], images: [], status: 1, createdAt: '2025-01-01', updatedAt: '2025-01-01' }, createdAt: '2025-01-01', updatedAt: '2025-01-30' },
  { id: 9, hotelId: 1, floorId: 3, roomTypeId: 3, roomNumber: '303', status: 'VACANT', description: '商务大床房', floor: { id: 3, hotelId: 1, floorNumber: 3, name: '三楼', description: '商务客房区', status: 1, createdAt: '2025-01-01', updatedAt: '2025-01-01' }, roomType: { id: 3, hotelId: 1, name: '商务大床房', description: '宽敞舒适，办公区域', basePrice: 599, capacity: 2, bedType: '大床', area: 35, amenities: ['免费WiFi', '空调', '电视', '24小时热水', '独立卫浴', '办公桌', '迷你吧'], images: [], status: 1, createdAt: '2025-01-01', updatedAt: '2025-01-01' }, createdAt: '2025-01-01', updatedAt: '2025-01-01' },
  { id: 10, hotelId: 1, floorId: 3, roomTypeId: 3, roomNumber: '305', status: 'MAINTENANCE', description: '商务大床房', floor: { id: 3, hotelId: 1, floorNumber: 3, name: '三楼', description: '商务客房区', status: 1, createdAt: '2025-01-01', updatedAt: '2025-01-01' }, roomType: { id: 3, hotelId: 1, name: '商务大床房', description: '宽敞舒适，办公区域', basePrice: 599, capacity: 2, bedType: '大床', area: 35, amenities: ['免费WiFi', '空调', '电视', '24小时热水', '独立卫浴', '办公桌', '迷你吧'], images: [], status: 1, createdAt: '2025-01-01', updatedAt: '2025-01-01' }, createdAt: '2025-01-01', updatedAt: '2025-01-29' },
  { id: 11, hotelId: 1, floorId: 4, roomTypeId: 4, roomNumber: '401', status: 'OCCUPIED', description: '豪华套房', floor: { id: 4, hotelId: 1, floorNumber: 4, name: '四楼', description: '豪华套房区', status: 1, createdAt: '2025-01-01', updatedAt: '2025-01-01' }, roomType: { id: 4, hotelId: 1, name: '豪华套房', description: '一室一厅，尊贵体验', basePrice: 1299, capacity: 2, bedType: '大床', area: 60, amenities: ['免费WiFi', '空调', '电视', '24小时热水', '独立卫浴', '客厅', '迷你吧', '浴缸', '景观阳台'], images: [], status: 1, createdAt: '2025-01-01', updatedAt: '2025-01-01' }, createdAt: '2025-01-01', updatedAt: '2025-01-30' },
  { id: 12, hotelId: 1, floorId: 4, roomTypeId: 4, roomNumber: '402', status: 'VACANT', description: '豪华套房', floor: { id: 4, hotelId: 1, floorNumber: 4, name: '四楼', description: '豪华套房区', status: 1, createdAt: '2025-01-01', updatedAt: '2025-01-01' }, roomType: { id: 4, hotelId: 1, name: '豪华套房', description: '一室一厅，尊贵体验', basePrice: 1299, capacity: 2, bedType: '大床', area: 60, amenities: ['免费WiFi', '空调', '电视', '24小时热水', '独立卫浴', '客厅', '迷你吧', '浴缸', '景观阳台'], images: [], status: 1, createdAt: '2025-01-01', updatedAt: '2025-01-01' }, createdAt: '2025-01-01', updatedAt: '2025-01-01' }
]

const initialRoomTypes: RoomType[] = [
  { id: 1, hotelId: 1, name: '标准大床房', description: '舒适大床，免费WiFi', basePrice: 399, capacity: 2, bedType: '大床', area: 25, amenities: ['免费WiFi', '空调', '电视', '24小时热水', '独立卫浴'], images: [], status: 1, createdAt: '2025-01-01', updatedAt: '2025-01-01' },
  { id: 2, hotelId: 1, name: '标准双床房', description: '两张单人床，适合朋友出行', basePrice: 429, capacity: 2, bedType: '双床', area: 28, amenities: ['免费WiFi', '空调', '电视', '24小时热水', '独立卫浴'], images: [], status: 1, createdAt: '2025-01-01', updatedAt: '2025-01-01' },
  { id: 3, hotelId: 1, name: '商务大床房', description: '宽敞舒适，办公区域', basePrice: 599, capacity: 2, bedType: '大床', area: 35, amenities: ['免费WiFi', '空调', '电视', '24小时热水', '独立卫浴', '办公桌', '迷你吧'], images: [], status: 1, createdAt: '2025-01-01', updatedAt: '2025-01-01' },
  { id: 4, hotelId: 1, name: '豪华套房', description: '一室一厅，尊贵体验', basePrice: 1299, capacity: 2, bedType: '大床', area: 60, amenities: ['免费WiFi', '空调', '电视', '24小时热水', '独立卫浴', '客厅', '迷你吧', '浴缸', '景观阳台'], images: [], status: 1, createdAt: '2025-01-01', updatedAt: '2025-01-01' }
]

const initialFloors: Floor[] = [
  { id: 1, hotelId: 1, floorNumber: 1, name: '一楼', description: '大堂、餐厅、会议室', status: 1, createdAt: '2025-01-01', updatedAt: '2025-01-01' },
  { id: 2, hotelId: 1, floorNumber: 2, name: '二楼', description: '标准客房区', status: 1, createdAt: '2025-01-01', updatedAt: '2025-01-01' },
  { id: 3, hotelId: 1, floorNumber: 3, name: '三楼', description: '商务客房区', status: 1, createdAt: '2025-01-01', updatedAt: '2025-01-01' },
  { id: 4, hotelId: 1, floorNumber: 4, name: '四楼', description: '豪华套房区', status: 1, createdAt: '2025-01-01', updatedAt: '2025-01-01' }
]

const initialCustomers: Customer[] = [
  { id: 1, hotelId: 1, customerNumber: 'CUS202501010001', firstName: '张', lastName: '三', fullName: '张三', phone: '13800138000', email: 'zhangsan@example.com', idCard: '110101199001011234', passport: '', address: '北京市朝阳区', gender: 'MALE', birthDate: '1990-01-01', nationality: '中国', customerType: 'REGULAR', memberLevel: '普通会员', totalSpent: 5000, totalNights: 10, lastVisitedDate: '2025-01-30', remark: '', status: 1, createdAt: '2025-01-01', updatedAt: '2025-01-30' },
  { id: 2, hotelId: 1, customerNumber: 'CUS202501010002', firstName: '李', lastName: '四', fullName: '李四', phone: '13800138001', email: 'lisi@example.com', idCard: '110101199002021234', passport: '', address: '北京市海淀区', gender: 'FEMALE', birthDate: '1990-02-02', nationality: '中国', customerType: 'VIP', memberLevel: '金卡会员', totalSpent: 25000, totalNights: 50, lastVisitedDate: '2025-01-30', remark: 'VIP客户', status: 1, createdAt: '2025-01-01', updatedAt: '2025-01-30' },
  { id: 3, hotelId: 1, customerNumber: 'CUS202501010003', firstName: '王', lastName: '五', fullName: '王五', phone: '13800138002', email: 'wangwu@example.com', idCard: '110101199003031234', passport: '', address: '北京市东城区', gender: 'MALE', birthDate: '1990-03-03', nationality: '中国', customerType: 'CORPORATE', memberLevel: '企业客户', totalSpent: 100000, totalNights: 200, lastVisitedDate: '2025-01-28', remark: '企业客户', status: 1, createdAt: '2025-01-01', updatedAt: '2025-01-28' }
]

const initialEmployees: Employee[] = [
  { id: 1, hotelId: 1, employeeCode: 'EMP202501010001', firstName: '李', lastName: '经理', fullName: '李经理', phone: '13900139000', email: 'manager@example.com', department: '管理层', position: '酒店经理', hireDate: '2020-01-01', employmentStatus: 'ACTIVE', salary: 15000, emergencyContactName: '李太太', emergencyContactPhone: '13900139001', address: '北京市朝阳区', avatarUrl: '', idCard: '110101198001011234', remark: '', createdAt: '2025-01-01', updatedAt: '2025-01-01' },
  { id: 2, hotelId: 1, employeeCode: 'EMP202501010002', firstName: '王', lastName: '前台', fullName: '王前台', phone: '13900139001', email: 'wang@example.com', department: '前厅部', position: '前台主管', hireDate: '2021-03-15', employmentStatus: 'ACTIVE', salary: 6000, emergencyContactName: '王先生', emergencyContactPhone: '13900139002', address: '北京市海淀区', avatarUrl: '', idCard: '110101199001011235', remark: '', createdAt: '2025-01-01', updatedAt: '2025-01-01' },
  { id: 3, hotelId: 1, employeeCode: 'EMP202501010003', firstName: '赵', lastName: '财务', fullName: '赵财务', phone: '13900139002', email: 'zhao@example.com', department: '财务部', position: '财务主管', hireDate: '2020-06-01', employmentStatus: 'ACTIVE', salary: 8000, emergencyContactName: '赵太太', emergencyContactPhone: '13900139003', address: '北京市东城区', avatarUrl: '', idCard: '110101198501011236', remark: '', createdAt: '2025-01-01', updatedAt: '2025-01-01' }
]

const initialOrders: Order[] = [
  { id: 1, hotelId: 1, customerId: 1, orderNumber: 'ORD202501010001', orderType: 'ROOM', checkInDate: '2025-01-30', checkOutDate: '2025-02-01', expectedArrivalTime: '14:00:00', expectedDepartureTime: '12:00:00', actualCheckInTime: '2025-01-30T14:30:00', actualCheckOutTime: '', adultsCount: 2, childrenCount: 0, specialRequests: '', orderStatus: 'CHECKED_IN', totalAmount: 798, paidAmount: 798, depositAmount: 200, refundAmount: 0, currency: 'CNY', source: 'DIRECT', remark: '', createdBy: 1, createdAt: '2025-01-28', updatedAt: '2025-01-30', customer: initialCustomers[0], rooms: [{ id: 1, orderId: 1, roomId: 1, roomPrice: 399, assignedAt: '2025-01-28', room: initialRooms[0] }] },
  { id: 2, hotelId: 1, customerId: 2, orderNumber: 'ORD202501010002', orderType: 'ROOM', checkInDate: '2025-01-30', checkOutDate: '2025-02-02', expectedArrivalTime: '15:00:00', expectedDepartureTime: '12:00:00', actualCheckInTime: '2025-01-30T15:30:00', actualCheckOutTime: '', adultsCount: 2, childrenCount: 1, specialRequests: '需要婴儿床', orderStatus: 'CHECKED_IN', totalAmount: 1797, paidAmount: 1797, depositAmount: 500, refundAmount: 0, currency: 'CNY', source: 'OTA', remark: 'VIP客户', createdBy: 1, createdAt: '2025-01-25', updatedAt: '2025-01-30', customer: initialCustomers[1], rooms: [{ id: 2, orderId: 2, roomId: 8, roomPrice: 599, assignedAt: '2025-01-25', room: initialRooms[7] }] },
  { id: 3, hotelId: 1, customerId: 3, orderNumber: 'ORD202501010003', orderType: 'ROOM', checkInDate: '2025-02-05', checkOutDate: '2025-02-07', expectedArrivalTime: '14:00:00', expectedDepartureTime: '12:00:00', actualCheckInTime: '', actualCheckOutTime: '', adultsCount: 2, childrenCount: 0, specialRequests: '', orderStatus: 'CONFIRMED', totalAmount: 2598, paidAmount: 1299, depositAmount: 0, refundAmount: 0, currency: 'CNY', source: 'DIRECT', remark: '企业客户', createdBy: 1, createdAt: '2025-01-29', updatedAt: '2025-01-29', customer: initialCustomers[2], rooms: [{ id: 3, orderId: 3, roomId: 12, roomPrice: 1299, assignedAt: '2025-01-29', room: initialRooms[11] }] }
]

const initialUsers: SysUser[] = [
  { id: 1, hotelId: null, username: 'admin', fullName: '系统管理员', phone: '13800138000', email: 'admin@example.com', avatarUrl: '', employeeId: 0, lastLoginTime: '2025-01-30 10:30:00', lastLoginIp: '192.168.1.1', status: 1, createdAt: '2025-01-01', updatedAt: '2025-01-30' },
  { id: 2, hotelId: 1, username: 'hotel_admin', fullName: '酒店管理员', phone: '13800138001', email: 'hotel_admin@example.com', avatarUrl: '', employeeId: 1, lastLoginTime: '2025-01-30 09:15:00', lastLoginIp: '192.168.1.2', status: 1, createdAt: '2025-01-01', updatedAt: '2025-01-30' },
  { id: 3, hotelId: 1, username: 'front_desk', fullName: '前台小李', phone: '13800138002', email: 'front@example.com', avatarUrl: '', employeeId: 2, lastLoginTime: '2025-01-29 18:00:00', lastLoginIp: '192.168.1.3', status: 1, createdAt: '2025-01-01', updatedAt: '2025-01-29' }
]

const initialRoles: SysRole[] = [
  { id: 1, hotelId: null, roleCode: 'SUPER_ADMIN', roleName: '超级管理员', description: '系统超级管理员，拥有所有权限', status: 1, createdAt: '2025-01-01', updatedAt: '2025-01-01' },
  { id: 2, hotelId: 1, roleCode: 'HOTEL_ADMIN', roleName: '酒店管理员', description: '酒店管理员，管理酒店所有业务', status: 1, createdAt: '2025-01-01', updatedAt: '2025-01-01' },
  { id: 3, hotelId: 1, roleCode: 'FRONT_DESK', roleName: '前台人员', description: '前台接待人员', status: 1, createdAt: '2025-01-01', updatedAt: '2025-01-01' },
  { id: 4, hotelId: 1, roleCode: 'FINANCE', roleName: '财务人员', description: '财务管理相关人员', status: 1, createdAt: '2025-01-01', updatedAt: '2025-01-01' }
]

// 通用存储操作类
class MockStorage<T extends { id: number }> {
  private key: string
  private initialData: T[]

  constructor(key: string, initialData: T[]) {
    this.key = key
    this.initialData = initialData
    this.init()
  }

  // 初始化数据
  private init() {
    if (!localStorage.getItem(this.key)) {
      localStorage.setItem(this.key, JSON.stringify(this.initialData))
    }
  }

  // 获取所有数据
  getAll(): T[] {
    const data = localStorage.getItem(this.key)
    return data ? JSON.parse(data) : []
  }

  // 根据ID获取
  getById(id: number): T | undefined {
    return this.getAll().find(item => item.id === id)
  }

  // 分页查询
  getPage(page: number, pageSize: number, filter?: (item: T) => boolean): { list: T[], total: number } {
    let list = this.getAll()
    if (filter) {
      list = list.filter(filter)
    }
    const total = list.length
    const start = (page - 1) * pageSize
    const end = start + pageSize
    return { list: list.slice(start, end), total }
  }

  // 创建
  create(data: Omit<T, 'id' | 'createdAt' | 'updatedAt'>): T {
    const list = this.getAll()
    const newItem = {
      ...data,
      id: Date.now(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    } as T
    list.push(newItem)
    localStorage.setItem(this.key, JSON.stringify(list))
    return newItem
  }

  // 更新
  update(id: number, data: Partial<T>): T | null {
    const list = this.getAll()
    const index = list.findIndex(item => item.id === id)
    if (index === -1) return null
    
    list[index] = {
      ...list[index],
      ...data,
      id,
      updatedAt: new Date().toISOString()
    }
    localStorage.setItem(this.key, JSON.stringify(list))
    return list[index]
  }

  // 删除
  delete(id: number): boolean {
    const list = this.getAll()
    const index = list.findIndex(item => item.id === id)
    if (index === -1) return false
    
    list.splice(index, 1)
    localStorage.setItem(this.key, JSON.stringify(list))
    return true
  }

  // 重置为初始数据
  reset() {
    localStorage.setItem(this.key, JSON.stringify(this.initialData))
  }

  // 清空
  clear() {
    localStorage.removeItem(this.key)
  }
}

// 导出各个存储实例
export const mockRoomStorage = new MockStorage<Room>(STORAGE_KEYS.ROOMS, initialRooms)
export const mockRoomTypeStorage = new MockStorage<RoomType>(STORAGE_KEYS.ROOM_TYPES, initialRoomTypes)
export const mockFloorStorage = new MockStorage<Floor>(STORAGE_KEYS.FLOORS, initialFloors)
export const mockCustomerStorage = new MockStorage<Customer>(STORAGE_KEYS.CUSTOMERS, initialCustomers)
export const mockEmployeeStorage = new MockStorage<Employee>(STORAGE_KEYS.EMPLOYEES, initialEmployees)
export const mockOrderStorage = new MockStorage<Order>(STORAGE_KEYS.ORDERS, initialOrders)
export const mockUserStorage = new MockStorage<SysUser>(STORAGE_KEYS.USERS, initialUsers)
export const mockRoleStorage = new MockStorage<SysRole>(STORAGE_KEYS.ROLES, initialRoles)

// 重置所有数据
export const resetAllMockData = () => {
  mockRoomStorage.reset()
  mockRoomTypeStorage.reset()
  mockFloorStorage.reset()
  mockCustomerStorage.reset()
  mockEmployeeStorage.reset()
  mockOrderStorage.reset()
  mockUserStorage.reset()
  mockRoleStorage.reset()
}

// 清除所有数据
export const clearAllMockData = () => {
  mockRoomStorage.clear()
  mockRoomTypeStorage.clear()
  mockFloorStorage.clear()
  mockCustomerStorage.clear()
  mockEmployeeStorage.clear()
  mockOrderStorage.clear()
  mockUserStorage.clear()
  mockRoleStorage.clear()
}
