<template>
  <div class="role-list-page">
    <!-- 搜索表单 -->
    <div class="search-form">
      <el-form :model="searchForm" inline>
        <el-form-item label="角色名称">
          <el-input v-model="searchForm.keyword" placeholder="请输入角色名称或编码" clearable />
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="searchForm.status" placeholder="全部状态" clearable>
            <el-option label="启用" :value="1" />
            <el-option label="禁用" :value="0" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">
            <el-icon><Search /></el-icon>搜索
          </el-button>
          <el-button @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>
    </div>

    <!-- 操作栏 -->
    <div class="table-operations">
      <div class="left">
        <el-button type="primary" @click="handleAdd">
          <el-icon><Plus /></el-icon>新增角色
        </el-button>
      </div>
    </div>

    <!-- 数据表格 -->
    <el-table :data="roleStore.roleList" stripe v-loading="roleStore.loading">
      <el-table-column prop="roleCode" label="角色编码" width="150" />
      <el-table-column prop="roleName" label="角色名称" width="150" />
      <el-table-column prop="description" label="描述" show-overflow-tooltip />
      <el-table-column prop="status" label="状态" width="100">
        <template #default="{ row }">
          <el-tag :type="row.status === 1 ? 'success' : 'danger'">
            {{ row.status === 1 ? '启用' : '禁用' }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="createdAt" label="创建时间" width="180">
        <template #default="{ row }">
          {{ formatDateTime(row.createdAt) }}
        </template>
      </el-table-column>
      <el-table-column label="操作" width="250" fixed="right">
        <template #default="{ row }">
          <el-button type="primary" link @click="handleEdit(row)">编辑</el-button>
          <el-button type="primary" link @click="handlePermission(row)">权限配置</el-button>
          <el-button type="danger" link @click="handleDelete(row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <!-- 分页 -->
    <div class="pagination">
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
      :title="isEdit ? '编辑角色' : '新增角色'"
      width="500px"
    >
      <el-form :model="form" :rules="formRules" ref="formRef" label-width="100px">
        <el-form-item label="角色编码" prop="roleCode">
          <el-input v-model="form.roleCode" placeholder="请输入角色编码，如：ADMIN" :disabled="isEdit" />
        </el-form-item>
        <el-form-item label="角色名称" prop="roleName">
          <el-input v-model="form.roleName" placeholder="请输入角色名称" />
        </el-form-item>
        <el-form-item label="描述">
          <el-input v-model="form.description" type="textarea" :rows="3" placeholder="请输入描述" />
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

    <!-- 权限配置对话框 -->
    <el-dialog v-model="permissionVisible" title="配置权限" width="600px">
      <div class="permission-container">
        <el-tree
          ref="treeRef"
          :data="roleStore.permissionTree"
          show-checkbox
          node-key="id"
          :default-expanded-keys="expandedKeys"
          :default-checked-keys="checkedKeys"
          :props="{ label: 'permissionName', children: 'children' }"
          @check-change="handleCheckChange"
        />
      </div>
      <template #footer>
        <el-button @click="permissionVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSavePermission" :loading="permissionLoading">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, nextTick } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { FormInstance, FormRules } from 'element-plus'
import type { SysRole } from '@/types/models'
import { useRoleStore } from '@/stores/modules/role'
import { formatDateTime } from '@/utils/format'

const roleStore = useRoleStore()

// 搜索表单
const searchForm = reactive({
  keyword: '',
  status: undefined as number | undefined
})

// 分页
const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0
})

// 对话框
const dialogVisible = ref(false)
const isEdit = ref(false)
const formRef = ref<FormInstance>()
const form = reactive({
  id: 0,
  roleCode: '',
  roleName: '',
  description: '',
  status: 1
})

const formRules: FormRules = {
  roleCode: [
    { required: true, message: '请输入角色编码', trigger: 'blur' },
    { pattern: /^[A-Z_]+$/, message: '角色编码只能包含大写字母和下划线', trigger: 'blur' }
  ],
  roleName: [{ required: true, message: '请输入角色名称', trigger: 'blur' }]
}

