<script setup lang="ts">
import { computed } from 'vue'
import type { Currency } from '@/api/contracts'
import { formatCurrency } from '@/lib/format'

const props = withDefaults(
  defineProps<{
    data: { label: string; value: number }[]
    height?: number
    showValue?: boolean
    currency?: Currency
  }>(),
  { height: 180, showValue: true, currency: 'CNY' },
)

const max = computed(() => Math.max(...props.data.map((item) => item.value), 1))
</script>

<template>
  <p v-if="data.length === 0" class="py-10 text-center text-xs text-muted-foreground">
    暂无可视化数据
  </p>
  <div v-else class="w-full">
    <div class="flex items-stretch gap-2" :style="{ height: `${height}px` }">
      <div
        v-for="item in data"
        :key="item.label"
        class="flex h-full min-w-0 flex-1 flex-col items-center gap-1"
        :title="`${item.label}：${formatCurrency(item.value, currency, 0)}`"
      >
        <span v-if="showValue" class="tabular shrink-0 text-xs text-muted-foreground">
          {{ formatCurrency(item.value, currency, 0) }}
        </span>
        <div class="flex w-full flex-1 items-end justify-center">
          <div
            class="w-full max-w-[42px] rounded-t-md bg-gradient-to-t from-primary/35 to-primary transition-all"
            :style="{ height: `${Math.max(item.value / max, 0.02) * 100}%` }"
            :aria-label="`${item.label} ${item.value}`"
          />
        </div>
        <span class="w-full shrink-0 truncate text-center text-xs text-muted-foreground">
          {{ item.label }}
        </span>
      </div>
    </div>
  </div>
</template>
