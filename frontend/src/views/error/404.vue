<template>
  <div class="error-page">
    <div class="error-content">
      <div class="error-illustration">
        <el-icon class="error-icon"><Warning /></el-icon>
      </div>
      <div class="error-code">404</div>
      <div class="error-title">页面不存在</div>
      <div class="error-desc">
        抱歉，您访问的页面不存在或已被移除<br>
        <span class="error-path" v-if="currentPath">路径: {{ currentPath }}</span>
      </div>
      <div class="error-actions">
        <el-button type="primary" size="large" @click="goHome">
          <el-icon><HomeFilled /></el-icon>
          返回首页
        </el-button>
        <el-button size="large" @click="goBack">
          <el-icon><ArrowLeft /></el-icon>
          返回上一页
        </el-button>
      </div>
      <div class="error-help">
        <p>如果您认为这是一个错误，请尝试以下操作：</p>
        <ul>
          <li>检查URL地址是否正确</li>
          <li>清除浏览器缓存后重试</li>
          <li>联系管理员获取帮助</li>
        </ul>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'

const route = useRoute()
const router = useRouter()
const currentPath = ref('')

onMounted(() => {
  currentPath.value = route.path
  console.warn('[404 Error] 用户访问了不存在的路径:', route.path)
})

const goHome = () => {
  router.push('/')
}

const goBack = () => {
  router.back()
}
</script>

<style scoped lang="scss">
.error-page {
  width: 100%;
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
  padding: 20px;

  .error-content {
    text-align: center;
    background: white;
    padding: 60px 80px;
    border-radius: 16px;
    box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
    max-width: 600px;
    width: 100%;

    .error-illustration {
      margin-bottom: 24px;

      .error-icon {
        font-size: 80px;
        color: #f56c6c;
      }
    }

    .error-code {
      font-size: 100px;
      font-weight: 700;
      color: #1890ff;
      line-height: 1;
      margin-bottom: 16px;
      text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.1);
    }

    .error-title {
      font-size: 28px;
      font-weight: 600;
      color: #262626;
      margin-bottom: 16px;
    }

    .error-desc {
      font-size: 16px;
      color: #8c8c8c;
      margin-bottom: 32px;
      line-height: 1.6;

      .error-path {
        display: inline-block;
        margin-top: 8px;
        padding: 4px 12px;
        background: #f5f5f5;
        border-radius: 4px;
        font-family: monospace;
        font-size: 14px;
        color: #595959;
      }
    }

    .error-actions {
      display: flex;
      gap: 16px;
      justify-content: center;
      margin-bottom: 32px;

      .el-button {
        padding: 12px 24px;
        font-size: 16px;

        .el-icon {
          margin-right: 8px;
        }
      }
    }

    .error-help {
      text-align: left;
      padding: 20px;
      background: #f6ffed;
      border: 1px solid #b7eb8f;
      border-radius: 8px;

      p {
        font-size: 14px;
        font-weight: 500;
        color: #52c41a;
        margin-bottom: 12px;
      }

      ul {
        margin: 0;
        padding-left: 20px;

        li {
          font-size: 13px;
          color: #595959;
          margin-bottom: 8px;

          &:last-child {
            margin-bottom: 0;
          }
        }
      }
    }
  }
}

// 响应式适配
@media (max-width: 768px) {
  .error-page {
    .error-content {
      padding: 40px 24px;

      .error-code {
        font-size: 72px;
      }

      .error-title {
        font-size: 22px;
      }

      .error-actions {
        flex-direction: column;

        .el-button {
          width: 100%;
        }
      }
    }
  }
}
</style>
