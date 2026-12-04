<script setup lang="ts">
import type { ExceptionStatus } from '@/api/contracts'
import Badge from '@/components/ui/Badge.vue'
import { EXCEPTION_STATUS_LABEL, EXCEPTION_STATUS_TONE } from '@/lib/constants'

defineProps<{ status: ExceptionStatus }>()
</script>

<template>
  <Badge :tone="EXCEPTION_STATUS_TONE[status]">{{ EXCEPTION_STATUS_LABEL[status] }}</Badge>
</template>
