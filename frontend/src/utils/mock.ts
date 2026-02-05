// Mock数据服务 - 用于前端独立开发测试

import type { SysUser } from '@/types/models'

// 模拟登录响应
export const mockLogin = (username: string, password: string) => {
  const users: Record<string, any> = {
    'admin': {
      token: 'mock_token_admin_' + Date.now(),
      refreshToken: 'mock_refresh_admin_' + Date.now(),
      expiresIn: 86400,
      user: {
        id: 1,
        hotelId: null,
        username: 'admin',
        fullName: '系统管理员',
        phone: '13800138000',
        email: 'admin@example.com',
        avatarUrl: '',
        permissions: ['*'],
        roles: ['SUPER_ADMIN']
      }
    },
    'hotel_admin': {
      token: 'mock_token_hotel_' + Date.now(),
      refreshToken: 'mock_refresh_hotel_' + Date.now(),
      expiresIn: 86400,
      user: {
        id: 2,
        hotelId: 1,
        username: 'hotel_admin',
        fullName: '酒店管理员',
        phone: '13800138001',
        email: 'hotel_admin@example.com',
        avatarUrl: '',
        permissions: ['*'],
        roles: ['HOTEL_ADMIN']
      }
    },
    'front_desk': {
      token: 'mock_token_front_' + Date.now(),
      refreshToken: 'mock_refresh_front_' + Date.now(),
      expiresIn: 86400,
      user: {
        id: 3,
        hotelId: 1,
        username: 'front_desk',
        fullName: '前台小李',
        phone: '13800138002',
        email: 'front@example.com',
        avatarUrl: '',
        permissions: ['dashboard', 'room:*', 'order:*', 'customer:*'],
        roles: ['FRONT_DESK']
      }
    }
  }

  const user = users[username]
  if (user && password === '123456') {
    return {
      success: true,
      code: 200,
      message: '登录成功',
      data: user,
      timestamp: new Date().toISOString()
    }
  }

  return {
    success: false,
    code: 401,
    message: '用户名或密码错误',
    data: null,
    timestamp: new Date().toISOString()
  }
}

// 模拟获取用户信息
export const mockGetUserInfo = (token: string) => {
  // 根据token判断用户类型
  const isAdmin = token.includes('admin')
  const isHotelAdmin = token.includes('hotel')
  const isFrontDesk = token.includes('front')
  
  let mockUser: any
  
  if (isFrontDesk) {
    // 前台用户
    mockUser = {
      id: 3,
      hotelId: 1,
      username: 'front_desk',
      fullName: '前台小李',
      phone: '13800138002',
      email: 'front@example.com',
      avatarUrl: '',
      employeeId: 3,
      lastLoginTime: new Date().toISOString(),
      lastLoginIp: '127.0.0.1',
      status: 1,
      createdAt: '2025-01-01',
      updatedAt: '2025-01-30',
      permissions: ['dashboard', 'room:*', 'order:*', 'customer:*'],
      roles: ['FRONT_DESK']
    }
  } else if (isHotelAdmin) {
    // 酒店管理员
    mockUser = {
      id: 2,
      hotelId: 1,
      username: 'hotel_admin',
      fullName: '酒店管理员',
      phone: '13800138001',
      email: 'hotel_admin@example.com',
      avatarUrl: '',
      employeeId: 2,
      lastLoginTime: new Date().toISOString(),
      lastLoginIp: '127.0.0.1',
      status: 1,
      createdAt: '2025-01-01',
      updatedAt: '2025-01-30',
      permissions: ['*'],
      roles: ['HOTEL_ADMIN']
    }
  } else {
    // 默认系统管理员
    mockUser = {
      id: 1,
      hotelId: null,
      username: 'admin',
      fullName: '系统管理员',
      phone: '13800138000',
      email: 'admin@example.com',
      avatarUrl: '',
      employeeId: 1,
      lastLoginTime: new Date().toISOString(),
      lastLoginIp: '127.0.0.1',
      status: 1,
      createdAt: '2025-01-01',
      updatedAt: '2025-01-30',
      permissions: ['*'],
      roles: ['SUPER_ADMIN']
    }
  }
  
  return {
    success: true,
    code: 200,
    message: 'success',
    data: mockUser,
    timestamp: new Date().toISOString()
  }
}

// 检查是否使用Mock - 基于环境变量控制
export const isMockEnabled = () => {
  return import.meta.env.VITE_USE_MOCK === 'true'
}