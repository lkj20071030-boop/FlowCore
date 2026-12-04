<script setup lang="ts">
import { computed } from 'vue'
import type { DonutSegment } from './types'

const props = withDefaults(
  defineProps<{
    segments: DonutSegment[]
    centerLabel?: string
    centerValue?: string
    size?: number
  }>(),
  { centerLabel: '', centerValue: '', size: 168 },
)

const RADIUS = 42
const CIRCUMFERENCE = 2 * Math.PI * RADIUS

const total = computed(() => props.segments.reduce((sum, item) => sum + item.value, 0))

const rendered = computed(() => {
  let offset = 0
  return props.segments.map((segment) => {
    const dash = (segment.value / total.value) * CIRCUMFERENCE
    const item = {
      ...segment,
      dash,
      rest: CIRCUMFERENCE - dash,
      offset: -offset,
    }
    offset += dash
    return item
  })
})
</script>

<template>
  <p v-if="total === 0" class="py-10 text-center text-xs text-muted-foreground">暂无分布数据</p>
  <div v-else class="flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
    <svg :width="size" :height="size" viewBox="0 0 100 100" role="img" aria-label="异常类型分布">
      <circle cx="50" cy="50" :r="RADIUS" fill="none" stroke-width="12" class="stroke-muted/50" />
      <circle
        v-for="segment in rendered"
        :key="segment.label"
        cx="50"
        cy="50"
        :r="RADIUS"
        fill="none"
        stroke-width="12"
        :stroke="segment.color"
        :stroke-dasharray="`${segment.dash} ${segment.rest}`"
        :stroke-dashoffset="segment.offset"
        stroke-linecap="butt"
        transform="rotate(-90 50 50)"
      />
      <text
        v-if="centerValue"
        x="50"
        y="48"
        text-anchor="middle"
        class="fill-foreground text-xs font-semibold"
      >
        {{ centerValue }}
      </text>
      <text v-if="centerLabel" x="50" y="60" text-anchor="middle" class="fill-muted-foreground text-[8px]">
        {{ centerLabel }}
      </text>
    </svg>

    <ul class="space-y-2">
      <li v-for="segment in segments" :key="segment.label" class="flex items-center gap-2 text-xs">
        <span class="h-2.5 w-2.5 rounded-sm" :style="{ backgroundColor: segment.color }" aria-hidden />
        <span class="text-muted-foreground">{{ segment.label }}</span>
        <span class="tabular font-medium">{{ segment.value }}</span>
      </li>
    </ul>
  </div>
</template>
