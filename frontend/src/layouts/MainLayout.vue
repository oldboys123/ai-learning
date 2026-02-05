<template>
  <el-container class="main-layout">
    <!-- 侧边栏 -->
    <el-aside :width="isCollapse ? '72px' : '260px'" class="sidebar">
      <div class="logo-area">
        <div class="logo-container">
          <div class="logo-icon">
            <el-icon :size="32"><House /></el-icon>
          </div>
          <div class="logo-text-container" v-if="!isCollapse">
            <span class="logo-title font-luxury">丽思卡尔顿</span>
            <span class="logo-subtitle">酒店管理系统</span>
          </div>
        </div>
      </div>
      
      <el-menu
        :default-active="activeMenu"
        :collapse="isCollapse"
        :collapse-transition="false"
        router
        class="sidebar-menu"
      >
        <template v-for="route in menuRoutes" :key="route.path">
          <!-- 单层菜单 -->
          <el-menu-item v-if="!route.children" :index="`/${route.path}`">
            <el-icon>
              <component :is="route.meta?.icon" />
            </el-icon>
            <template #title>{{ route.meta?.title }}</template>
          </el-menu-item>
          
          <!-- 多层菜单 -->
          <el-sub-menu v-else :index="route.path">
            <template #title>
              <el-icon>
                <component :is="route.meta?.icon" />
              </el-icon>
              <span v-if="!isCollapse">{{ route.meta?.title }}</span>
            </template>
            <el-menu-item
              v-for="child in route.children.filter(c => !c.meta?.hidden)"
              :key="child.path"
              :index="`/${route.path}/${child.path}`"
            >
              {{ child.meta?.title }}
            </el-menu-item>
          </el-sub-menu>
        </template>
      </el-menu>
      
      <!-- 底部版权 -->
      <div class="sidebar-footer" v-if="!isCollapse">
        <div class="divider-gold"></div>
        <p class="copyright">© 2025 Luxury Hotel</p>
      </div>
    </el-aside>

    <el-container>
      <!-- 头部 -->
      <el-header class="header">
        <div class="header-left">
          <el-icon class="collapse-btn" @click="toggleCollapse">
            <Fold v-if="!isCollapse" />
            <Expand v-else />
          </el-icon>
          <breadcrumb />
        </div>
        <div class="header-right">
          <!-- 全屏 -->
          <div class="header-action" @click="toggleFullScreen" title="全屏">
            <el-icon><FullScreen /></el-icon>
          </div>
          
          <!-- 通知 -->
          <el-badge :value="3" class="header-badge">
            <div class="header-action">
              <el-icon><Bell /></el-icon>
            </div>
          </el-badge>
          
          <!-- 用户菜单 -->
          <el-dropdown @command="handleCommand" class="user-dropdown">
            <div class="user-info">
              <el-avatar :size="40" :src="user?.avatarUrl || defaultAvatar" class="user-avatar" />
              <div class="user-text" v-if="!isCollapse">
                <span class="username">{{ user?.fullName || user?.username }}</span>
                <span class="user-role">管理员</span>
              </div>
              <el-icon><ArrowDown /></el-icon>
            </div>
            <template #dropdown>
              <el-dropdown-menu class="user-dropdown-menu">
                <el-dropdown-item command="profile">
                  <el-icon><User /></el-icon>个人中心
                </el-dropdown-item>
                <el-dropdown-item command="settings">
                  <el-icon><Setting /></el-icon>系统设置
                </el-dropdown-item>
                <el-dropdown-item divided command="logout">
                  <el-icon><SwitchButton /></el-icon>退出登录
                </el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
      </el-header>

      <!-- 主内容区 -->
      <el-main class="main-content">
        <router-view v-slot="{ Component }">
          <transition name="fade-slide" mode="out-in">
            <component :is="Component" />
          </transition>
        </router-view>
      </el-main>
    </el-container>
  </el-container>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { useAuthStore } from '@/stores/modules/auth'
import Breadcrumb from '@/components/common/Breadcrumb.vue'

const route = useRoute()
const router = useRouter()
const authStore = useAuthStore()

// 默认头像
const defaultAvatar = 'https://cube.elemecdn.com/3/7c/3ea6beec64369c2642b92c6726f1epng.png'

// 用户信息
const user = computed(() => authStore.user)

// 菜单折叠状态
const isCollapse = ref(false)

// 当前激活的菜单
const activeMenu = computed(() => route.path)

