<template>
  <div class="room-list-page">
    <!-- 页面标题 -->
    <div class="page-header">
      <h1 class="page-title font-luxury">房间管理</h1>
      <p class="page-subtitle">管理酒店房间信息</p>
    </div>
    
    <div class="divider-gold large"></div>

    <!-- 搜索表单 -->
    <div class="search-form">
      <el-form :model="searchForm" inline>
        <el-form-item label="房间号" class="form-item">
          <el-input 
            v-model="searchForm.keyword" 
            placeholder="请输入房间号" 
            clearable 
            class="search-input"
          />
        </el-form-item>
        <el-form-item label="房型" class="form-item">
          <el-select v-model="searchForm.roomTypeId" placeholder="全部房型" clearable class="search-select">
            <el-option
              v-for="type in roomTypes"
              :key="type.id"
              :label="type.name"
              :value="type.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="楼层" class="form-item">
          <el-select v-model="searchForm.floorId" placeholder="全部楼层" clearable class="search-select">
            <el-option
              v-for="floor in floors"
              :key="floor.id"
              :label="floor.name"
              :value="floor.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="状态" class="form-item">
          <el-select v-model="searchForm.status" placeholder="全部状态" clearable class="search-select">
            <el-option label="空闲" value="VACANT" />
            <el-option label="入住中" value="OCCUPIED" />
            <el-option label="待清洁" value="DIRTY" />
            <el-option label="维修中" value="MAINTENANCE" />
          </el-select>
        </el-form-item>
        <el-form-item class="form-item">
          <el-button type="primary" @click="handleSearch">
            <el-icon><Search /></el-icon>搜索
          </el-button>
          <el-button @click="handleReset">
            <el-icon><RefreshRight /></el-icon>重置
          </el-button>
        </el-form-item>
      </el-form>
    </div>

    <!-- 操作栏 -->
    <div class="table-operations">
      <div class="left">
        <el-button type="primary" @click="handleAdd">
          <el-icon><Plus /></el-icon>新增房间
        </el-button>
        <el-button @click="handleBatchDelete" :disabled="!selectedRooms.length">
          <el-icon><Delete /></el-icon>批量删除
        </el-button>
      </div>
      <div class="right">
        <el-button @click="handleRefresh">
          <el-icon><Refresh /></el-icon>刷新
        </el-button>
      </div>
    </div>

    <!-- 数据表格 -->
    <div class="table-container">
      <el-table
        :data="roomList"
        stripe
        v-loading="loading"
        @selection-change="handleSelectionChange"
        class="room-table"
      >
        <el-table-column type="selection" width="55" />
        <el-table-column prop="roomNumber" label="房间号" width="140">
          <template #default="{ row }">
            <span class="room-number font-luxury">{{ row.roomNumber }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="roomType.name" label="房型" width="150" />
        <el-table-column prop="floor.name" label="楼层" width="120" />
        <el-table-column prop="roomType.basePrice" label="基础价格" width="150">
          <template #default="{ row }">
            <span class="room-price font-luxury">¥{{ row.roomType?.basePrice }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="roomType.capacity" label="容纳人数" width="120">
          <template #default="{ row }">
            <div class="capacity-cell">
              <el-icon><User /></el-icon>
              <span>{{ row.roomType?.capacity }} 人</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="150">
          <template #default="{ row }">
            <span :class="['status-tag', row.status.toLowerCase()]">
              {{ RoomStatusMap[row.status as RoomStatus]?.label || row.status }}
            </span>
          </template>
        </el-table-column>
        <el-table-column prop="description" label="描述" show-overflow-tooltip />
        <el-table-column label="操作" width="220" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link @click="handleEdit(row)">
              <el-icon><Edit /></el-icon>编辑
            </el-button>
            <el-button type="primary" link @click="handleStatus(row)">
              <el-icon><Operation /></el-icon>状态
            </el-button>
            <el-button type="danger" link @click="handleDelete(row)">
              <el-icon><Delete /></el-icon>删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <!-- 分页 -->
    <div class="pagination-container">
      <el-pagination
        v-model:current-page="pagination.page"
        v-model:page-size="pagination.pageSize"
        :page-sizes="[10, 20, 50, 100]"
        :total="pagination.total"
        layout="total, sizes, prev, pager, next, jumper"
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
      />
    </div>

    <!-- 新增/编辑对话框 -->
    <el-dialog
      v-model="dialogVisible"
      :title="isEdit ? '编辑房间' : '新增房间'"
      width="600px"
      class="room-dialog"
    >
      <el-form
        ref="formRef"
        :model="form"
        :rules="formRules"
        label-width="100px"
        class="room-form"
      >
        <el-form-item label="房间号" prop="roomNumber">
          <el-input v-model="form.roomNumber" placeholder="请输入房间号" />
        </el-form-item>
        <el-form-item label="房型" prop="roomTypeId">
          <el-select v-model="form.roomTypeId" placeholder="请选择房型" style="width: 100%">
            <el-option
              v-for="type in roomTypes"
              :key="type.id"
              :label="type.name"
              :value="type.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="楼层" prop="floorId">
          <el-select v-model="form.floorId" placeholder="请选择楼层" style="width: 100%">
            <el-option
              v-for="floor in floors"
              :key="floor.id"
              :label="floor.name"
              :value="floor.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="状态" prop="status">
          <el-select v-model="form.status" placeholder="请选择状态" style="width: 100%">
            <el-option label="空闲" value="VACANT" />
            <el-option label="入住中" value="OCCUPIED" />
            <el-option label="待清洁" value="DIRTY" />
            <el-option label="维修中" value="MAINTENANCE" />
          </el-select>
        </el-form-item>
        <el-form-item label="描述" prop="description">
          <el-input
            v-model="form.description"
            type="textarea"
            :rows="3"
            placeholder="请输入房间描述"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit" :loading="submitLoading">确定</el-button>
      </template>
    </el-dialog>

    <!-- 状态变更对话框 -->
    <el-dialog
      v-model="statusDialogVisible"
      title="变更房间状态"
      width="450px"
      class="status-dialog"
    >
      <el-form :model="statusForm" label-width="80px" class="status-form">
        <el-form-item label="新状态">
          <el-select v-model="statusForm.status" placeholder="请选择状态" style="width: 100%">
            <el-option label="空闲" value="VACANT" />
            <el-option label="入住中" value="OCCUPIED" />
            <el-option label="待清洁" value="DIRTY" />
            <el-option label="维修中" value="MAINTENANCE" />
          </el-select>
        </el-form-item>
        <el-form-item label="备注">
          <el-input
            v-model="statusForm.notes"
            type="textarea"
            :rows="3"
            placeholder="请输入备注"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="statusDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleStatusSubmit" :loading="statusSubmitLoading">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { FormInstance, FormRules } from 'element-plus'
import { useRoomStore } from '@/stores/modules/room'
import type { Room, RoomType, Floor } from '@/types/models'
import { RoomStatus, RoomStatusMap } from '@/types/index'

const roomStore = useRoomStore()

// 搜索表单
const searchForm = reactive({
  keyword: '',
  roomTypeId: undefined as number | undefined,
  floorId: undefined as number | undefined,
  status: ''
})

// 分页
const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0
})

