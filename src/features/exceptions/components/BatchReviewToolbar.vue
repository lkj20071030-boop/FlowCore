<script setup lang="ts">
import { computed } from 'vue'
import GlassPanel from '@/components/common/GlassPanel.vue'
import Button from '@/components/ui/Button.vue'

const props = defineProps<{
  selectedCount: number
}>()

const emit = defineEmits<{
  /** 打开批量处理对话框，并指定本次动作 */
  openReview: [status: 'confirmed' | 'dismissed']
}>()

const disabled = computed(() => props.selectedCount === 0)
</script>

<template>
  <GlassPanel class="flex flex-wrap items-center gap-3 p-4">
    <span class="text-sm">
      已选 <span class="tabular font-semibold text-primary">{{ selectedCount }}</span> 条
    </span>
    <span class="text-xs text-muted-foreground">仅「待确认」异常可批量处理</span>
    <div class="ml-auto flex w-full gap-2 sm:w-auto">
      <Button
        variant="outline"
        size="sm"
        class="flex-1 sm:flex-none"
        :disabled="disabled"
        @click="emit('openReview', 'dismissed')"
      >
        批量驳回
      </Button>
      <Button
        size="sm"
        class="flex-1 sm:flex-none"
        :disabled="disabled"
        @click="emit('openReview', 'confirmed')"
      >
        批量确认
      </Button>
    </div>
  </GlassPanel>
</template>
