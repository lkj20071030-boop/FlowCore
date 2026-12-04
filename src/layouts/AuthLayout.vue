<script setup lang="ts">
import { RouterView } from 'vue-router'
import BrandMark from '@/components/common/BrandMark.vue'
import { appConfig } from '@/config/app'
</script>

<template>
  <div class="flex min-h-screen flex-col items-center justify-center gap-6 px-4 py-10">
    <div class="flex items-center gap-2">
      <BrandMark class="h-9 w-9" />
      <div>
        <p class="text-sm font-semibold leading-none">{{ appConfig.name }}</p>
        <p class="text-xs text-muted-foreground">{{ appConfig.fullName }}</p>
      </div>
    </div>
    <RouterView />
    <p class="text-xs text-muted-foreground">
      © {{ new Date().getFullYear() }} {{ appConfig.name }} · {{ appConfig.description }}
    </p>
  </div>
</template>
