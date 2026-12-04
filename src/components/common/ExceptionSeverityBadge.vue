<script setup lang="ts">
import type { ExceptionSeverity } from '@/api/contracts'
import Badge from '@/components/ui/Badge.vue'
import { EXCEPTION_SEVERITY_LABEL, EXCEPTION_SEVERITY_TONE } from '@/lib/constants'

defineProps<{ severity: ExceptionSeverity }>()
</script>

<template>
  <Badge :tone="EXCEPTION_SEVERITY_TONE[severity]">{{ EXCEPTION_SEVERITY_LABEL[severity] }}风险</Badge>
</template>
