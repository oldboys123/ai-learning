<template>
  <div class="room-status-page">
    <!-- 房态概览 -->
    <el-row :gutter="24" class="overview-row">
      <el-col :xs="24" :sm="12" :lg="6">
        <div class="status-overview-card vacant">
          <div class="status-icon">
            <el-icon><CircleCheck /></el-icon>
          </div>
          <div class="status-info">
            <div class="status-count">{{ overview.vacant }}</div>
            <div class="status-label">空闲房间</div>
          </div>
        </div>
      </el-col>
      <el-col :xs="24" :sm="12" :lg="6">
        <div class="status-overview-card occupied">
          <div class="status-icon">
            <el-icon><User /></el-icon>
          </div>
          <div class="status-info">
            <div class="status-count">{{ overview.occupied }}</div>
            <div class="status-label">入住中</div>
          </div>
        </div>
      </el-col>
      <el-col :xs="24" :sm="12" :lg="6">
        <div class="status-overview-card dirty">
          <div class="status-icon">
            <el-icon><Brush /></el-icon>
          </div>
          <div class="status-info">
            <div class="status-count">{{ overview.dirty }}</div>
            <div class="status-label">待清洁</div>
          </div>
        </div>
      </el-col>
      <el-col :xs="24" :sm="12" :lg="6">
        <div class="status-overview-card maintenance">
          <div class="status-icon">
            <el-icon><Tools /></el-icon>
          </div>
          <div class="status-info">
            <div class="status-count">{{ overview.maintenance }}</div>
            <div class="status-label">维修中</div>
          </div>
        </div>
      </el-col>
    </el-row>

    <!-- 房态图 -->
    <div class="room-status-chart card">
      <div class="chart-header">
        <h3>房态图</h3>
        <div class="chart-filters">
          <el-radio-group v-model="viewMode" size="small">
            <el-radio-button value="floor">按楼层</el-radio-button>
            <el-radio-button value="type">按房型</el-radio-button>
          </el-radio-group>
          <el-date-picker
            v-model="selectedDate"
            type="date"
            placeholder="选择日期"
            size="small"
            style="width: 150px; margin-left: 16px;"
          />
        </div>
      </div>

      <!-- 按楼层展示 -->
      <div v-if="viewMode === 'floor'" class="floor-view">
        <div v-for="floor in floors" :key="floor.id" class="floor-section">
          <div class="floor-title">{{ floor.name }}</div>
          <div class="room-grid">
            <div
              v-for="room in getRoomsByFloor(floor.id)"
              :key="room.id"
              :class="['room-card', room.status.toLowerCase()]"
              @click="handleRoomClick(room)"
            >
              <div class="room-status-dot" :class="room.status.toLowerCase()"></div>
              <div class="room-number">{{ room.roomNumber }}</div>
              <div class="room-type">{{ room.roomType?.name }}</div>
              <div class="room-price">¥{{ room.roomType?.basePrice }}</div>
              <div class="room-customer" v-if="room.status === 'OCCUPIED'">
                {{ room.customerName || '已入住' }}
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 按房型展示 -->
      <div v-else class="type-view">
        <div v-for="type in roomTypes" :key="type.id" class="type-section">
          <div class="type-title">
            {{ type.name }}
            <span class="type-price">¥{{ type.basePrice }}/晚</span>
          </div>
          <div class="room-grid">
            <div
              v-for="room in getRoomsByType(type.id)"
              :key="room.id"
              :class="['room-card', room.status.toLowerCase()]"
              @click="handleRoomClick(room)"
            >
              <div class="room-status-dot" :class="room.status.toLowerCase()"></div>
              <div class="room-number">{{ room.roomNumber }}</div>
              <div class="room-floor">{{ room.floor?.name }}</div>
              <div class="room-customer" v-if="room.status === 'OCCUPIED'">
                {{ room.customerName || '已入住' }}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 图例 -->
    <div class="status-legend">
      <div class="legend-item">
        <span class="legend-dot vacant"></span>
        <span class="legend-label">空闲</span>
      </div>
      <div class="legend-item">
        <span class="legend-dot occupied"></span>
        <span class="legend-label">入住中</span>
      </div>
      <div class="legend-item">
        <span class="legend-dot dirty"></span>
        <span class="legend-label">待清洁</span>
      </div>
      <div class="legend-item">
        <span class="legend-dot maintenance"></span>
        <span class="legend-label">维修中</span>
      </div>
    </div>

    <!-- 房间详情对话框 -->
    <el-dialog
      v-model="detailVisible"
      title="房间详情"
      width="500px"
    >
      <div v-if="selectedRoom" class="room-detail">
        <div class="detail-header">
          <h2>{{ selectedRoom.roomNumber }}</h2>
          <el-tag :type="getStatusType(selectedRoom.status)">
            {{ RoomStatusMap[selectedRoom.status as RoomStatus]?.label }}
          </el-tag>
        </div>
        <el-descriptions :column="1" border>
          <el-descriptions-item label="房型">{{ selectedRoom.roomType?.name }}</el-descriptions-item>
          <el-descriptions-item label="楼层">{{ selectedRoom.floor?.name }}</el-descriptions-item>
          <el-descriptions-item label="价格">¥{{ selectedRoom.roomType?.basePrice }}/晚</el-descriptions-item>
          <el-descriptions-item label="容纳人数">{{ selectedRoom.roomType?.capacity }}人</el-descriptions-item>
          <el-descriptions-item label="床型">{{ selectedRoom.roomType?.bedType }}</el-descriptions-item>
          <el-descriptions-item label="面积">{{ selectedRoom.roomType?.area }}m²</el-descriptions-item>
          <el-descriptions-item label="描述">{{ selectedRoom.description || '-' }}</el-descriptions-item>
        </el-descriptions>
      </div>
      <template #footer>
        <el-button @click="detailVisible = false">关闭</el-button>
        <el-button type="primary" @click="handleCreateOrder">创建订单</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useRoomStore } from '@/stores/modules/room'
