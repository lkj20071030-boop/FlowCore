<script setup lang="ts">
import type { TaskStatus } from '@/api/contracts'
import Badge from '@/components/ui/Badge.vue'
import { TASK_STATUS_LABEL, TASK_STATUS_TONE } from '@/lib/constants'

defineProps<{ status: TaskStatus }>()
</script>

<template>
  <Badge :tone="TASK_STATUS_TONE[status]">{{ TASK_STATUS_LABEL[status] }}</Badge>
</template>
