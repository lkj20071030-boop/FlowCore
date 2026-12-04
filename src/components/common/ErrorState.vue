<script setup lang="ts">
import { AlertCircle, RotateCcw } from 'lucide-vue-next'
import Button from '@/components/ui/Button.vue'

withDefaults(
  defineProps<{
    title?: string
    message?: string
  }>(),
  {
    title: '数据加载失败',
    message: '请检查网络后重试，或联系管理员。',
  },
)

const emit = defineEmits<{ retry: [] }>()
</script>

<template>
  <div
    role="alert"
    class="flex flex-col items-center justify-center gap-3 rounded-lg border border-destructive/25 bg-destructive/5 px-6 py-12 text-center"
  >
    <AlertCircle class="h-6 w-6 text-destructive-text" />
    <div class="space-y-1">
      <p class="text-sm font-medium">{{ title }}</p>
      <p class="max-w-md text-xs text-muted-foreground">{{ message }}</p>
    </div>
    <Button variant="outline" size="sm" @click="emit('retry')">
      <RotateCcw class="h-3.5 w-3.5" />
      重新加载
    </Button>
  </div>
</template>