import type { Room, RoomType, Floor, RoomStatusOverview } from '@/types/models'
import { RoomStatus, RoomStatusMap } from '@/types/index'

const router = useRouter()
const roomStore = useRoomStore()

// 视图模式
const viewMode = ref('floor')
const selectedDate = ref(new Date())

// 数据
const rooms = ref<Room[]>([])
const roomTypes = ref<RoomType[]>([])
const floors = ref<Floor[]>([])
const overview = reactive<RoomStatusOverview>({
  vacant: 0,
  occupied: 0,
  dirty: 0,
  maintenance: 0,
  total: 0
})

// 详情对话框
const detailVisible = ref(false)
const selectedRoom = ref<Room | null>(null)

// 获取状态类型
const getStatusType = (status: string) => {
  const typeMap: Record<string, string> = {
    'VACANT': 'success',
    'OCCUPIED': 'primary',
    'DIRTY': 'warning',
    'MAINTENANCE': 'danger'
  }
  return typeMap[status] || 'info'
}

// 按楼层获取房间
const getRoomsByFloor = (floorId: number) => {
  return rooms.value.filter(room => room.floorId === floorId)
}

// 按房型获取房间
const getRoomsByType = (typeId: number) => {
  return rooms.value.filter(room => room.roomTypeId === typeId)
}

// 获取数据
const getData = async () => {
  const [roomRes, typeRes, floorRes, overviewRes] = await Promise.all([
    roomStore.getRoomList({ page: 1, pageSize: 1000 }),
    roomStore.getRoomTypeList(),
    roomStore.getFloorList(),
    roomStore.getRoomStatusOverview()
  ])
  
  rooms.value = roomRes.list
  roomTypes.value = typeRes.list
  floors.value = floorRes.list
  Object.assign(overview, overviewRes)
}

// 房间点击
const handleRoomClick = (room: Room) => {
  selectedRoom.value = room
  detailVisible.value = true
}

// 创建订单
const handleCreateOrder = () => {
  if (selectedRoom.value) {
    router.push({
      path: '/order/create',
      query: { roomId: selectedRoom.value.id }
    })
  }
}

onMounted(() => {
  getData()
})
</script>

