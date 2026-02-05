<template>
  <div class="login-page">
    <div class="login-container">
      <div class="login-left">
        <div class="login-bg">
          <div class="login-bg-content">
            <h1>酒店管理系统</h1>
            <p>智能化、高效化的酒店管理解决方案</p>
            <div class="features">
              <div class="feature-item">
                <el-icon><House /></el-icon>
                <span>房态管理</span>
              </div>
              <div class="feature-item">
                <el-icon><Document /></el-icon>
                <span>订单管理</span>
              </div>
              <div class="feature-item">
                <el-icon><User /></el-icon>
                <span>客户管理</span>
              </div>
              <div class="feature-item">
                <el-icon><Money /></el-icon>
                <span>财务管理</span>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <div class="login-right">
        <div class="login-form-container">
          <div class="login-header">
            <h2>欢迎登录</h2>
            <p>请使用您的账号密码登录系统</p>
          </div>
          
          <el-form
            ref="loginFormRef"
            :model="loginForm"
            :rules="loginRules"
            class="login-form"
            @keyup.enter="handleLogin"
          >
            <el-form-item prop="username">
              <el-input
                v-model="loginForm.username"
                placeholder="请输入用户名"
                size="large"
                :prefix-icon="User"
                clearable
              />
            </el-form-item>
            
            <el-form-item prop="password">
              <el-input
                v-model="loginForm.password"
                type="password"
                placeholder="请输入密码"
                size="large"
                :prefix-icon="Lock"
                show-password
                clearable
              />
            </el-form-item>
            
            <div class="login-options">
              <el-checkbox v-model="rememberMe">记住我</el-checkbox>
              <el-link type="primary" :underline="false">忘记密码？</el-link>
            </div>
            
            <el-form-item>
              <el-button
                type="primary"
                size="large"
                class="login-btn"
                :loading="loading"
                @click="handleLogin"
              >
                登 录
              </el-button>
            </el-form-item>
          </el-form>
          
          <div class="login-footer">
            <p>© 2025 酒店管理系统 版权所有</p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import type { FormInstance, FormRules } from 'element-plus'
import { useAuthStore } from '@/stores/modules/auth'

const router = useRouter()
const authStore = useAuthStore()

// 登录表单
const loginFormRef = ref<FormInstance>()
const loginForm = reactive({
  username: '',
  password: ''
})

// 记住我
const rememberMe = ref(false)

// 加载状态
const loading = ref(false)

// 表单验证规则
const loginRules: FormRules = {
  username: [
    { required: true, message: '请输入用户名', trigger: 'blur' },
    { min: 3, max: 20, message: '长度在 3 到 20 个字符', trigger: 'blur' }
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 6, max: 20, message: '长度在 6 到 20 个字符', trigger: 'blur' }
  ]
}

// 处理登录
const handleLogin = async () => {
  if (!loginFormRef.value) return
  
  await loginFormRef.value.validate(async (valid) => {
    if (valid) {
      loading.value = true
      try {
        await authStore.login({
          username: loginForm.username,
          password: loginForm.password
        })
        ElMessage.success('登录成功')
        // 延迟跳转，确保状态已更新
        setTimeout(() => {
          router.push('/dashboard')
        }, 100)
      } catch (error: any) {
        ElMessage.error(error.message || '登录失败')
      } finally {
        loading.value = false
      }
    }
  })
}
</script>

<style scoped lang="scss">
.login-page {
  width: 100%;
  height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);

  .login-container {
    display: flex;
    width: 1000px;
    height: 600px;
    background: #fff;
    border-radius: 16px;
    overflow: hidden;
    box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);

    .login-left {
      flex: 1;
      background: linear-gradient(135deg, #1890ff 0%, #096dd9 100%);
      display: flex;
      align-items: center;
      justify-content: center;
      color: #fff;

      .login-bg-content {
        text-align: center;
        padding: 40px;

        h1 {
          font-size: 36px;
          font-weight: 600;
          margin-bottom: 16px;
        }

        p {
          font-size: 16px;
          opacity: 0.9;
          margin-bottom: 40px;
        }

        .features {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 24px;

          .feature-item {
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 8px;
            padding: 16px;
            background: rgba(255, 255, 255, 0.1);
            border-radius: 8px;
            backdrop-filter: blur(10px);

            .el-icon {
              font-size: 24px;
            }

            span {
              font-size: 14px;
            }
          }
        }
      }
    }

    .login-right {
      width: 400px;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 40px;

      .login-form-container {
        width: 100%;

        .login-header {
          text-align: center;
          margin-bottom: 40px;

          h2 {
            font-size: 28px;
            font-weight: 600;
            color: #262626;
            margin-bottom: 8px;
          }

          p {
            font-size: 14px;
            color: #8c8c8c;
          }
        }

        .login-form {
          .el-input {
            :deep(.el-input__wrapper) {
              padding: 4px 15px;
            }
          }

          .login-options {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 24px;
          }

          .login-btn {
            width: 100%;
            height: 48px;
            font-size: 16px;
            font-weight: 500;
          }
        }

        .login-footer {
          text-align: center;
          margin-top: 40px;

          p {
            font-size: 12px;
            color: #bfbfbf;
          }
        }
      }
    }
  }
}

// 响应式
@media (max-width: 992px) {
  .login-page {
    .login-container {
      width: 100%;
      height: 100%;
      border-radius: 0;

      .login-left {
        display: none;
      }

      .login-right {
        width: 100%;
      }
    }
  }
}
</style>