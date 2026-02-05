<template>
  <div id="app-container">
    <router-view />
  </div>
</template>

<script setup lang="ts">
import { onMounted } from 'vue'
import { useAuthStore } from '@/stores/modules/auth'

const authStore = useAuthStore()

onMounted(() => {
  // 初始化时检查登录状态
  authStore.initAuth()
})
</script>

<style lang="scss">
// ============================================
// App容器样式 - 深蓝金色主题
// ============================================
#app-container {
  width: 100%;
  height: 100vh;
  background: linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%);
}

// ============================================
// 全局过渡动画
// ============================================
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

.slide-enter-active,
.slide-leave-active {
  transition: all 0.3s ease;
}

.slide-enter-from {
  opacity: 0;
  transform: translateX(-20px);
}

.slide-leave-to {
  opacity: 0;
  transform: translateX(20px);
}

// ============================================
// 页面切换动画
// ============================================
.page-enter-active,
.page-leave-active {
  transition: all 0.25s ease;
}

.page-enter-from {
  opacity: 0;
  transform: translateY(20px);
}

.page-leave-to {
  opacity: 0;
  transform: translateY(-20px);
}

// ============================================
// 加载动画
// ============================================
.loading-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100vh;
  gap: 16px;
  
  .loading-text {
    color: #1a365d;
    font-size: 16px;
    font-weight: 500;
  }
}

.loading-spinner {
  width: 48px;
  height: 48px;
  border: 4px solid #e5e7eb;
  border-top-color: #1a365d;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

// ============================================
// 错误页面
// ============================================
.error-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100vh;
  text-align: center;
  padding: 24px;
  
  .error-code {
    font-size: 120px;
    font-weight: 700;
    background: linear-gradient(135deg, #1a365d 0%, #f59e0b 100%);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
    line-height: 1;
    margin-bottom: 24px;
  }
  
  .error-message {
    font-size: 24px;
    color: #1f2937;
    font-weight: 600;
    margin-bottom: 16px;
  }
  
  .error-description {
    font-size: 14px;
    color: #6b7280;
    margin-bottom: 32px;
  }
  
  .back-button {
    padding: 12px 32px;
    font-size: 16px;
    border-radius: 8px;
    background: linear-gradient(135deg, #1a365d 0%, #2d4a7c 100%);
    color: white;
    border: none;
    cursor: pointer;
    transition: all 0.3s ease;
    
    &:hover {
      transform: translateY(-2px);
      box-shadow: 0 4px 12px rgba(26, 54, 93, 0.4);
    }
  }
}

// ============================================
// 打印样式
// ============================================
@media print {
  #app-container {
    height: auto;
    background: white;
  }
}
</style>
