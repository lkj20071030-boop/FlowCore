<script setup lang="ts">
import { computed } from 'vue'
import type { Currency } from '@/api/contracts'
import { formatCurrency } from '@/lib/format'
import { cn } from '@/lib/utils'

const props = withDefaults(
  defineProps<{
    value: number
    currency?: Currency
    variant?: 'plain' | 'diff' | 'gain'
  }>(),
  { currency: 'CNY', variant: 'plain' },
)

const toneClass = computed(() => {
  if (props.variant === 'diff') {
    if (props.value > 0) return 'text-destructive-text'
    if (props.value < 0) return 'text-success-text'
    return 'text-muted-foreground'
  }
  if (props.variant === 'gain') return 'text-success-text'
  return 'text-foreground'
})

const prefix = computed(() => (props.variant === 'diff' && props.value > 0 ? '+' : ''))
</script>

<template>
  <span :class="cn('tabular font-medium', toneClass)">
    {{ prefix }}{{ formatCurrency(value, currency) }}
  </span>
</template>
