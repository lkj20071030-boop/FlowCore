<script setup lang="ts">
import type { ExceptionType } from '@/api/contracts'
import Badge from '@/components/ui/Badge.vue'
import { EXCEPTION_TYPE_LABEL, EXCEPTION_TYPE_TONE } from '@/lib/constants'

defineProps<{ type: ExceptionType }>()
</script>

<template>
  <Badge :tone="EXCEPTION_TYPE_TONE[type]">{{ EXCEPTION_TYPE_LABEL[type] }}</Badge>
</template>
