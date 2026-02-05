// 通用类型定义

// 统一响应格式
export interface ApiResponse<T = any> {
  success: boolean
  code: number
  message: string
  data: T
  timestamp: string
}

// 分页响应格式
export interface PageResponse<T = any> {
  list: T[]
  total: number
  page: number
  pageSize: number
}

// 分页请求参数
export interface PageParams {
  page?: number
  pageSize?: number
}

// 房间状态
export enum RoomStatus {
  VACANT = 'VACANT',
  OCCUPIED = 'OCCUPIED',
  DIRTY = 'DIRTY',
  MAINTENANCE = 'MAINTENANCE'
}

// 订单状态
export enum OrderStatus {
  PENDING = 'PENDING',
  CONFIRMED = 'CONFIRMED',
  CHECKED_IN = 'CHECKED_IN',
  CHECKED_OUT = 'CHECKED_OUT',
  CANCELLED = 'CANCELLED'
}

// 订单类型
export enum OrderType {
  ROOM = 'ROOM',
  SERVICE = 'SERVICE',
  BOTH = 'BOTH'
}

// 支付方式
export enum PaymentMethod {
  CASH = 'CASH',
  BANK_TRANSFER = 'BANK_TRANSFER',
  CREDIT_CARD = 'CREDIT_CARD',
  WECHAT_PAY = 'WECHAT_PAY',
  ALIPAY = 'ALIPAY',
  OTHER = 'OTHER'
}

// 客户类型
export enum CustomerType {
  REGULAR = 'REGULAR',
  VIP = 'VIP',
  CORPORATE = 'CORPORATE'
}

// 收入类型
export enum RevenueType {
  ROOM_REVENUE = 'ROOM_REVENUE',
  FOOD_REVENUE = 'FOOD_REVENUE',
  SERVICE_REVENUE = 'SERVICE_REVENUE',
  OTHER_REVENUE = 'OTHER_REVENUE'
}

// 支出类型
export enum ExpenseType {
  SALARY = 'SALARY',
  RENT = 'RENT',
  MAINTENANCE = 'MAINTENANCE',
  UTILITY = 'UTILITY',
  SUPPLY = 'SUPPLY',
  OTHER = 'OTHER'
}

// 状态映射
export const RoomStatusMap: Record<RoomStatus, { label: string; color: string }> = {
  [RoomStatus.VACANT]: { label: '空闲', color: '#52c41a' },
  [RoomStatus.OCCUPIED]: { label: '入住中', color: '#1890ff' },
  [RoomStatus.DIRTY]: { label: '待清洁', color: '#faad14' },
  [RoomStatus.MAINTENANCE]: { label: '维修中', color: '#f5222d' }
}

export const OrderStatusMap: Record<OrderStatus, { label: string; color: string }> = {
  [OrderStatus.PENDING]: { label: '待确认', color: '#8c8c8c' },
  [OrderStatus.CONFIRMED]: { label: '已确认', color: '#1890ff' },
  [OrderStatus.CHECKED_IN]: { label: '已入住', color: '#52c41a' },
  [OrderStatus.CHECKED_OUT]: { label: '已退房', color: '#8c8c8c' },
  [OrderStatus.CANCELLED]: { label: '已取消', color: '#f5222d' }
}

export const CustomerTypeMap: Record<CustomerType, string> = {
  [CustomerType.REGULAR]: '普通客户',
  [CustomerType.VIP]: 'VIP客户',
  [CustomerType.CORPORATE]: '企业客户'
}

export const PaymentMethodMap: Record<PaymentMethod, string> = {
  [PaymentMethod.CASH]: '现金',
  [PaymentMethod.BANK_TRANSFER]: '银行转账',
  [PaymentMethod.CREDIT_CARD]: '信用卡',
  [PaymentMethod.WECHAT_PAY]: '微信支付',
  [PaymentMethod.ALIPAY]: '支付宝',
  [PaymentMethod.OTHER]: '其他'
}

// 收入类型映射
export const RevenueTypeMap: Record<RevenueType, string> = {
  [RevenueType.ROOM_REVENUE]: '客房收入',
  [RevenueType.FOOD_REVENUE]: '餐饮收入',
  [RevenueType.SERVICE_REVENUE]: '服务收入',
  [RevenueType.OTHER_REVENUE]: '其他收入'
}

// 支出类型映射
export const ExpenseTypeMap: Record<ExpenseType, string> = {
  [ExpenseType.SALARY]: '工资',
  [ExpenseType.RENT]: '租金',
  [ExpenseType.MAINTENANCE]: '维修费',
  [ExpenseType.UTILITY]: '水电费',
  [ExpenseType.SUPPLY]: '物资采购',
  [ExpenseType.OTHER]: '其他支出'
}