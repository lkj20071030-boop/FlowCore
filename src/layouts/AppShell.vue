<script setup lang="ts">
import { Menu, PanelLeftClose, PanelLeftOpen, X } from 'lucide-vue-next'
import { ref, watch } from 'vue'
import { RouterView, useRoute } from 'vue-router'
import Badge from '@/components/ui/Badge.vue'
import Button from '@/components/ui/Button.vue'
import DemoModeNotice from '@/components/common/DemoModeNotice.vue'
import { MOCK_DATA_LABEL } from '@/lib/constants'
import { useCompanyStore } from '@/store/companyStore'
import { useUiStore } from '@/store/uiStore'
import AppSidebar from './AppSidebar.vue'
import ThemeToggle from './ThemeToggle.vue'

const route = useRoute()
const ui = useUiStore()
const companyStore = useCompanyStore()
const drawerOpen = ref(false)

// 路由变化时自动关闭移动端抽屉
watch(
  () => route.fullPath,
  () => {
    drawerOpen.value = false
  },
)
</script>

<template>
  <div class="flex min-h-screen">
    <aside
      :class="[
        'glass sticky top-0 hidden h-screen shrink-0 border-y-0 border-l-0 transition-all lg:block',
        ui.sidebarCollapsed ? 'w-[68px]' : 'w-64',
      ]"
    >
      <AppSidebar :collapsed="ui.sidebarCollapsed" />
    </aside>

    <!-- 移动端抽屉 -->
    <div v-if="drawerOpen" class="fixed inset-0 z-50 lg:hidden">
      <div class="absolute inset-0 bg-slate-950/45 backdrop-blur-sm" aria-hidden @click="drawerOpen = false" />
      <div class="glass glass-panel absolute inset-y-0 left-0 w-72 border-y-0 border-l-0">
        <div class="flex items-center justify-between px-4 pt-3">
          <span class="text-xs font-medium uppercase tracking-wider text-muted-foreground">导航</span>
          <Button variant="ghost" size="icon" aria-label="关闭导航" @click="drawerOpen = false">
            <X class="h-4 w-4" />
          </Button>
        </div>
        <div class="h-[calc(100%-3rem)]">
          <AppSidebar @navigate="drawerOpen = false" />
        </div>
      </div>
    </div>

    <div class="flex min-w-0 flex-1 flex-col">
      <header
        class="glass sticky top-0 z-30 flex h-14 items-center gap-3 border-x-0 border-t-0 border-b px-3 sm:px-4"
      >
        <Button variant="ghost" size="icon" class="lg:hidden" aria-label="打开导航" @click="drawerOpen = true">
          <Menu class="h-4 w-4" />
        </Button>

        <Button
          variant="ghost"
          size="icon"
          class="hidden lg:inline-flex"
          :aria-label="ui.sidebarCollapsed ? '展开侧边栏' : '收起侧边栏'"
          @click="ui.toggleSidebar()"
        >
          <PanelLeftOpen v-if="ui.sidebarCollapsed" class="h-4 w-4" />
          <PanelLeftClose v-else class="h-4 w-4" />
        </Button>

        <div class="min-w-0 flex-1">
          <p class="truncate text-sm font-medium">{{ companyStore.company.name }}</p>
        </div>

        <Badge tone="muted" class="hidden sm:inline-flex">{{ MOCK_DATA_LABEL }}</Badge>
        <ThemeToggle />
      </header>

      <main class="flex-1">
        <div class="px-4 pt-4 sm:px-6">
          <DemoModeNotice />
        </div>
        <RouterView />
      </main>
    </div>
  </div>
</template>