const submitLoading = ref(false)

// 权限对话框
const permissionVisible = ref(false)
const treeRef = ref<any>()
const currentRole = ref<SysRole | null>(null)
const expandedKeys = ref([1, 2, 3, 4, 5, 6, 7])
const checkedKeys = ref<number[]>([])
const permissionLoading = ref(false)

// 获取列表
const getList = async () => {
  const result = await roleStore.getRoleList({
    page: pagination.page,
    pageSize: pagination.pageSize,
    ...searchForm
  })
  pagination.total = result.total
}

// 搜索
const handleSearch = () => {
  pagination.page = 1
  getList()
}

// 重置
const handleReset = () => {
  searchForm.keyword = ''
  searchForm.status = undefined
  handleSearch()
}

// 新增
const handleAdd = () => {
  isEdit.value = false
  form.id = 0
  form.roleCode = ''
  form.roleName = ''
  form.description = ''
  form.status = 1
  dialogVisible.value = true
}

// 编辑
const handleEdit = (row: SysRole) => {
  isEdit.value = true
  form.id = row.id
  form.roleCode = row.roleCode
  form.roleName = row.roleName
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
          await roleStore.updateRole(form.id, {
            roleName: form.roleName,
            description: form.description,
            status: form.status
          })
          ElMessage.success('更新成功')
        } else {
          await roleStore.createRole({
            roleCode: form.roleCode,
            roleName: form.roleName,
            description: form.description,
            status: form.status,
            hotelId: 1
          })
          ElMessage.success('创建成功')
        }
        dialogVisible.value = false
        getList()
      } catch (error: any) {
        ElMessage.error(error.message || '操作失败')
      } finally {
        submitLoading.value = false
      }
    }
  })
}

// 删除
const handleDelete = async (row: SysRole) => {
  try {
    await ElMessageBox.confirm(`确定要删除角色「${row.roleName}」吗？`, '提示', { 
      type: 'warning',
      confirmButtonText: '确定删除',
      cancelButtonText: '取消'
    })
    await roleStore.deleteRole(row.id)
    ElMessage.success('删除成功')
    getList()
  } catch (error: any) {
    if (error !== 'cancel') {
      ElMessage.error(error.message || '删除失败')
    }
  }
}

// 权限配置
const handlePermission = async (row: SysRole) => {
  currentRole.value = row
  permissionVisible.value = true
  
  // 获取该角色的权限
  const permissions = await roleStore.getRolePermissions(row.id)
  checkedKeys.value = permissions
  
  // 等待DOM更新后设置选中状态
  nextTick(() => {
    if (treeRef.value) {
      treeRef.value.setCheckedKeys(permissions)
    }
  })
}

// 树节点选中变化
const handleCheckChange = () => {
  // 可以在这里处理选中变化逻辑
}

// 保存权限
const handleSavePermission = async () => {
  if (!currentRole.value) return
  
  permissionLoading.value = true
  try {
    const checkedKeys = treeRef.value?.getCheckedKeys() || []
    const halfCheckedKeys = treeRef.value?.getHalfCheckedKeys() || []
    const allCheckedKeys = [...checkedKeys, ...halfCheckedKeys]
    
    await roleStore.saveRolePermissions(currentRole.value.id, allCheckedKeys)
    ElMessage.success('权限配置成功')
    permissionVisible.value = false
  } catch (error: any) {
    ElMessage.error(error.message || '配置失败')
  } finally {
    permissionLoading.value = false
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
})
</script>

<style scoped lang="scss">
.role-list-page {
  .search-form {
    margin-bottom: 20px;
    padding: 20px;
    background: #f5f7fa;
    border-radius: 4px;
  }

  .table-operations {
    margin-bottom: 20px;
  }

  .pagination {
    display: flex;
    justify-content: flex-end;
    margin-top: 24px;
  }

  .permission-container {
    max-height: 400px;
    overflow-y: auto;
    padding: 10px;
    border: 1px solid #e4e7ed;
    border-radius: 4px;
  }
}
</style>
