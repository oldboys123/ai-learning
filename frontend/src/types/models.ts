import type { RoomStatus, OrderStatus, OrderType, CustomerType, PaymentMethod, RevenueType, ExpenseType } from './index'

// 酒店信息
export interface Hotel {
  id: number
  name: string
  address: string
  phone: string
  email: string
  description: string
  logoUrl: string
  status: number
  createdAt: string
  updatedAt: string
}

// 楼层信息
export interface Floor {
  id: number
  hotelId: number
  floorNumber: number
  name: string
  description: string
  status: number
  createdAt: string
  updatedAt: string
}

// 房型信息
export interface RoomType {
  id: number
  hotelId: number
  name: string
  description: string
  basePrice: number
  capacity: number
  bedType: string
  area: number
  amenities: string[]
  images: string[]
  status: number
  createdAt: string
  updatedAt: string
}

// 房间信息
export interface Room {
  id: number
  hotelId: number
  floorId: number
  roomTypeId: number
  roomNumber: string
  status: RoomStatus
  floorPlan: string
  description: string
  features: string[]
  images: string[]
  floor: Floor
  roomType: RoomType
  createdAt: string
  updatedAt: string
}

// 客户信息
export interface Customer {
  id: number
  hotelId: number
  customerNumber: string
  firstName: string
  lastName: string
  fullName: string
  phone: string
  email: string
  idCard: string
  passport: string
  address: string
  gender: 'MALE' | 'FEMALE' | 'OTHER'
  birthDate: string
  nationality: string
  customerType: CustomerType
  memberLevel: string
  totalSpent: number
  totalNights: number
  lastVisitedDate: string
  remark: string
  status: number
  createdAt: string
  updatedAt: string
}

// 订单房间关联
export interface OrderRoom {
  id: number
  orderId: number
  roomId: number
  roomPrice: number
  assignedAt: string
  room: Room
}

// 订单信息
export interface Order {
  id: number
  hotelId: number
  customerId: number
  orderNumber: string
  orderType: OrderType
  checkInDate: string
  checkOutDate: string
  expectedArrivalTime: string
  expectedDepartureTime: string
  actualCheckInTime: string
  actualCheckOutTime: string
  adultsCount: number
  childrenCount: number
  specialRequests: string
  orderStatus: OrderStatus
  totalAmount: number
  paidAmount: number
  depositAmount: number
  refundAmount: number
  currency: string
  source: string
  remark: string
  createdBy: number
  createdAt: string
  updatedAt: string
  customer: Customer
  rooms: OrderRoom[]
}

// 员工信息
export interface Employee {
  id: number
  hotelId: number
  employeeCode: string
  firstName: string
  lastName: string
  fullName: string
  phone: string
  email: string
  department: string
  position: string
  hireDate: string
  employmentStatus: 'ACTIVE' | 'INACTIVE' | 'TERMINATED'
  salary: number
  emergencyContactName: string
  emergencyContactPhone: string
  address: string
  avatarUrl: string
  idCard: string
  remark: string
  createdAt: string
  updatedAt: string
}

// 员工排班
export interface EmployeeSchedule {
  id: number
  employeeId: number
  scheduleDate: string
  shiftStart: string
  shiftEnd: string
  shiftType: 'MORNING' | 'AFTERNOON' | 'NIGHT' | 'ON_CALL'
  status: 'SCHEDULED' | 'WORKED' | 'ABSENT' | 'LEAVE'
  notes: string
  createdAt: string
  updatedAt: string
}

// 收入记录
export interface RevenueRecord {
  id: number
  hotelId: number
  orderId: number
  customerId: number
  roomId: number
  revenueType: RevenueType
  description: string
  amount: number
  currency: string
  transactionDate: string
  paymentMethod: PaymentMethod
  paymentReference: string
  status: 'PENDING' | 'COMPLETED' | 'CANCELLED'
  notes: string
  createdBy: number
  createdAt: string
  updatedAt: string
}

// 支出记录
export interface ExpenseRecord {
  id: number
  hotelId: number
  employeeId: number
  expenseType: ExpenseType
  description: string
  amount: number
  currency: string
  expenseDate: string
  paymentMethod: PaymentMethod
  paymentReference: string
  status: 'PENDING' | 'APPROVED' | 'PAID' | 'REJECTED'
  approverId: number
  approvedAt: string
  notes: string
  createdBy: number
  createdAt: string
  updatedAt: string
}

// 财务报表
export interface FinancialReport {
  id: number
  hotelId: number
  reportType: string
  startDate: string
  endDate: string
  title: string
  description: string
  reportData: string
  summary: string
  totalRevenue: number
  totalExpenses: number
  netProfit: number
  status: string
  fileName: string
  filePath: string
  generatedBy: number
  generatedAt: string
  createdAt: string
  updatedAt: string
}

// 系统用户
export interface SysUser {
  id: number
  hotelId: number
  username: string
  fullName: string
  phone: string
  email: string
  avatarUrl: string
  employeeId: number
  lastLoginTime: string
  lastLoginIp: string
  status: number
  createdAt: string
  updatedAt: string
}

// 系统角色
export interface SysRole {
  id: number
  hotelId: number
  roleCode: string
  roleName: string
  description: string
  status: number
  createdAt: string
  updatedAt: string
}

// 系统权限
export interface SysPermission {
  id: number
  permissionCode: string
  permissionName: string
  resourceType: string
  parentId: number
  path: string
  component: string
  icon: string
  sortOrder: number
  status: number
  children?: SysPermission[]
  createdAt: string
  updatedAt: string
}

// 房态概览
export interface RoomStatusOverview {
  vacant: number
  occupied: number
  dirty: number
  maintenance: number
  total: number
}

// 客户统计
export interface CustomerStatistics {
  totalOrders: number
  totalNights: number
  totalSpent: number
  averageSpent: number
  lastVisitDate: string
}