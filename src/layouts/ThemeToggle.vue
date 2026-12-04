<script setup lang="ts">
import { Monitor, Moon, Sun } from 'lucide-vue-next'
import type { Component } from 'vue'
import Button from '@/components/ui/Button.vue'
import { useUiStore } from '@/store/uiStore'

const ui = useUiStore()

const OPTIONS: { value: ThemeMode; label: string; icon: Component }[] = [
  { value: 'light', label: '浅色', icon: Sun },
  { value: 'dark', label: '深色', icon: Moon },
  { value: 'system', label: '跟随系统', icon: Monitor },
]
</script>

<template>
  <div
    role="group"
    aria-label="主题切换"
    class="inline-flex items-center gap-0.5 rounded-lg border border-border/60 bg-muted/40 p-0.5"
  >
    <Button
      v-for="option in OPTIONS"
      :key="option.value"
      :variant="ui.theme === option.value ? 'secondary' : 'ghost'"
      size="icon"
      class="h-7 w-7"
      :aria-label="option.label"
      :aria-pressed="ui.theme === option.value"
      :title="option.label"
      @click="ui.setTheme(option.value)"
    >
      <component :is="option.icon" class="h-3.5 w-3.5" />
    </Button>
  </div>
</template>
