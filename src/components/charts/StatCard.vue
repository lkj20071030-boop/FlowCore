<script setup lang="ts">
import type { Component } from 'vue'
import GlassPanel from '@/components/common/GlassPanel.vue'

withDefaults(
  defineProps<{
    label: string
    value?: string | number
    hint?: string
    icon?: Component
    tone?: 'primary' | 'success' | 'warning' | 'destructive'
  }>(),
  { value: '', hint: '', icon: undefined, tone: 'primary' },
)

const TONE_STYLE = {
  primary: 'bg-primary/12 text-primary',
  success: 'bg-success/15 text-success-text',
  warning: 'bg-warning/18 text-warning-text',
  destructive: 'bg-destructive/12 text-destructive-text',
} as const
</script>

<template>
  <GlassPanel class="flex items-start justify-between gap-4 p-4">
    <div class="min-w-0 flex-1 space-y-1">
      <p class="text-xs text-muted-foreground">{{ label }}</p>
      <div class="tabular text-2xl font-semibold leading-tight">
        <slot>{{ value }}</slot>
      </div>
      <p v-if="hint" class="text-xs text-muted-foreground">{{ hint }}</p>
    </div>
    <span
      v-if="icon"
      :class="['flex h-9 w-9 shrink-0 items-center justify-center rounded-lg', TONE_STYLE[tone]]"
    >
      <component :is="icon" class="h-4 w-4" />
    </span>
  </GlassPanel>
</template>
