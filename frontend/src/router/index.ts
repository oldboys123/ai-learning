import { createRouter, createWebHistory } from 'vue-router'
import type { RouteRecordRaw, NavigationFailure } from 'vue-router'
import { ElMessage } from 'element-plus'
import NProgress from 'nprogress'
import 'nprogress/nprogress.css'

// 配置NProgress
NProgress.configure({ showSpinner: false })

// 路由配置
const routes: RouteRecordRaw[] = [
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/auth/login.vue'),
    meta: { title: '登录', requiresAuth: false }
  },
  {
    path: '/',
    component: () => import('@/layouts/MainLayout.vue'),
    redirect: '/dashboard',
    meta: { requiresAuth: false },  // 临时禁用登录检查
    children: [
      {
        path: 'dashboard',
        name: 'Dashboard',
        component: () => import('@/views/dashboard/index.vue'),
        meta: { title: '仪表盘', icon: 'Dashboard' }
      },
      {
        path: 'room',
        name: 'Room',
        meta: { title: '房间管理', icon: 'House' },
        children: [
          {
            path: 'list',
            name: 'RoomList',
            component: () => import('@/views/room/index.vue'),
            meta: { title: '房间列表' }  // 移除权限检查
          },
          {
            path: 'status',
            name: 'RoomStatus',
            component: () => import('@/views/room/status.vue'),
            meta: { title: '房态图' }  // 移除权限检查
          },
          {
            path: 'type',
            name: 'RoomType',
            component: () => import('@/views/room/type.vue'),
            meta: { title: '房型管理' }  // 移除权限检查
          }
        ]
      },
      {
        path: 'order',
        name: 'Order',
        meta: { title: '订单管理', icon: 'Document' },
        children: [
          {
            path: 'list',
            name: 'OrderList',
            component: () => import('@/views/order/index.vue'),
            meta: { title: '订单列表' }
          },
          {
            path: 'create',
            name: 'OrderCreate',
            component: () => import('@/views/order/create.vue'),
            meta: { title: '创建订单' }
          },
          {
            path: 'detail/:id',
            name: 'OrderDetail',
            component: () => import('@/views/order/detail.vue'),
            meta: { title: '订单详情', hidden: true }
          }
        ]
      },
      {
        path: 'customer',
        name: 'Customer',
        meta: { title: '客户管理', icon: 'User' },
        children: [
          {
            path: 'list',
            name: 'CustomerList',
            component: () => import('@/views/customer/index.vue'),
            meta: { title: '客户列表' }
          },
          {
            path: 'detail/:id',
            name: 'CustomerDetail',
            component: () => import('@/views/customer/detail.vue'),
            meta: { title: '客户详情', hidden: true }
          }
        ]
      },
      {
        path: 'employee',
        name: 'Employee',
        meta: { title: '员工管理', icon: 'UserFilled' },
        children: [
          {
            path: 'list',
            name: 'EmployeeList',
            component: () => import('@/views/employee/index.vue'),
            meta: { title: '员工列表' }
          },
          {
            path: 'schedule',
            name: 'EmployeeSchedule',
            component: () => import('@/views/employee/schedule.vue'),
            meta: { title: '排班管理' }
          }
        ]
      },
      {
        path: 'finance',
        name: 'Finance',
        meta: { title: '财务管理', icon: 'Money' },
        children: [
          {
            path: 'overview',
            name: 'FinanceOverview',
            component: () => import('@/views/finance/index.vue'),
            meta: { title: '财务概览' }
          },
          {
            path: 'revenue',
            name: 'FinanceRevenue',
            component: () => import('@/views/finance/revenue.vue'),
            meta: { title: '收入管理' }
          },
          {
            path: 'expense',
            name: 'FinanceExpense',
            component: () => import('@/views/finance/expense.vue'),
            meta: { title: '支出管理' }
          },
          {
            path: 'report',
            name: 'FinanceReport',
            component: () => import('@/views/finance/report.vue'),
            meta: { title: '财务报表' }
          }
        ]
      },
      {
        path: 'system',
        name: 'System',
        meta: { title: '系统管理', icon: 'Setting' },
        children: [
          {
            path: 'user',
            name: 'SystemUser',
            component: () => import('@/views/system/user.vue'),
            meta: { title: '用户管理' }
          },
          {
            path: 'role',
            name: 'SystemRole',
            component: () => import('@/views/system/role.vue'),
            meta: { title: '角色管理' }
          },
          {
            path: 'setting',
            name: 'SystemSetting',
            component: () => import('@/views/system/setting.vue'),
            meta: { title: '系统设置' }
          }
        ]
      },
      {
        path: 'ai-analytics',
        name: 'AIAnalytics',
        component: () => import('@/views/ai-analytics/index.vue'),
        meta: { title: 'AI数据分析', icon: 'TrendCharts' }
      }
    ]
  },
  {
    path: '/403',
    name: 'Forbidden',
    component: () => import('@/views/error/403.vue'),
    meta: { title: '无权限访问', requiresAuth: false }
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'NotFound',
    component: () => import('@/views/error/404.vue'),
    meta: { title: '页面不存在' }
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior() {
    return { top: 0 }
  }
})

// 有效的路由路径列表（用于检测无效导航）
const validRoutes = [
  '/login', '/dashboard', '/403', '/404',
  '/room/list', '/room/status', '/room/type',
  '/order/list', '/order/create', '/order/detail',
  '/customer/list', '/customer/detail',
  '/employee/list', '/employee/schedule',
  '/finance/overview', '/finance/revenue', '/finance/expense', '/finance/report',
  '/system/user', '/system/role', '/system/setting',
  '/ai-analytics'
]

// 检查路径是否有效
const isValidRoute = (path: string): boolean => {
  // 精确匹配
  if (validRoutes.includes(path)) return true
  // 动态路由匹配
  if (path.startsWith('/order/detail/')) return true
  if (path.startsWith('/customer/detail/')) return true
  return false
}

// 路由守卫
router.beforeEach((to, from, next) => {
  NProgress.start()
  document.title = to.meta.title ? `${to.meta.title} - 酒店管理系统` : '酒店管理系统'

  console.log('[Router Debug] From:', from.path, 'To:', to.path)

  // 检查是否是404页面
  if (to.name === 'NotFound') {
    console.warn('[Router Warning] 访问了不存在的路径:', to.path)
  }

  next()
})

// 路由错误处理
router.onError((error: Error) => {
  console.error('[Router Error]', error)
  ElMessage.error('页面加载失败，请稍后重试')
  NProgress.done()
})

router.afterEach((to, from, failure?: NavigationFailure | void) => {
  NProgress.done()

  // 处理导航失败
  if (failure) {
    console.error('[Navigation Failed]', failure)

    // 根据失败类型给出不同的提示
    switch (failure.type) {
      case 1: // NavigationFailureType.aborted
        console.warn('导航被取消')
        break
      case 2: // NavigationFailureType.cancelled
        console.warn('导航被中断')
        break
      case 3: // NavigationFailureType.duplicated
        console.warn('重复导航到相同路径')
        break
    }
  }
})

// 全局错误处理 - 捕获未处理的Promise错误
window.addEventListener('unhandledrejection', (event) => {
  console.error('[Unhandled Promise Rejection]', event.reason)

  // 检查是否是路由相关的错误
  if (event.reason?.message?.includes('Failed to fetch dynamically imported module')) {
    ElMessage.error('页面加载失败，请检查网络连接后刷新页面')
  }
})

// 全局错误处理 - 捕获JavaScript错误
window.addEventListener('error', (event) => {
  console.error('[Global Error]', event.error)
})

export default router
