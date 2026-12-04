<script setup lang="ts">
import { computed } from 'vue'
import Badge from '@/components/ui/Badge.vue'
import { getConfidenceLevel } from '@/lib/constants'

const props = defineProps<{
  /** 置信度 0~1 */
  confidence: number
}>()

const level = computed(() => getConfidenceLevel(props.confidence))
const text = computed(
  () => `${level.value.label}置信 ${Math.round(props.confidence * 100)}%`,
)
</script>

<template>
  <Badge :tone="level.tone" class="tabular">{{ text }}</Badge>
</template>
