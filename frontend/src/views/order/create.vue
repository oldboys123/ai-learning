<template>
  <div class="order-create-page">
    <el-card class="create-card">
      <template #header>
        <div class="card-header">
          <h2>创建订单</h2>
        </div>
      </template>

      <el-steps :active="activeStep" finish-status="success" simple>
        <el-step title="选择客户" />
        <el-step title="选择房间" />
        <el-step title="确认信息" />
      </el-steps>

      <!-- 步骤1：选择客户 -->
      <div v-if="activeStep === 0" class="step-content">
        <div class="step-title">选择客户</div>
        <div class="search-customer">
          <el-input
            v-model="customerSearch"
            placeholder="搜索客户姓名、手机号或身份证号"
            clearable
            @keyup.enter="searchCustomers"
          >
            <template #append>
              <el-button @click="searchCustomers">
                <el-icon><Search /></el-icon>
              </el-button>
            </template>
          </el-input>
          <el-button type="primary" @click="showAddCustomer = true">
            <el-icon><Plus /></el-icon>新增客户
          </el-button>
        </div>

        <el-table :data="customerList" stripe v-loading="customerLoading" @row-click="selectCustomer">
          <el-table-column prop="customerNumber" label="客户编号" width="150" />
          <el-table-column prop="fullName" label="姓名" width="120" />
          <el-table-column prop="phone" label="手机号" width="150" />
          <el-table-column prop="idCard" label="身份证号" width="180" />
          <el-table-column prop="customerType" label="客户类型">
            <template #default="{ row }">
              <el-tag>{{ CustomerTypeMap[row.customerType] }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="100">
            <template #default="{ row }">
              <el-button type="primary" link @click.stop="selectCustomer(row)">选择</el-button>
            </template>
          </el-table-column>
        </el-table>
      </div>

      <!-- 步骤2：选择房间 -->
      <div v-if="activeStep === 1" class="step-content">
        <div class="step-title">选择房间</div>
        
        <!-- 日期选择 -->
        <div class="date-selection">
          <el-form :inline="true">
            <el-form-item label="入住日期">
              <el-date-picker
                v-model="orderForm.checkInDate"
                type="date"
                placeholder="选择入住日期"
                :disabled-date="disabledCheckInDate"
                value-format="YYYY-MM-DD"
              />
            </el-form-item>
            <el-form-item label="退房日期">
              <el-date-picker
                v-model="orderForm.checkOutDate"
                type="date"
                placeholder="选择退房日期"
                :disabled-date="disabledCheckOutDate"
                value-format="YYYY-MM-DD"
              />
            </el-form-item>
            <el-form-item label="入住人数">
              <el-input-number v-model="orderForm.adultsCount" :min="1" :max="10" />
            </el-form-item>
          </el-form>
        </div>

        <!-- 房型选择 -->
        <div class="room-type-selection">
          <div class="section-title">选择房型</div>
          <div class="room-type-list">
            <div
              v-for="type in roomTypes"
              :key="type.id"
              :class="['room-type-card', { selected: selectedRoomType?.id === type.id }]"
              @click="selectRoomType(type)"
            >
              <div class="type-name">{{ type.name }}</div>
              <div class="type-info">
                <span>{{ type.bedType }}</span>
                <span>·</span>
                <span>{{ type.capacity }}人</span>
                <span>·</span>
                <span>{{ type.area }}m²</span>
              </div>
              <div class="type-price">¥{{ type.basePrice }}<span>/晚</span></div>
              <div class="type-amenities">
                <el-tag v-for="amenity in type.amenities?.slice(0, 3)" :key="amenity" size="small">
                  {{ amenity }}
                </el-tag>
              </div>
            </div>
          </div>
        </div>

        <!-- 房间选择 -->
        <div v-if="selectedRoomType" class="room-selection">
          <div class="section-title">选择房间</div>
          <div class="room-list">
            <el-checkbox-group v-model="selectedRooms">
              <el-checkbox-button
                v-for="room in availableRooms"
                :key="room.id"
                :label="room.id"
                :disabled="room.status !== 'VACANT'"
              >
                {{ room.roomNumber }}
                <div class="room-status">{{ RoomStatusMap[room.status as RoomStatus]?.label }}</div>
              </el-checkbox-button>
            </el-checkbox-group>
          </div>
        </div>
      </div>

      <!-- 步骤3：确认信息 -->
      <div v-if="activeStep === 2" class="step-content">
        <div class="step-title">确认订单信息</div>
        
        <el-descriptions :column="2" border>
          <el-descriptions-item label="客户">{{ selectedCustomer?.fullName }}</el-descriptions-item>
          <el-descriptions-item label="手机号">{{ selectedCustomer?.phone }}</el-descriptions-item>
          <el-descriptions-item label="入住日期">{{ orderForm.checkInDate }}</el-descriptions-item>
          <el-descriptions-item label="退房日期">{{ orderForm.checkOutDate }}</el-descriptions-item>
          <el-descriptions-item label="入住天数">{{ stayDays }}天</el-descriptions-item>
          <el-descriptions-item label="入住人数">{{ orderForm.adultsCount }}人</el-descriptions-item>
          <el-descriptions-item label="房型">{{ selectedRoomType?.name }}</el-descriptions-item>
          <el-descriptions-item label="房间号">
            {{ selectedRoomNumbers.join(', ') }}
          </el-descriptions-item>
        </el-descriptions>

        <div class="order-summary">
          <div class="summary-title">费用明细</div>
          <div class="summary-item">
            <span>房费 ({{ stayDays }}晚 × {{ selectedRooms.length }}间)</span>
            <span class="price">¥{{ roomTotal }}</span>
          </div>
          <div class="summary-item total">
            <span>订单总额</span>
            <span class="price">¥{{ orderTotal }}</span>
          </div>
        </div>

        <el-form :model="orderForm" label-width="100px">
          <el-form-item label="特殊要求">
            <el-input
              v-model="orderForm.specialRequests"
              type="textarea"
              :rows="3"
              placeholder="请输入特殊要求（如：需要婴儿床、高楼层等）"
            />
          </el-form-item>
        </el-form>
      </div>

      <!-- 操作按钮 -->
      <div class="step-actions">
        <el-button v-if="activeStep > 0" @click="activeStep--">上一步</el-button>
        <el-button v-if="activeStep < 2" type="primary" @click="nextStep">下一步</el-button>
        <el-button v-if="activeStep === 2" type="primary" :loading="submitLoading" @click="submitOrder">
          提交订单
        </el-button>
      </div>
    </el-card>

    <!-- 新增客户对话框 -->
    <el-dialog v-model="showAddCustomer" title="新增客户" width="600px">
      <el-form :model="newCustomer" :rules="customerRules" ref="customerFormRef" label-width="100px">
        <el-form-item label="姓名" prop="firstName">
          <el-input v-model="newCustomer.firstName" placeholder="请输入姓" style="width: 45%" />
          <el-input v-model="newCustomer.lastName" placeholder="请输入名" style="width: 45%; margin-left: 10%" />
        </el-form-item>
        <el-form-item label="手机号" prop="phone">
          <el-input v-model="newCustomer.phone" placeholder="请输入手机号" />
        </el-form-item>
        <el-form-item label="身份证号" prop="idCard">
          <el-input v-model="newCustomer.idCard" placeholder="请输入身份证号" />
        </el-form-item>
        <el-form-item label="邮箱">
          <el-input v-model="newCustomer.email" placeholder="请输入邮箱" />
        </el-form-item>
        <el-form-item label="客户类型">
          <el-select v-model="newCustomer.customerType" style="width: 100%">
            <el-option label="普通客户" value="REGULAR" />
            <el-option label="VIP客户" value="VIP" />
            <el-option label="企业客户" value="CORPORATE" />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showAddCustomer = false">取消</el-button>
        <el-button type="primary" @click="addCustomer" :loading="addCustomerLoading">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { ElMessage } from 'element-plus'
import type { FormInstance, FormRules } from 'element-plus'
import { useOrderStore } from '@/stores/modules/order'
import { useCustomerStore } from '@/stores/modules/customer'
import { useRoomStore } from '@/stores/modules/room'
import type { Customer, RoomType, Room } from '@/types/models'
import { RoomStatus, RoomStatusMap, CustomerTypeMap } from '@/types/index'
import dayjs from 'dayjs'

const router = useRouter()
const route = useRoute()
const orderStore = useOrderStore()
const customerStore = useCustomerStore()
const roomStore = useRoomStore()

// 当前步骤
const activeStep = ref(0)

// 客户搜索
const customerSearch = ref('')
const customerList = ref<Customer[]>([])
const customerLoading = ref(false)
const selectedCustomer = ref<Customer | null>(null)

// 房型选择
const roomTypes = ref<RoomType[]>([])
const rooms = ref<Room[]>([])
const selectedRoomType = ref<RoomType | null>(null)
const selectedRooms = ref<number[]>([])

// 订单表单
const orderForm = reactive({
  customerId: 0,
  checkInDate: dayjs().format('YYYY-MM-DD'),
  checkOutDate: dayjs().add(1, 'day').format('YYYY-MM-DD'),
  adultsCount: 1,
  childrenCount: 0,
  specialRequests: ''
})

// 新增客户
const showAddCustomer = ref(false)
const customerFormRef = ref<FormInstance>()
const newCustomer = reactive({
  firstName: '',
  lastName: '',
  phone: '',
  idCard: '',
  email: '',
  customerType: 'REGULAR'
})
const customerRules: FormRules = {
  firstName: [{ required: true, message: '请输入姓', trigger: 'blur' }],
  lastName: [{ required: true, message: '请输入名', trigger: 'blur' }],
  phone: [{ required: true, message: '请输入手机号', trigger: 'blur' }],
  idCard: [{ required: true, message: '请输入身份证号', trigger: 'blur' }]
}
const addCustomerLoading = ref(false)

// 提交
const submitLoading = ref(false)

// 计算属性
const stayDays = computed(() => {
  if (!orderForm.checkInDate || !orderForm.checkOutDate) return 0
  return dayjs(orderForm.checkOutDate).diff(dayjs(orderForm.checkInDate), 'day')
})

const availableRooms = computed(() => {
  if (!selectedRoomType.value) return []
  return rooms.value.filter(r => r.roomTypeId === selectedRoomType.value?.id)
})

const selectedRoomNumbers = computed(() => {
  return selectedRooms.value.map(id => {
    const room = rooms.value.find(r => r.id === id)
    return room?.roomNumber
  }).filter(Boolean)
})

const roomTotal = computed(() => {
  if (!selectedRoomType.value) return 0
  return stayDays.value * selectedRooms.value.length * (selectedRoomType.value?.basePrice || 0)
})

const orderTotal = computed(() => {
  return roomTotal.value
})

// 搜索客户
const searchCustomers = async () => {
  customerLoading.value = true
  try {
    const res = await customerStore.getCustomerList({
      page: 1,
      pageSize: 10,
      keyword: customerSearch.value
    })
    customerList.value = res.list
  } finally {
    customerLoading.value = false
  }
}

// 选择客户
const selectCustomer = (row: Customer) => {
  selectedCustomer.value = row
  orderForm.customerId = row.id
  activeStep.value = 1
}

// 选择房型
const selectRoomType = (type: RoomType) => {
  selectedRoomType.value = type
  selectedRooms.value = []
}

// 新增客户
const addCustomer = async () => {
  if (!customerFormRef.value) return
  
  await customerFormRef.value.validate(async (valid) => {
    if (valid) {
      addCustomerLoading.value = true
      try {
        const res = await customerStore.createCustomer({
          ...newCustomer,
          customerNumber: 'CUS' + Date.now()
        })
        ElMessage.success('客户创建成功')
        showAddCustomer.value = false
        searchCustomers()
      } finally {
        addCustomerLoading.value = false
      }
    }
  })
}

// 下一步
const nextStep = () => {
  if (activeStep.value === 1) {
    if (selectedRooms.value.length === 0) {
      ElMessage.warning('请至少选择一个房间')
      return
    }
  }
  activeStep.value++
}

// 提交订单
const submitOrder = async () => {
  submitLoading.value = true
  try {
    await orderStore.createOrder({
      customerId: orderForm.customerId,
      orderType: 'ROOM',
      checkInDate: orderForm.checkInDate,
      checkOutDate: orderForm.checkOutDate,
      adultsCount: orderForm.adultsCount,
      childrenCount: orderForm.childrenCount,
      specialRequests: orderForm.specialRequests,
      rooms: selectedRooms.value.map(roomId => ({
        roomTypeId: selectedRoomType.value?.id,
        quantity: 1
      }))
    })
    ElMessage.success('订单创建成功')
    router.push('/order/list')
  } finally {
    submitLoading.value = false
  }
}

// 禁用日期
const disabledCheckInDate = (time: Date) => {
  return time.getTime() < Date.now() - 86400000
}

const disabledCheckOutDate = (time: Date) => {
  if (!orderForm.checkInDate) return false
  return time.getTime() <= dayjs(orderForm.checkInDate).valueOf()
}

// 初始化数据
const initData = async () => {
  const [typeRes, roomRes] = await Promise.all([
    roomStore.getRoomTypeList(),
    roomStore.getRoomList({ page: 1, pageSize: 1000 })
  ])
  roomTypes.value = typeRes.list
  rooms.value = roomRes.list
  
  // 如果URL中有roomId参数，自动选择该房间
  const roomId = route.query.roomId
  if (roomId) {
    const room = rooms.value.find(r => r.id === Number(roomId))
    if (room) {
      const type = roomTypes.value.find(t => t.id === room.roomTypeId)
      if (type) {
        selectedRoomType.value = type
        selectedRooms.value = [Number(roomId)]
      }
    }
  }
  
  searchCustomers()
}

onMounted(() => {
  initData()
})
</script>

<style scoped lang="scss">
.order-create-page {
  .create-card {
    max-width: 1000px;
    margin: 0 auto;

    .card-header {
      h2 {
        font-size: 20px;
        font-weight: 600;
        color: #262626;
      }
    }

    .step-content {
      margin: 40px 0;

      .step-title {
        font-size: 18px;
        font-weight: 600;
        color: #262626;
        margin-bottom: 24px;
      }

      .search-customer {
        display: flex;
        gap: 16px;
        margin-bottom: 24px;

        .el-input {
          flex: 1;
        }
      }

      .date-selection {
        margin-bottom: 24px;
        padding: 20px;
        background: #f5f5f5;
        border-radius: 8px;
      }

      .section-title {
        font-size: 16px;
        font-weight: 600;
        color: #262626;
        margin-bottom: 16px;
      }

      .room-type-list {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
        gap: 16px;
        margin-bottom: 24px;

        .room-type-card {
          padding: 20px;
          border: 2px solid #e8e8e8;
          border-radius: 8px;
          cursor: pointer;
          transition: all 0.3s;

          &:hover {
            border-color: #1890ff;
          }

          &.selected {
            border-color: #1890ff;
            background: rgba(24, 144, 255, 0.05);
          }

          .type-name {
            font-size: 18px;
            font-weight: 600;
            color: #262626;
            margin-bottom: 8px;
          }

          .type-info {
            font-size: 14px;
            color: #8c8c8c;
            margin-bottom: 12px;

            span {
              margin: 0 4px;
            }
          }

          .type-price {
            font-size: 24px;
            font-weight: 600;
            color: #f5222d;
            margin-bottom: 12px;

            span {
              font-size: 14px;
              font-weight: normal;
              color: #8c8c8c;
            }
          }

          .type-amenities {
            display: flex;
            flex-wrap: wrap;
            gap: 8px;
          }
        }
      }

      .room-list {
        .el-checkbox-group {
          display: flex;
          flex-wrap: wrap;
          gap: 12px;
        }

        .el-checkbox-button {
          .room-status {
            font-size: 12px;
            color: #8c8c8c;
            margin-top: 4px;
          }
        }
      }

      .order-summary {
        margin: 24px 0;
        padding: 20px;
        background: #f5f5f5;
        border-radius: 8px;

        .summary-title {
          font-size: 16px;
          font-weight: 600;
          color: #262626;
          margin-bottom: 16px;
        }

        .summary-item {
          display: flex;
          justify-content: space-between;
          margin-bottom: 12px;
          font-size: 14px;
          color: #595959;

          .price {
            color: #262626;
            font-weight: 500;
          }

          &.total {
            margin-top: 16px;
            padding-top: 16px;
            border-top: 1px solid #d9d9d9;
            font-size: 18px;
            font-weight: 600;
            color: #262626;

            .price {
              color: #f5222d;
              font-size: 24px;
            }
          }
        }
      }
    }

    .step-actions {
      display: flex;
      justify-content: center;
      gap: 16px;
      margin-top: 40px;
    }
  }
}
</style>