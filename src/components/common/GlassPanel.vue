<script setup lang="ts">
withDefaults(defineProps<{ level?: 'card' | 'panel' }>(), { level: 'card' })
</script>

<template>
  <div
    :class="[
      'border border-border bg-card',
      level === 'card' ? 'rounded-xl shadow-sm' : 'rounded-2xl shadow-lg',
    ]"
  >
    <slot />
  </div>
</template>
