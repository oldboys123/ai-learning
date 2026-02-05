import { defineStore } from 'pinia'
import { ref } from 'vue'
import { request } from '@/utils/request'
import { mockRoleStorage } from '@/utils/mockStorage'
import type { SysRole, SysPermission } from '@/types/models'
import type { PageResponse, PageParams } from '@/types/index'

// 是否使用Mock数据 - 基于环境变量控制
const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true'

interface RoleQueryParams extends PageParams {
  keyword?: string
  status?: number
}

// 完整的权限树数据
const fullPermissionTree: SysPermission[] = [
  {
    id: 1,
    permissionCode: 'dashboard',
    permissionName: '仪表盘',
    resourceType: 'MENU',
    parentId: 0,
    path: '/dashboard',
    component: 'dashboard/index',
    icon: 'Dashboard',
    sortOrder: 1,
    status: 1,
    createdAt: '2025-01-01',
    updatedAt: '2025-01-01'
  },
  {
    id: 2,
    permissionCode: 'room',
    permissionName: '房态管理',
    resourceType: 'MENU',
    parentId: 0,
    path: '/room',
    component: '',
    icon: 'House',
    sortOrder: 2,
    status: 1,
    createdAt: '2025-01-01',
    updatedAt: '2025-01-01',
    children: [
      {
        id: 21,
        permissionCode: 'room:list',
        permissionName: '房间列表',
        resourceType: 'MENU',
        parentId: 2,
        path: '/room/list',
        component: 'room/index',
        icon: '',
        sortOrder: 1,
        status: 1,
        createdAt: '2025-01-01',
        updatedAt: '2025-01-01'
      },
      {
        id: 22,
        permissionCode: 'room:status',
        permissionName: '房态图',
        resourceType: 'MENU',
        parentId: 2,
        path: '/room/status',
        component: 'room/status',
        icon: '',
        sortOrder: 2,
        status: 1,
        createdAt: '2025-01-01',
        updatedAt: '2025-01-01'
      },
      {
        id: 23,
        permissionCode: 'room:type',
        permissionName: '房型管理',
        resourceType: 'MENU',
        parentId: 2,
        path: '/room/type',
        component: 'room/type',
        icon: '',
        sortOrder: 3,
        status: 1,
        createdAt: '2025-01-01',
        updatedAt: '2025-01-01'
      }
    ]
  },
  {
    id: 3,
    permissionCode: 'order',
    permissionName: '订单管理',
    resourceType: 'MENU',
    parentId: 0,
    path: '/order',
    component: '',
    icon: 'Document',
    sortOrder: 3,
    status: 1,
    createdAt: '2025-01-01',
    updatedAt: '2025-01-01',
    children: [
      {
        id: 31,
        permissionCode: 'order:list',
        permissionName: '订单列表',
        resourceType: 'MENU',
        parentId: 3,
        path: '/order/list',
        component: 'order/index',
        icon: '',
        sortOrder: 1,
        status: 1,
        createdAt: '2025-01-01',
        updatedAt: '2025-01-01'
      },
      {
        id: 32,
        permissionCode: 'order:create',
        permissionName: '创建订单',
        resourceType: 'MENU',
        parentId: 3,
        path: '/order/create',
        component: 'order/create',
        icon: '',
        sortOrder: 2,
        status: 1,
        createdAt: '2025-01-01',
        updatedAt: '2025-01-01'
      }
    ]
  },
  {
    id: 4,
    permissionCode: 'customer',
    permissionName: '客户管理',
    resourceType: 'MENU',
    parentId: 0,
    path: '/customer',
    component: '',
    icon: 'User',
    sortOrder: 4,
    status: 1,
    createdAt: '2025-01-01',
    updatedAt: '2025-01-01',
    children: [
      {
        id: 41,
        permissionCode: 'customer:list',
        permissionName: '客户列表',
        resourceType: 'MENU',
        parentId: 4,
        path: '/customer/list',
        component: 'customer/index',
        icon: '',
        sortOrder: 1,
        status: 1,
        createdAt: '2025-01-01',
        updatedAt: '2025-01-01'
      }
    ]
  },
  {
    id: 5,
    permissionCode: 'employee',
    permissionName: '员工管理',
    resourceType: 'MENU',
    parentId: 0,
    path: '/employee',
    component: '',
    icon: 'UserFilled',
    sortOrder: 5,
    status: 1,
    createdAt: '2025-01-01',
    updatedAt: '2025-01-01',
    children: [
      {
        id: 51,
        permissionCode: 'employee:list',
        permissionName: '员工列表',
        resourceType: 'MENU',
        parentId: 5,
        path: '/employee/list',
        component: 'employee/index',
        icon: '',
        sortOrder: 1,
        status: 1,
        createdAt: '2025-01-01',
        updatedAt: '2025-01-01'
      },
      {
        id: 52,
        permissionCode: 'employee:schedule',
        permissionName: '排班管理',
        resourceType: 'MENU',
        parentId: 5,
        path: '/employee/schedule',
        component: 'employee/schedule',
        icon: '',
        sortOrder: 2,
        status: 1,
        createdAt: '2025-01-01',
        updatedAt: '2025-01-01'
      }
    ]
  },
  {
    id: 6,
    permissionCode: 'finance',
    permissionName: '财务管理',
    resourceType: 'MENU',
    parentId: 0,
    path: '/finance',
    component: '',
    icon: 'Money',
    sortOrder: 6,
    status: 1,
    createdAt: '2025-01-01',
    updatedAt: '2025-01-01',
    children: [
      {
        id: 61,
        permissionCode: 'finance:overview',
        permissionName: '财务概览',
        resourceType: 'MENU',
        parentId: 6,
        path: '/finance/overview',
        component: 'finance/index',
        icon: '',
        sortOrder: 1,
        status: 1,
        createdAt: '2025-01-01',
        updatedAt: '2025-01-01'
      },
      {
        id: 62,
        permissionCode: 'finance:revenue',
        permissionName: '收入管理',
        resourceType: 'MENU',
        parentId: 6,
        path: '/finance/revenue',
        component: 'finance/revenue',
        icon: '',
        sortOrder: 2,
        status: 1,
        createdAt: '2025-01-01',
        updatedAt: '2025-01-01'
      },
      {
        id: 63,
        permissionCode: 'finance:expense',
        permissionName: '支出管理',
        resourceType: 'MENU',
        parentId: 6,
        path: '/finance/expense',
        component: 'finance/expense',
        icon: '',
        sortOrder: 3,
        status: 1,
        createdAt: '2025-01-01',
        updatedAt: '2025-01-01'
      },
      {
        id: 64,
        permissionCode: 'finance:report',
        permissionName: '财务报表',
        resourceType: 'MENU',
        parentId: 6,
        path: '/finance/report',
        component: 'finance/report',
        icon: '',
        sortOrder: 4,
        status: 1,
        createdAt: '2025-01-01',
        updatedAt: '2025-01-01'
      }
    ]
  },
  {
    id: 7,
    permissionCode: 'system',
    permissionName: '系统管理',
    resourceType: 'MENU',
    parentId: 0,
    path: '/system',
    component: '',
    icon: 'Setting',
    sortOrder: 7,
    status: 1,
    createdAt: '2025-01-01',
    updatedAt: '2025-01-01',
    children: [
      {
        id: 71,
        permissionCode: 'system:user',
        permissionName: '用户管理',
        resourceType: 'MENU',
        parentId: 7,
        path: '/system/user',
        component: 'system/user',
        icon: '',
        sortOrder: 1,
        status: 1,
        createdAt: '2025-01-01',
        updatedAt: '2025-01-01'
      },
      {
        id: 72,
        permissionCode: 'system:role',
        permissionName: '角色管理',
        resourceType: 'MENU',
        parentId: 7,
        path: '/system/role',
        component: 'system/role',
        icon: '',
        sortOrder: 2,
        status: 1,
        createdAt: '2025-01-01',
        updatedAt: '2025-01-01'
      },
      {
        id: 73,
        permissionCode: 'system:setting',
        permissionName: '系统设置',
        resourceType: 'MENU',
        parentId: 7,
        path: '/system/setting',
        component: 'system/setting',
        icon: '',
        sortOrder: 3,
        status: 1,
        createdAt: '2025-01-01',
        updatedAt: '2025-01-01'
      }
    ]
  }
]

