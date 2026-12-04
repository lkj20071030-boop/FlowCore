<script setup lang="ts">
import { computed } from 'vue'
import { Toaster } from 'vue-sonner'
import { useUiStore } from '@/store/uiStore'

const ui = useUiStore()
const theme = computed(() => (ui.theme === 'dark' ? 'dark' : 'light'))
</script>

<template>
  <Toaster position="top-right" rich-colors close-button :theme="theme" />
</template>
