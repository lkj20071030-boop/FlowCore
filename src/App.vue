<script setup lang="ts">
import { onBeforeUnmount, onMounted, watch } from 'vue'
import { RouterView } from 'vue-router'
import Toaster from '@/components/ui/Toaster.vue'
import { useUiStore } from '@/store/uiStore'

const ui = useUiStore()
const media = window.matchMedia('(prefers-color-scheme: dark)')

/** 主题应用：dark class 挂在 <html>，system 模式跟随系统偏好实时切换 */
function applyTheme() {
  const isDark = ui.theme === 'dark' || (ui.theme === 'system' && media.matches)
  document.documentElement.classList.toggle('dark', isDark)
}

watch(() => ui.theme, applyTheme, { immediate: true })

onMounted(() => media.addEventListener('change', applyTheme))
onBeforeUnmount(() => media.removeEventListener('change', applyTheme))
</script>

<template>
  <RouterView />
  <Toaster />
</template>
