<script setup lang="ts">
import { ArrowRight } from 'lucide-vue-next'
import type { Component } from 'vue'
import { RouterLink } from 'vue-router'
import GlassPanel from '@/components/common/GlassPanel.vue'
import { cn } from '@/lib/utils'

withDefaults(
  defineProps<{
    label: string
    hint?: string
    icon: Component
    tone?: 'primary' | 'success' | 'warning' | 'destructive'
    /** 点击后跳转地址（可携带 query） */
    to: string
    /** 右侧行动提示，如「去处理」「查看明细」 */
    actionLabel: string
  }>(),
  { hint: '', tone: 'primary' },
)

const TONE_STYLE = {
  primary: 'bg-primary/12 text-primary',
  success: 'bg-success/15 text-success-text',
  warning: 'bg-warning/18 text-warning-text',
  destructive: 'bg-destructive/12 text-destructive',
} as const
</script>

<template>
  <RouterLink
    :to="to"
    class="group block h-full rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
  >
    <GlassPanel
      class="flex h-full flex-col gap-3 p-4 transition-colors group-hover:border-primary/50 group-focus-visible:border-primary/50"
    >
      <div class="flex items-start justify-between gap-4">
        <div class="min-w-0 flex-1 space-y-1">
          <p class="text-xs text-muted-foreground">{{ label }}</p>
          <div class="tabular text-2xl font-semibold leading-tight">
            <slot />
          </div>
          <p v-if="hint" class="text-xs text-muted-foreground">{{ hint }}</p>
        </div>
        <span :class="cn('flex h-9 w-9 shrink-0 items-center justify-center rounded-lg', TONE_STYLE[tone])">
          <component :is="icon" class="h-4 w-4" />
        </span>
      </div>
      <span class="mt-auto inline-flex items-center gap-1 self-end text-xs font-medium text-primary">
        {{ actionLabel }}
        <ArrowRight class="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
      </span>
    </GlassPanel>
  </RouterLink>
</template>