// 数据
const roomList = ref<Room[]>([])
const roomTypes = ref<RoomType[]>([])
const floors = ref<Floor[]>([])
const loading = ref(false)
const selectedRooms = ref<Room[]>([])

// 对话框
const dialogVisible = ref(false)
const isEdit = ref(false)
const formRef = ref<FormInstance>()
const form = reactive({
  id: 0,
  roomNumber: '',
  roomTypeId: undefined as number | undefined,
  floorId: undefined as number | undefined,
  status: 'VACANT',
  description: ''
})

const formRules: FormRules = {
  roomNumber: [{ required: true, message: '请输入房间号', trigger: 'blur' }],
  roomTypeId: [{ required: true, message: '请选择房型', trigger: 'change' }],
  floorId: [{ required: true, message: '请选择楼层', trigger: 'change' }],
  status: [{ required: true, message: '请选择状态', trigger: 'change' }]
}

const submitLoading = ref(false)

// 状态对话框
const statusDialogVisible = ref(false)
const statusForm = reactive({
  roomId: 0,
  status: '',
  notes: ''
})
const statusSubmitLoading = ref(false)

// 获取房间列表
const getList = async () => {
  loading.value = true
  try {
    const res = await roomStore.getRoomList({
      page: pagination.page,
      pageSize: pagination.pageSize,
      ...searchForm
    })
    roomList.value = res.list
    pagination.total = res.total
  } finally {
    loading.value = false
  }
}

// 获取房型和楼层
const getOptions = async () => {
  const [typeRes, floorRes] = await Promise.all([
    roomStore.getRoomTypeList(),
    roomStore.getFloorList()
  ])
  roomTypes.value = typeRes.list
  floors.value = floorRes.list
}

// 搜索
const handleSearch = () => {
  pagination.page = 1
  getList()
}

// 重置
const handleReset = () => {
  searchForm.keyword = ''
  searchForm.roomTypeId = undefined
  searchForm.floorId = undefined
  searchForm.status = ''
  handleSearch()
}

// 刷新
const handleRefresh = () => {
  getList()
}