// 菜单路由
const menuRoutes = computed(() => {
  const mainRoute = router.getRoutes().find(r => r.path === '/')
  return mainRoute?.children?.filter(r => !r.meta?.hidden) || []
})

// 切换菜单折叠
const toggleCollapse = () => {
  isCollapse.value = !isCollapse.value
}

// 全屏切换
const toggleFullScreen = () => {
  if (!document.fullscreenElement) {
    document.documentElement.requestFullscreen()
  } else {
    document.exitFullscreen()
  }
}

// 处理用户菜单命令
const handleCommand = async (command: string) => {
  switch (command) {
    case 'profile':
      ElMessage.info('个人中心功能开发中')
      break
    case 'settings':
      router.push('/system/setting')
      break
    case 'logout':
      await authStore.logout()
      router.push('/login')
      break
  }
}
</script>

<style scoped lang="scss">
.main-layout {
  height: 100vh;

  // ============================================
  // 侧边栏样式 - 奢华深色背景
  // ============================================
  .sidebar {
    background: var(--sidebar-bg);
    transition: width 0.3s ease;
    overflow: hidden;
    display: flex;
    flex-direction: column;
    position: relative;
    
    // 金色右侧边框
    &::after {
      content: '';
      position: absolute;
      top: 0;
      right: 0;
      width: 3px;
      height: 100%;
      background: linear-gradient(180deg, var(--accent-gold) 0%, rgba(212, 175, 55, 0.5) 100%);
    }

    .logo-area {
      padding: 24px 20px;
      background: rgba(0, 0, 0, 0.2);
      
      .logo-container {
        display: flex;
        align-items: center;
        gap: 14px;
        
        .logo-icon {
          width: 48px;
          height: 48px;
          border-radius: 14px;
          background: var(--gradient-gold);
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
          flex-shrink: 0;
          box-shadow: 0 4px 15px rgba(212, 175, 55, 0.4);
        }

        .logo-text-container {
          display: flex;
          flex-direction: column;
          
          .logo-title {
            font-size: 20px;
            color: white;
            letter-spacing: 0.1em;
            text-shadow: 0 2px 4px rgba(0, 0, 0, 0.3);
          }
          
          .logo-subtitle {
            font-size: 11px;
            color: rgba(255, 255, 255, 0.6);
            letter-spacing: 0.15em;
            text-transform: uppercase;
          }
        }
      }
    }

    .sidebar-menu {
      flex: 1;
      border-right: none;
      padding: 16px 12px;
      background: transparent;
      
      // 菜单项样式
      .el-menu-item,
      :deep(.el-sub-menu__title) {
        height: 52px;
        line-height: 52px;
        margin: 6px 0;
        border-radius: 12px;
        color: rgba(255, 255, 255, 0.75);
        font-weight: 500;
        transition: all 0.3s ease;
        
        .el-icon {
          font-size: 20px;
          margin-right: 12px;
        }
        
        &:hover {
          background: rgba(212, 175, 55, 0.15);
          color: var(--accent-gold);
          
          .el-icon {
            color: var(--accent-gold);
          }
        }
        
        &.is-active {
          background: linear-gradient(135deg, rgba(212, 175, 55, 0.3) 0%, rgba(245, 158, 11, 0.2) 100%);
          color: var(--accent-gold);
          font-weight: 600;
          border-left: 3px solid var(--accent-gold);
          
          .el-icon {
            color: var(--accent-gold);
          }
        }
      }

      // 子菜单样式
      :deep(.el-sub-menu) {
        .el-sub-menu__title {
          border-radius: 12px;
        }
        
        .el-menu {
          background: transparent;
          padding: 4px 0;
          
          .el-menu-item {
            height: 44px;
            line-height: 44px;
            margin: 4px 8px;
            border-radius: 8px;
            font-size: 14px;
            padding-left: 20px !important;
            
            &:hover {
              background: rgba(212, 175, 55, 0.1);
            }
            
            &.is-active {
              background: rgba(212, 175, 55, 0.2);
              color: var(--accent-gold);
              border-left: none;
            }
          }
        }
      }
    }
    
    // 底部版权
    .sidebar-footer {
      padding: 16px 20px;
      margin-top: auto;
      
      .divider-gold {
        margin: 12px 0 16px;
      }
      
      .copyright {
        font-size: 11px;
        color: rgba(255, 255, 255, 0.4);
        text-align: center;
        letter-spacing: 0.1em;
      }
    }
  }

  // ============================================
  // 头部样式 - 白色卡片式
  // ============================================
  .header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    background: var(--bg-white);
    box-shadow: var(--shadow-sm);
    padding: 0 28px;
    height: 72px;
    position: relative;
    z-index: 10;
    border-bottom: 1px solid rgba(212, 175, 55, 0.15);

    .header-left {
      display: flex;
      align-items: center;
      gap: 20px;

      .collapse-btn {
        font-size: 22px;
        cursor: pointer;
        color: var(--text-light);
        padding: 10px;
        border-radius: 10px;
        transition: all 0.3s ease;

        &:hover {
          background: var(--bg-cream);
          color: var(--accent-gold);
        }
      }
    }

    .header-right {
      display: flex;
      align-items: center;
      gap: 16px;

      .header-action,
      .header-badge {
        font-size: 20px;
        color: var(--text-light);
        cursor: pointer;
        padding: 12px;
        border-radius: 12px;
        transition: all 0.3s ease;
        position: relative;

        &:hover {
          background: var(--bg-cream);
          color: var(--accent-gold);
        }
        
        :deep(.el-badge__content) {
          background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%);
          border: none;
          box-shadow: 0 2px 8px rgba(239, 68, 68, 0.4);
        }
      }

      // 用户下拉菜单
      .user-dropdown {
        .user-info {
          display: flex;
          align-items: center;
          gap: 12px;
          cursor: pointer;
          padding: 8px 16px;
          border-radius: 14px;
          transition: all 0.3s ease;

          &:hover {
            background: var(--bg-cream);
          }

          .user-avatar {
            border: 2px solid var(--accent-gold);
            transition: all 0.3s ease;
            
            &:hover {
              transform: scale(1.05);
              box-shadow: 0 4px 15px rgba(212, 175, 55, 0.3);
            }
          }

          .user-text {
            display: flex;
            flex-direction: column;
            
            .username {
              font-size: 14px;
              font-weight: 600;
              color: var(--primary-dark);
              line-height: 1.3;
            }
            
            .user-role {
              font-size: 11px;
              color: var(--accent-gold);
              text-transform: uppercase;
              letter-spacing: 0.05em;
            }
          }

          .el-icon {
            color: var(--text-muted);
            font-size: 12px;
          }
        }
      }
    }
  }

  // ============================================
  // 主内容区样式
  // ============================================
  .main-content {
    background-color: var(--bg-cream);
    padding: 28px;
    overflow-y: auto;
    height: calc(100vh - 72px);
  }
}

