<script setup lang="ts">
import { FileQuestion } from 'lucide-vue-next'
import { RouterLink } from 'vue-router'
import EmptyState from '@/components/common/EmptyState.vue'
import PageContainer from '@/components/common/PageContainer.vue'
import { buttonVariants } from '@/components/ui/button'
import { ROUTES } from '@/router/routes'
</script>

<template>
  <PageContainer class="flex min-h-[60vh] items-center justify-center">
    <EmptyState
      :icon="FileQuestion"
      title="页面不存在"
      description="您访问的页面已被移除或地址有误。"
    >
      <template #action>
        <RouterLink :to="ROUTES.dashboard" :class="buttonVariants({ variant: 'outline', size: 'sm' })">
          返回经营总览
        </RouterLink>
      </template>
    </EmptyState>
  </PageContainer>
</template>
