<script setup lang="ts">
import { Loader2 } from 'lucide-vue-next'

withDefaults(
  defineProps<{
    label?: string
    variant?: 'spinner' | 'rows'
    rows?: number
  }>(),
  { label: '加载中…', variant: 'rows', rows: 4 },
)
</script>

<template>
  <div
    v-if="variant === 'spinner'"
    class="flex items-center justify-center gap-2 py-14 text-sm text-muted-foreground"
  >
    <Loader2 class="h-4 w-4 animate-spin" />
    {{ label }}
  </div>
  <div v-else class="space-y-3" aria-busy="true" :aria-label="label">
    <div
      v-for="index in rows"
      :key="index"
      class="h-12 animate-pulse rounded-lg bg-muted/50"
    />
  </div>
</template>