// ============================================
// 下拉菜单样式 - 奢华风格
// ============================================
:deep(.user-dropdown-menu) {
  border-radius: var(--border-radius-lg);
  padding: 12px;
  box-shadow: var(--shadow-gold);
  border: 1px solid rgba(212, 175, 55, 0.2);
  min-width: 180px;
  
  .el-dropdown-menu__item {
    border-radius: var(--border-radius-sm);
    padding: 12px 16px;
    font-size: 14px;
    color: var(--text-dark);
    transition: all 0.2s ease;
    
    .el-icon {
      margin-right: 12px;
      color: var(--accent-gold);
      font-size: 16px;
    }
    
    &:hover {
      background: rgba(212, 175, 55, 0.1);
      color: var(--accent-gold);
      
      .el-icon {
        color: var(--accent-gold);
      }
    }
    
    &.el-dropdown-menu__item--divided {
      border-top: 1px solid rgba(212, 175, 55, 0.2);
      margin-top: 8px;
      padding-top: 12px;
    }
  }
}

// ============================================
// 过渡动画
// ============================================
.fade-slide-enter-active,
.fade-slide-leave-active {
  transition: all 0.35s ease;
}

.fade-slide-enter-from {
  opacity: 0;
  transform: translateX(20px);
}

.fade-slide-leave-to {
  opacity: 0;
  transform: translateX(-20px);
}

// ============================================
// 响应式设计
// ============================================
@media (max-width: 768px) {
  .main-layout {
    .header {
      padding: 0 16px;
      height: 64px;
      
      .header-right {
        gap: 8px;
        
        .user-dropdown .user-info {
          padding: 6px 10px;
          
          .user-text {
            display: none;
          }
        }
      }
    }
    
    .main-content {
      padding: 16px;
      height: calc(100vh - 64px);
    }
  }
}
</style>