<style scoped lang="scss">
.room-status-page {
  .overview-row {
    margin-bottom: 24px;

    .status-overview-card {
      display: flex;
      align-items: center;
      padding: 24px;
      border-radius: 8px;
      background: #fff;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);

      &.vacant {
        border-left: 4px solid #52c41a;
        .status-icon { background: rgba(82, 196, 26, 0.1); color: #52c41a; }
      }
      &.occupied {
        border-left: 4px solid #1890ff;
        .status-icon { background: rgba(24, 144, 255, 0.1); color: #1890ff; }
      }
      &.dirty {
        border-left: 4px solid #faad14;
        .status-icon { background: rgba(250, 173, 20, 0.1); color: #faad14; }
      }
      &.maintenance {
        border-left: 4px solid #f5222d;
        .status-icon { background: rgba(245, 34, 45, 0.1); color: #f5222d; }
      }

      .status-icon {
        width: 56px;
        height: 56px;
        border-radius: 8px;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 28px;
        margin-right: 16px;
      }

      .status-info {
        .status-count {
          font-size: 32px;
          font-weight: 600;
          color: #262626;
          line-height: 1;
        }
        .status-label {
          font-size: 14px;
          color: #8c8c8c;
          margin-top: 4px;
        }
      }
    }
  }

  .room-status-chart {
    .chart-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 24px;

      h3 {
        font-size: 18px;
        font-weight: 600;
        color: #262626;
      }

      .chart-filters {
        display: flex;
        align-items: center;
      }
    }

    .floor-section, .type-section {
      margin-bottom: 24px;

      .floor-title, .type-title {
        font-size: 16px;
        font-weight: 600;
        color: #262626;
        margin-bottom: 16px;
        padding-bottom: 8px;
        border-bottom: 1px solid #f0f0f0;

        .type-price {
          font-size: 14px;
          font-weight: normal;
          color: #f5222d;
          margin-left: 8px;
        }
      }
    }

    .room-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
      gap: 16px;

      .room-card {
        position: relative;
        padding: 16px;
        border-radius: 8px;
        background: #fff;
        border: 2px solid #f0f0f0;
        cursor: pointer;
        transition: all 0.3s ease;

        &:hover {
          box-shadow: 0 4px 16px rgba(0, 0, 0, 0.12);
          transform: translateY(-2px);
        }

        &.vacant {
          border-color: #52c41a;
          background: rgba(82, 196, 26, 0.05);
        }
        &.occupied {
          border-color: #1890ff;
          background: rgba(24, 144, 255, 0.05);
        }
        &.dirty {
          border-color: #faad14;
          background: rgba(250, 173, 20, 0.05);
        }
        &.maintenance {
          border-color: #f5222d;
          background: rgba(245, 34, 45, 0.05);
        }

        .room-status-dot {
          position: absolute;
          top: 8px;
          right: 8px;
          width: 8px;
          height: 8px;
          border-radius: 50%;

          &.vacant { background: #52c41a; }
          &.occupied { background: #1890ff; }
          &.dirty { background: #faad14; }
          &.maintenance { background: #f5222d; }
        }

        .room-number {
          font-size: 18px;
          font-weight: 600;
          color: #262626;
          margin-bottom: 4px;
        }

        .room-type, .room-floor {
          font-size: 12px;
          color: #8c8c8c;
          margin-bottom: 2px;
        }

        .room-price {
          font-size: 14px;
          color: #f5222d;
          font-weight: 500;
        }

        .room-customer {
          font-size: 12px;
          color: #1890ff;
          margin-top: 4px;
        }
      }
    }
  }

  .status-legend {
    display: flex;
    justify-content: center;
    gap: 32px;
    margin-top: 24px;
    padding: 16px;
    background: #fff;
    border-radius: 8px;

    .legend-item {
      display: flex;
      align-items: center;
      gap: 8px;

      .legend-dot {
        width: 12px;
        height: 12px;
        border-radius: 50%;

        &.vacant { background: #52c41a; }
        &.occupied { background: #1890ff; }
        &.dirty { background: #faad14; }
        &.maintenance { background: #f5222d; }
      }

      .legend-label {
        font-size: 14px;
        color: #595959;
      }
    }
  }

  .room-detail {
    .detail-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 24px;

      h2 {
        font-size: 24px;
        font-weight: 600;
        color: #262626;
      }
    }
  }
}
</style>