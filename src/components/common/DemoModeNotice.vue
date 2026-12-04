<script setup lang="ts">
import { ShieldAlert } from 'lucide-vue-next'
import { DEMO_NOTICE } from '@/lib/constants'

withDefaults(defineProps<{ variant?: 'compact' | 'full' }>(), { variant: 'compact' })
</script>

<template>
  <div
    role="note"
    class="flex items-start gap-2 rounded-md border border-warning/30 bg-warning/10 px-3 py-2 text-xs text-warning-foreground"
  >
    <ShieldAlert class="mt-0.5 h-3.5 w-3.5 shrink-0 text-warning-text" />
    <span class="text-foreground/80">
      <strong class="font-medium">{{ DEMO_NOTICE }}</strong>
      <template v-if="variant === 'full'">
        · 当前版本未启用真实登录鉴权，所有数据均为模拟数据，仅用于产品演示与功能验证。
      </template>
    </span>
  </div>
</template>
