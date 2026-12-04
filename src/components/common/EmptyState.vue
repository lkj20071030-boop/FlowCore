<script setup lang="ts">
import { Inbox } from 'lucide-vue-next'
import type { Component } from 'vue'

withDefaults(
  defineProps<{
    icon?: Component
    title: string
    description?: string
  }>(),
  { icon: () => Inbox, description: '' },
)
</script>

<template>
  <div
    class="flex flex-col items-center justify-center gap-3 rounded-lg border border-dashed border-border/70 px-6 py-14 text-center"
  >
    <div class="flex h-11 w-11 items-center justify-center rounded-full bg-muted/60 text-muted-foreground">
      <component :is="icon" class="h-5 w-5" />
    </div>
    <div class="space-y-1">
      <p class="text-sm font-medium">{{ title }}</p>
      <p v-if="description" class="max-w-md text-xs text-muted-foreground">{{ description }}</p>
    </div>
    <slot name="action" />
  </div>
</template>
