<template>
  <div class="setting-page">
    <el-tabs v-model="activeTab" type="border-card">
      <el-tab-pane label="酒店信息" name="hotel">
        <el-form :model="hotelForm" label-width="120px" class="setting-form">
          <el-form-item label="酒店名称">
            <el-input v-model="hotelForm.name" placeholder="请输入酒店名称" />
          </el-form-item>
          <el-form-item label="酒店地址">
            <el-input v-model="hotelForm.address" type="textarea" :rows="2" placeholder="请输入酒店地址" />
          </el-form-item>
          <el-form-item label="联系电话">
            <el-input v-model="hotelForm.phone" placeholder="请输入联系电话" />
          </el-form-item>
          <el-form-item label="电子邮箱">
            <el-input v-model="hotelForm.email" placeholder="请输入电子邮箱" />
          </el-form-item>
          <el-form-item label="酒店描述">
            <el-input v-model="hotelForm.description" type="textarea" :rows="3" placeholder="请输入酒店描述" />
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="handleSaveHotel">保存</el-button>
          </el-form-item>
        </el-form>
      </el-tab-pane>

      <el-tab-pane label="系统设置" name="system">
        <el-form :model="systemForm" label-width="120px" class="setting-form">
          <el-form-item label="系统名称">
            <el-input v-model="systemForm.systemName" placeholder="请输入系统名称" />
          </el-form-item>
          <el-form-item label="登录页标题">
            <el-input v-model="systemForm.loginTitle" placeholder="请输入登录页标题" />
          </el-form-item>
          <el-form-item label="Logo">
            <el-upload
              class="avatar-uploader"
              action="#"
              :show-file-list="false"
              :on-success="handleLogoSuccess"
            >
              <img v-if="systemForm.logo" :src="systemForm.logo" class="avatar" />
              <el-icon v-else class="avatar-uploader-icon"><Plus /></el-icon>
            </el-upload>
          </el-form-item>
          <el-form-item label="分页大小">
            <el-select v-model="systemForm.pageSize" style="width: 200px">
              <el-option label="10条/页" :value="10" />
              <el-option label="20条/页" :value="20" />
              <el-option label="50条/页" :value="50" />
              <el-option label="100条/页" :value="100" />
            </el-select>
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="handleSaveSystem">保存</el-button>
          </el-form-item>
        </el-form>
      </el-tab-pane>

      <el-tab-pane label="通知设置" name="notification">
        <el-form :model="notificationForm" label-width="120px" class="setting-form">
          <el-form-item label="邮件通知">
            <el-switch v-model="notificationForm.emailEnabled" />
          </el-form-item>
          <el-form-item label="短信通知">
            <el-switch v-model="notificationForm.smsEnabled" />
          </el-form-item>
          <el-form-item label="订单通知">
            <el-switch v-model="notificationForm.orderNotification" />
          </el-form-item>
          <el-form-item label="系统通知">
            <el-switch v-model="notificationForm.systemNotification" />
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="handleSaveNotification">保存</el-button>
          </el-form-item>
        </el-form>
      </el-tab-pane>
    </el-tabs>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import { ElMessage } from 'element-plus'

const activeTab = ref('hotel')

// 酒店信息表单
const hotelForm = reactive({
  name: '示例酒店',
  address: '北京市朝阳区建国路1号',
  phone: '010-12345678',
  email: 'contact@example.com',
  description: '这是一家示例酒店'
})

// 系统设置表单
const systemForm = reactive({
  systemName: '酒店管理系统',
  loginTitle: '酒店管理系统',
  logo: '',
  pageSize: 20
})

// 通知设置表单
const notificationForm = reactive({
  emailEnabled: true,
  smsEnabled: false,
  orderNotification: true,
  systemNotification: true
})

// Logo上传成功
const handleLogoSuccess = (res: any, file: any) => {
  systemForm.logo = URL.createObjectURL(file.raw)
}

// 保存酒店信息
const handleSaveHotel = () => {
  ElMessage.success('酒店信息保存成功')
}

// 保存系统设置
const handleSaveSystem = () => {
  ElMessage.success('系统设置保存成功')
}

// 保存通知设置
const handleSaveNotification = () => {
  ElMessage.success('通知设置保存成功')
}
</script>

<style scoped lang="scss">
.setting-page {
  .setting-form {
    max-width: 600px;
    padding: 24px;
  }

  .avatar-uploader {
    :deep(.el-upload) {
      border: 1px dashed var(--el-border-color);
      border-radius: 6px;
      cursor: pointer;
      position: relative;
      overflow: hidden;
      transition: var(--el-transition-duration-fast);

      &:hover {
        border-color: var(--el-color-primary);
      }
    }

    .avatar {
      width: 178px;
      height: 178px;
      display: block;
    }

    .avatar-uploader-icon {
      font-size: 28px;
      color: #8c939d;
      width: 178px;
      height: 178px;
      text-align: center;
      line-height: 178px;
    }
  }
}
</style>