import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import Cookies from 'js-cookie'
import { request } from '@/utils/request'
import { mockLogin, mockGetUserInfo } from '@/utils/mock'
import type { SysUser } from '@/types/models'

interface LoginForm {
  username: string
  password: string
}

interface LoginResponse {
  token: string
  refreshToken: string
  expiresIn: number
  user: SysUser
}

// 是否使用Mock数据 - 基于环境变量控制
const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true'

export const useAuthStore = defineStore('auth', () => {
  // 状态
  const token = ref<string>('')
  const refreshToken = ref<string>('')
  const user = ref<SysUser | null>(null)
  const permissions = ref<string[]>([])
  const roles = ref<string[]>([])

  // 计算属性
  const isLoggedIn = computed(() => !!token.value)
  const hasPermission = computed(() => (permission: string) => {
    return permissions.value.includes(permission) || permissions.value.includes('*')
  })
  const hasRole = computed(() => (role: string) => {
    return roles.value.includes(role)
  })

  // 初始化认证状态
  const initAuth = () => {
    const tokenFromCookie = Cookies.get('token')
    const refreshTokenFromCookie = Cookies.get('refreshToken')
    const userFromStorage = localStorage.getItem('user')
    const permissionsFromStorage = localStorage.getItem('permissions')
    const rolesFromStorage = localStorage.getItem('roles')

    if (tokenFromCookie) {
      token.value = tokenFromCookie
    }
    if (refreshTokenFromCookie) {
      refreshToken.value = refreshTokenFromCookie
    }
    if (userFromStorage) {
      user.value = JSON.parse(userFromStorage)
    }
    if (permissionsFromStorage) {
      permissions.value = JSON.parse(permissionsFromStorage)
    }
    if (rolesFromStorage) {
      roles.value = JSON.parse(rolesFromStorage)
    }
  }

  // 登录
  const login = async (loginForm: LoginForm) => {
    try {
      let response: LoginResponse

      if (USE_MOCK) {
        // 使用Mock数据
        const mockResponse = mockLogin(loginForm.username, loginForm.password)
        if (!mockResponse.success) {
          throw new Error(mockResponse.message)
        }
        response = mockResponse.data
      } else {
        // 使用真实API
        response = await request.post<LoginResponse>('/api/auth/login', loginForm)
      }
      
      // 保存token
      token.value = response.token
      refreshToken.value = response.refreshToken
      user.value = response.user
      permissions.value = response.user.permissions || []
      roles.value = response.user.roles || []

      // 保存到cookie和localStorage
      Cookies.set('token', response.token, { expires: response.expiresIn / 86400 })
      Cookies.set('refreshToken', response.refreshToken, { expires: 7 })
      localStorage.setItem('user', JSON.stringify(response.user))
      localStorage.setItem('permissions', JSON.stringify(permissions.value))
      localStorage.setItem('roles', JSON.stringify(roles.value))

      return response
    } catch (error) {
      throw error
    }
  }

  // 登出
  const logout = async () => {
    try {
      if (!USE_MOCK) {
        await request.post('/api/auth/logout')
      }
    } catch (error) {
      console.error('Logout error:', error)
    } finally {
      // 清除状态
      token.value = ''
      refreshToken.value = ''
      user.value = null
      permissions.value = []
      roles.value = []

      // 清除存储
      Cookies.remove('token')
      Cookies.remove('refreshToken')
      localStorage.removeItem('user')
      localStorage.removeItem('permissions')
      localStorage.removeItem('roles')
    }
  }

  // 刷新token
  const refresh = async () => {
    try {
      let response: LoginResponse

      if (USE_MOCK) {
        // Mock模式下不刷新token
        return
      } else {
        response = await request.post<LoginResponse>('/api/auth/refresh', {
          refreshToken: refreshToken.value
        })
      }
      
      token.value = response.token
      refreshToken.value = response.refreshToken

      Cookies.set('token', response.token, { expires: response.expiresIn / 86400 })
      Cookies.set('refreshToken', response.refreshToken, { expires: 7 })

      return response
    } catch (error) {
      // 刷新失败，清除登录状态
      await logout()
      throw error
    }
  }

  // 获取用户信息
  const getUserInfo = async () => {
    try {
      let response: SysUser

      if (USE_MOCK) {
        const mockResponse = mockGetUserInfo(token.value)
        response = mockResponse.data
      } else {
        response = await request.get<SysUser>('/api/auth/info')
      }
      
      user.value = response
      permissions.value = (response as any).permissions || []
      roles.value = (response as any).roles || []
      
      localStorage.setItem('user', JSON.stringify(response))
      localStorage.setItem('permissions', JSON.stringify(permissions.value))
      localStorage.setItem('roles', JSON.stringify(roles.value))

      return response
    } catch (error) {
      throw error
    }
  }

  // 修改密码
  const changePassword = async (oldPassword: string, newPassword: string) => {
    if (USE_MOCK) {
      return { success: true }
    }
    return request.put('/api/auth/password', {
      oldPassword,
      newPassword
    })
  }

  return {
    // 状态
    token,
    refreshToken,
    user,
    permissions,
    roles,
    
    // 计算属性
    isLoggedIn,
    hasPermission,
    hasRole,
    
    // 方法
    initAuth,
    login,
    logout,
    refresh,
    getUserInfo,
    changePassword
  }
})