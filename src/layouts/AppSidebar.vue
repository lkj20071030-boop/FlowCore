<script setup lang="ts">
import { RouterLink } from 'vue-router'
import BrandMark from '@/components/common/BrandMark.vue'
import { appConfig } from '@/config/app'
import { navSections } from '@/config/nav'
import { cn } from '@/lib/utils'

withDefaults(
  defineProps<{
    collapsed?: boolean
  }>(),
  { collapsed: false },
)

const emit = defineEmits<{ navigate: [] }>()
</script>

<template>
  <nav aria-label="主导航" class="flex h-full flex-col gap-6 overflow-y-auto p-4">
    <div :class="cn('flex items-center gap-2 px-1', collapsed && 'justify-center')">
      <BrandMark class="h-8 w-8" />
      <div v-if="!collapsed" class="min-w-0">
        <p class="truncate text-sm font-semibold leading-none">{{ appConfig.name }}</p>
        <p class="truncate text-xs text-muted-foreground">{{ appConfig.fullName }}</p>
      </div>
    </div>

    <div class="flex flex-1 flex-col gap-5">
      <div v-for="section in navSections" :key="section.title" class="space-y-1">
        <p
          v-if="!collapsed"
          class="px-2 text-xs font-medium uppercase tracking-wider text-muted-foreground"
        >
          {{ section.title }}
        </p>
        <RouterLink
          v-for="item in section.items"
          :key="item.to"
          :to="item.to"
          :title="collapsed ? item.label : undefined"
          :class="
            cn(
              'flex items-center gap-2.5 rounded-md px-2.5 py-2 text-sm text-muted-foreground transition-colors hover:bg-accent/10 hover:text-foreground',
              collapsed && 'justify-center',
            )
          "
          active-class="bg-primary/12 font-medium !text-primary"
          @click="emit('navigate')"
        >
          <component :is="item.icon" class="h-4 w-4 shrink-0" />
          <span v-if="!collapsed" class="truncate">{{ item.label }}</span>
        </RouterLink>
      </div>
    </div>
  </nav>
</template>
