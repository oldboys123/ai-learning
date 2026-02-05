<template>
  <div class="room-type-page">
    <!-- 操作栏 -->
    <div class="table-operations">
      <div class="left">
        <el-button type="primary" @click="handleAdd">
          <el-icon><Plus /></el-icon>新增房型
        </el-button>
      </div>
    </div>

    <!-- 房型卡片列表 -->
    <el-row :gutter="24">
      <el-col v-for="type in roomTypes" :key="type.id" :xs="24" :sm="12" :lg="8" :xl="6">
        <el-card class="room-type-card" shadow="hover">
          <div class="type-header">
            <h3>{{ type.name }}</h3>
            <el-tag :type="type.status === 1 ? 'success' : 'info'">
              {{ type.status === 1 ? '启用' : '禁用' }}
            </el-tag>
          </div>
          <div class="type-price">¥{{ type.basePrice }}<span>/晚</span></div>
          <div class="type-info">
            <div class="info-item">
              <el-icon><User /></el-icon>
              <span>{{ type.capacity }}人</span>
            </div>
            <div class="info-item">
              <el-icon><Bed /></el-icon>
              <span>{{ type.bedType }}</span>
            </div>
            <div class="info-item">
              <el-icon><FullScreen /></el-icon>
              <span>{{ type.area }}m²</span>
            </div>
          </div>
          <div class="type-amenities">
            <el-tag v-for="amenity in type.amenities" :key="amenity" size="small" effect="plain">
              {{ amenity }}
            </el-tag>
          </div>
          <div class="type-desc">{{ type.description || '暂无描述' }}</div>
          <div class="type-actions">
            <el-button type="primary" link @click="handleEdit(type)">编辑</el-button>
            <el-button type="danger" link @click="handleDelete(type)">删除</el-button>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 新增/编辑对话框 -->
    <el-dialog
      v-model="dialogVisible"
      :title="isEdit ? '编辑房型' : '新增房型'"
      width="600px"
    >
      <el-form :model="form" :rules="formRules" ref="formRef" label-width="100px">
        <el-form-item label="房型名称" prop="name">
          <el-input v-model="form.name" placeholder="请输入房型名称" />
        </el-form-item>
        <el-form-item label="基础价格" prop="basePrice">
          <el-input-number v-model="form.basePrice" :min="0" :precision="2" style="width: 100%" />
        </el-form-item>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="容纳人数" prop="capacity">
              <el-input-number v-model="form.capacity" :min="1" :max="10" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="面积" prop="area">
              <el-input-number v-model="form.area" :min="0" :precision="2" style="width: 100%" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="床型" prop="bedType">
          <el-select v-model="form.bedType" placeholder="请选择床型" style="width: 100%">
            <el-option label="大床" value="大床" />
            <el-option label="双床" value="双床" />
            <el-option label="单人床" value="单人床" />
            <el-option label="多床" value="多床" />
          </el-select>
        </el-form-item>
        <el-form-item label="设施配置">
          <el-select
            v-model="form.amenities"
            multiple
            placeholder="请选择设施"
            style="width: 100%"
          >
            <el-option label="免费WiFi" value="免费WiFi" />
            <el-option label="空调" value="空调" />
            <el-option label="电视" value="电视" />
            <el-option label="24小时热水" value="24小时热水" />
            <el-option label="独立卫浴" value="独立卫浴" />
            <el-option label="办公桌" value="办公桌" />
            <el-option label="迷你吧" value="迷你吧" />
            <el-option label="浴缸" value="浴缸" />
            <el-option label="景观阳台" value="景观阳台" />
          </el-select>
        </el-form-item>
        <el-form-item label="房型描述">
          <el-input
            v-model="form.description"
            type="textarea"
            :rows="3"
            placeholder="请输入房型描述"
          />
        </el-form-item>
        <el-form-item label="状态">
          <el-radio-group v-model="form.status">
            <el-radio :label="1">启用</el-radio>
            <el-radio :label="0">禁用</el-radio>
          </el-radio-group>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit" :loading="submitLoading">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { FormInstance, FormRules } from 'element-plus'