// 角色权限关联存储键
const ROLE_PERMISSION_KEY = 'mock_role_permissions'

export const useRoleStore = defineStore('role', () => {
  // 状态
  const roleList = ref<SysRole[]>([])
  const permissionTree = ref<SysPermission[]>(fullPermissionTree)
  const loading = ref(false)

  // 获取角色列表
  const getRoleList = async (params?: RoleQueryParams) => {
    loading.value = true
    try {
      if (USE_MOCK) {
        const filter = (role: SysRole) => {
          if (params?.status !== undefined && role.status !== params.status) return false
          if (params?.keyword && !role.roleName.includes(params.keyword) && !role.roleCode.includes(params.keyword)) return false
          return true
        }
        const result = mockRoleStorage.getPage(params?.page || 1, params?.pageSize || 100, filter)
        roleList.value = result.list
        return result
      } else {
        const response = await request.get<PageResponse<SysRole>>('/api/roles', { params })
        roleList.value = response.list
        return response
      }
    } finally {
      loading.value = false
    }
  }

  // 创建角色
  const createRole = async (data: Omit<SysRole, 'id' | 'createdAt' | 'updatedAt'>) => {
    try {
      if (USE_MOCK) {
        // 检查角色编码是否已存在
        const allRoles = mockRoleStorage.getAll()
        if (allRoles.some(r => r.roleCode === data.roleCode)) {
          throw new Error('角色编码已存在')
        }
        return mockRoleStorage.create(data)
      } else {
        return await request.post('/api/roles', data)
      }
    } catch (error) {
      throw error
    }
  }

  // 更新角色
  const updateRole = async (id: number, data: Partial<SysRole>) => {
    try {
      if (USE_MOCK) {
        const updated = mockRoleStorage.update(id, data)
        if (!updated) throw new Error('角色不存在')
        return updated
      } else {
        return await request.put(`/api/roles/${id}`, data)
      }
    } catch (error) {
      throw error
    }
  }

  // 删除角色
  const deleteRole = async (id: number) => {
    try {
      if (USE_MOCK) {
        // 检查是否是系统预设角色
        const role = mockRoleStorage.getById(id)
        if (role && ['SUPER_ADMIN', 'HOTEL_ADMIN', 'FRONT_DESK', 'FINANCE'].includes(role.roleCode)) {
          throw new Error('系统预设角色不能删除')
        }
        const success = mockRoleStorage.delete(id)
        if (!success) throw new Error('角色不存在')
        // 同时删除角色权限关联
        const rolePermissions = getRolePermissionsFromStorage()
        delete rolePermissions[id]
        saveRolePermissionsToStorage(rolePermissions)
        return { success: true }
      } else {
        return await request.delete(`/api/roles/${id}`)
      }
    } catch (error) {
      throw error
    }
  }

  // 获取权限树
  const getPermissionTree = async () => {
    try {
      if (USE_MOCK) {
        return fullPermissionTree
      } else {
        const response = await request.get<SysPermission[]>('/api/permissions/tree')
        permissionTree.value = response
        return response
      }
    } catch (error) {
      throw error
    }
  }

  // 获取角色的权限ID列表
  const getRolePermissions = async (roleId: number): Promise<number[]> => {
    try {
      if (USE_MOCK) {
        const rolePermissions = getRolePermissionsFromStorage()
        return rolePermissions[roleId] || []
      } else {
        const response = await request.get<number[]>(`/api/roles/${roleId}/permissions`)
        return response
      }
    } catch (error) {
      throw error
    }
  }

  // 保存角色权限
  const saveRolePermissions = async (roleId: number, permissionIds: number[]) => {
    try {
      if (USE_MOCK) {
        const rolePermissions = getRolePermissionsFromStorage()
        rolePermissions[roleId] = permissionIds
        saveRolePermissionsToStorage(rolePermissions)
        return { success: true }
      } else {
        return await request.post(`/api/roles/${roleId}/permissions`, { permissionIds })
      }
    } catch (error) {
      throw error
    }
  }

  // 从localStorage获取角色权限映射
  const getRolePermissionsFromStorage = (): Record<number, number[]> => {
    const data = localStorage.getItem(ROLE_PERMISSION_KEY)
    return data ? JSON.parse(data) : {}
  }

  // 保存角色权限映射到localStorage
  const saveRolePermissionsToStorage = (rolePermissions: Record<number, number[]>) => {
    localStorage.setItem(ROLE_PERMISSION_KEY, JSON.stringify(rolePermissions))
  }

  // 初始化默认角色权限
  const initDefaultRolePermissions = () => {
    const existing = getRolePermissionsFromStorage()
    if (Object.keys(existing).length === 0) {
      // 超级管理员拥有所有权限
      const allPermissionIds = extractAllPermissionIds(fullPermissionTree)
      const defaultPermissions: Record<number, number[]> = {
        1: allPermissionIds, // SUPER_ADMIN
        2: allPermissionIds, // HOTEL_ADMIN
        3: [1, 2, 21, 22, 23, 3, 31, 32, 4, 41], // FRONT_DESK
        4: [1, 6, 61, 62, 63, 64] // FINANCE
      }
      saveRolePermissionsToStorage(defaultPermissions)
    }
  }

  // 提取所有权限ID
  const extractAllPermissionIds = (permissions: SysPermission[]): number[] => {
    const ids: number[] = []
    permissions.forEach(p => {
      ids.push(p.id)
      if (p.children && p.children.length > 0) {
        ids.push(...extractAllPermissionIds(p.children))
      }
    })
    return ids
  }

  // 初始化
  initDefaultRolePermissions()

  return {
    // 状态
    roleList,
    permissionTree,
    loading,
    
    // 方法
    getRoleList,
    createRole,
    updateRole,
    deleteRole,
    getPermissionTree,
    getRolePermissions,
    saveRolePermissions
  }
})