// 选择变化
const handleSelectionChange = (selection: Room[]) => {
  selectedRooms.value = selection
}

// 新增
const handleAdd = () => {
  isEdit.value = false
  form.id = 0
  form.roomNumber = ''
  form.roomTypeId = undefined
  form.floorId = undefined
  form.status = 'VACANT'
  form.description = ''
  dialogVisible.value = true
}

// 编辑
const handleEdit = (row: Room) => {
  isEdit.value = true
  form.id = row.id
  form.roomNumber = row.roomNumber
  form.roomTypeId = row.roomTypeId
  form.floorId = row.floorId
  form.status = row.status
  form.description = row.description || ''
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
          await roomStore.updateRoom(form.id, form)
          ElMessage.success('更新成功')
        } else {
          await roomStore.createRoom(form)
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
const handleDelete = async (row: Room) => {
  try {
    await ElMessageBox.confirm('确定要删除该房间吗？', '提示', {
      type: 'warning'
    })
    await roomStore.deleteRoom(row.id)
    ElMessage.success('删除成功')
    getList()
  } catch {
    // 取消删除
  }
}

// 批量删除
const handleBatchDelete = async () => {
  try {
    await ElMessageBox.confirm(`确定要删除选中的 ${selectedRooms.value.length} 个房间吗？`, '提示', {
      type: 'warning'
    })
    await Promise.all(selectedRooms.value.map(room => roomStore.deleteRoom(room.id)))
    ElMessage.success('批量删除成功')
    getList()
  } catch {
    // 取消删除
  }
}

// 状态变更
const handleStatus = (row: Room) => {
  statusForm.roomId = row.id
  statusForm.status = row.status
  statusForm.notes = ''
  statusDialogVisible.value = true
}

// 提交状态变更
const handleStatusSubmit = async () => {
  statusSubmitLoading.value = true
  try {
    await roomStore.updateRoomStatus(statusForm.roomId, {
      status: statusForm.status,
      notes: statusForm.notes
    })
    ElMessage.success('状态更新成功')
    statusDialogVisible.value = false
    getList()
  } finally {
    statusSubmitLoading.value = false
  }
}

// 分页变化
const handleSizeChange = (val: number) => {
  pagination.pageSize = val
  getList()
}

const handleCurrentChange = (val: number) => {
  pagination.page = val
  getList()
}

onMounted(() => {
  getList()
  getOptions()
})
</script>

<style scoped lang="scss">
.room-list-page {
  // ============================================
  // 页面标题
  // ============================================
  .page-header {
    margin-bottom: 8px;
    
    .page-title {
      font-size: 32px;
      color: var(--primary-dark);
      margin-bottom: 8px;
    }
    
    .page-subtitle {
      color: var(--text-light);
      font-size: 14px;
    }
  }

  // ============================================
  // 搜索表单美化
  // ============================================
  .search-form {
    :deep(.el-form-item) {
      margin-bottom: 0;
      margin-right: 20px;
    }
    
    .form-item {
      :deep(.el-form-item__label) {
        font-weight: 500;
        color: var(--text-dark);
      }
    }
    
    .search-input {
      width: 180px;
    }
    
    .search-select {
      width: 160px;
    }
  }

  // ============================================
  // 表格容器
  // ============================================
  .table-container {
    background: var(--bg-white);
    border-radius: var(--border-radius-lg);
    padding: 24px;
    border: var(--border-gold);
    overflow: hidden;
  }

  .room-table {
    .room-number {
      font-weight: 700;
      color: var(--primary-blue);
      font-size: 16px;
    }
    
    .room-price {
      color: var(--accent-gold);
      font-size: 15px;
    }
    
    .capacity-cell {
      display: flex;
      align-items: center;
      gap: 6px;
      color: var(--text-light);
      
      .el-icon {
        color: var(--accent-gold);
      }
    }
  }

  // ============================================
  // 分页容器
  // ============================================
  .pagination-container {
    display: flex;
    justify-content: flex-end;
    margin-top: 24px;
    padding: 16px 24px;
    background: var(--bg-white);
    border-radius: var(--border-radius-lg);
    border: var(--border-gold);
  }

  // ============================================
  // 对话框样式
  // ============================================
  :deep(.room-dialog),
  :deep(.status-dialog) {
    .el-dialog {
      border-radius: var(--border-radius-xl);
    }
  }
}

// ============================================
// 响应式设计
// ============================================
@media (max-width: 768px) {
  .room-list-page {
    .search-form {
      .form-item {
        margin-bottom: 16px;
        width: 100%;
      }
      
      .search-input,
      .search-select {
        width: 100%;
      }
    }
    
    .pagination-container {
      justify-content: center;
    }
  }
}
</style>