import { useRoomStore } from '@/stores/modules/room'
import type { RoomType } from '@/types/models'

const roomStore = useRoomStore()

// 数据
const roomTypes = ref<RoomType[]>([])
const loading = ref(false)

// 对话框
const dialogVisible = ref(false)
const isEdit = ref(false)
const formRef = ref<FormInstance>()
const form = reactive({
  id: 0,
  name: '',
  basePrice: 0,
  capacity: 2,
  bedType: '大床',
  area: 0,
  amenities: [] as string[],
  description: '',
  status: 1
})

const formRules: FormRules = {
  name: [{ required: true, message: '请输入房型名称', trigger: 'blur' }],
  basePrice: [{ required: true, message: '请输入基础价格', trigger: 'blur' }],
  capacity: [{ required: true, message: '请输入容纳人数', trigger: 'blur' }],
  bedType: [{ required: true, message: '请选择床型', trigger: 'change' }]
}

const submitLoading = ref(false)

// 获取列表
const getList = async () => {
  loading.value = true
  try {
    const res = await roomStore.getRoomTypeList()
    roomTypes.value = res.list
  } finally {
    loading.value = false
  }
}

// 新增
const handleAdd = () => {
  isEdit.value = false
  form.id = 0
  form.name = ''
  form.basePrice = 0
  form.capacity = 2
  form.bedType = '大床'
  form.area = 0
  form.amenities = []
  form.description = ''
  form.status = 1
  dialogVisible.value = true
}

// 编辑
const handleEdit = (row: RoomType) => {
  isEdit.value = true
  form.id = row.id
  form.name = row.name
  form.basePrice = row.basePrice
  form.capacity = row.capacity
  form.bedType = row.bedType
  form.area = row.area
  form.amenities = row.amenities || []
  form.description = row.description || ''
  form.status = row.status
  dialogVisible.value = true
}

// 提交
const handleSubmit = async () => {
  if (!formRef.value) return
  
  await formRef.value.validate(async (valid) => {
    if (valid) {
      submitLoading.value = true
      try {
        if (isEdit.value) {
          await roomStore.updateRoomType(form.id, form)
          ElMessage.success('更新成功')
        } else {
          await roomStore.createRoomType(form)
          ElMessage.success('创建成功')
        }
        dialogVisible.value = false
        getList()
      } finally {
        submitLoading.value = false
      }
    }
  })
}

// 删除
const handleDelete = async (row: RoomType) => {
  try {
    await ElMessageBox.confirm('确定要删除该房型吗？', '提示', { type: 'warning' })
    await roomStore.deleteRoomType(row.id)
    ElMessage.success('删除成功')
    getList()
  } catch {}
}

onMounted(() => {
  getList()
})
</script>

<style scoped lang="scss">
.room-type-page {
  .room-type-card {
    margin-bottom: 24px;

    .type-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 16px;

      h3 {
        font-size: 18px;
        font-weight: 600;
        color: #262626;
        margin: 0;
      }
    }

    .type-price {
      font-size: 28px;
      font-weight: 600;
      color: #f5222d;
      margin-bottom: 16px;

      span {
        font-size: 14px;
        font-weight: normal;
        color: #8c8c8c;
      }
    }

    .type-info {
      display: flex;
      gap: 16px;
      margin-bottom: 16px;

      .info-item {
        display: flex;
        align-items: center;
        gap: 4px;
        font-size: 14px;
        color: #595959;

        .el-icon {
          color: #8c8c8c;
        }
      }
    }

    .type-amenities {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      margin-bottom: 16px;
    }

    .type-desc {
      font-size: 14px;
      color: #8c8c8c;
      margin-bottom: 16px;
      min-height: 40px;
    }

    .type-actions {
      display: flex;
      justify-content: flex-end;
      gap: 8px;
      padding-top: 16px;
      border-top: 1px solid #f0f0f0;
    }
  }
}
</style>