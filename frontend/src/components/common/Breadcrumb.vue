<template>
  <el-breadcrumb separator="/">
    <el-breadcrumb-item :to="{ path: '/' }">首页</el-breadcrumb-item>
    <el-breadcrumb-item v-for="(item, index) in breadcrumbs" :key="index">
      {{ item.title }}
    </el-breadcrumb-item>
  </el-breadcrumb>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import { useRoute } from 'vue-router'

interface BreadcrumbItem {
  title: string
  path?: string
}

const route = useRoute()
const breadcrumbs = ref<BreadcrumbItem[]>([])

// 生成面包屑
const generateBreadcrumbs = () => {
  const matched = route.matched.filter(item => item.meta?.title)
  breadcrumbs.value = matched.map(item => ({
    title: item.meta.title as string,
    path: item.path
  }))
}

// 监听路由变化
watch(() => route.path, generateBreadcrumbs, { immediate: true })
</script>