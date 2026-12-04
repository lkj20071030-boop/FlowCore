<script setup lang="ts">
import { computed } from 'vue'
import type { AmountBuckets as AmountBucketsValue } from '@/api/contracts'
import { formatNumber, toMoneyList } from '@/lib/format'
import { cn } from '@/lib/utils'

const props = withDefaults(
  defineProps<{
    amounts: AmountBucketsValue
    compact?: boolean
  }>(),
  { compact: false },
)

const list = computed(() => toMoneyList(props.amounts))
</script>

<template>
  <span v-if="list.length === 0" :class="cn('tabular font-semibold', compact ? 'text-sm' : 'text-xl')">
    0.00
  </span>
  <div v-else class="w-full space-y-0.5">
    <div
      v-for="item in list"
      :key="item.currency"
      class="flex items-baseline justify-between gap-4"
    >
      <span class="text-xs font-medium tracking-wide text-muted-foreground">{{ item.currency }}</span>
      <span :class="cn('tabular font-semibold leading-tight', compact ? 'text-sm' : 'text-xl')">
        {{ formatNumber(item.amount, 2) }}
      </span>
    </div>
  </div>
</template>
