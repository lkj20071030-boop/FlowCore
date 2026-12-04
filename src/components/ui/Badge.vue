<script setup lang="ts">
import { computed } from 'vue'
import { cn } from '@/lib/utils'

const props = withDefaults(
  defineProps<{
    tone?: 'default' | 'primary' | 'success' | 'warning' | 'destructive' | 'muted'
  }>(),
  { tone: 'default' },
)

const TONES: Record<NonNullable<typeof props.tone>, string> = {
  default: 'border-transparent bg-primary/12 text-primary',
  primary: 'border-transparent bg-primary/12 text-primary',
  success: 'border-transparent bg-success/15 text-success-text',
  warning: 'border-transparent bg-warning/18 text-warning-text',
  destructive: 'border-transparent bg-destructive/12 text-destructive-text',
  muted: 'border-border bg-muted/60 text-muted-foreground',
}

const classes = computed(() =>
  cn(
    'inline-flex items-center whitespace-nowrap rounded-full border px-2.5 py-0.5 text-xs font-medium transition-colors',
    TONES[props.tone],
  ),
)
</script>

<template>
  <span :class="classes"><slot /></span>
</template>
