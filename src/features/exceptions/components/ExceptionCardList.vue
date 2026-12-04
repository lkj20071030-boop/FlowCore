<script setup lang="ts">
import { ChevronRight } from 'lucide-vue-next'
import type { ExceptionItem } from '@/api/contracts'
import AmountText from '@/components/common/AmountText.vue'
import EmptyState from '@/components/common/EmptyState.vue'
import ExceptionSeverityBadge from '@/components/common/ExceptionSeverityBadge.vue'
import ExceptionStatusBadge from '@/components/common/ExceptionStatusBadge.vue'
import ExceptionTypeBadge from '@/components/common/ExceptionTypeBadge.vue'
import LoadingState from '@/components/common/LoadingState.vue'
import SelectionCheckbox from '@/features/exceptions/components/SelectionCheckbox.vue'

withDefaults(
  defineProps<{
    rows: ExceptionItem[]
    loading?: boolean
    selectedIds: Set<string>
  }>(),
  { loading: false },
)

const emit = defineEmits<{
  toggleRow: [id: string, checked: boolean]
  openDetail: [row: ExceptionItem]
}>()

function onKeydown(event: KeyboardEvent, row: ExceptionItem) {
  if (event.target !== event.currentTarget) return
  if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault()
    emit('openDetail', row)
  }
}
</script>

<template>
  <LoadingState v-if="loading" :rows="3" />
  <EmptyState
    v-else-if="rows.length === 0"
    title="暂无异常记录"
    description="当前筛选条件下没有异常费用。"
  />
  <ul v-else class="space-y-3">
    <li v-for="row in rows" :key="row.id">
      <div
        role="button"
        tabindex="0"
        class="cursor-pointer rounded-lg border border-border/60 bg-background/40 p-3 transition-colors hover:bg-accent/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        @click="emit('openDetail', row)"
        @keydown="onKeydown($event, row)"
      >
        <div class="flex items-start gap-2">
          <div v-if="row.status === 'open'" class="pt-0.5" @click.stop>
            <SelectionCheckbox
              :checked="selectedIds.has(row.id)"
              :aria-label="`选择异常 ${row.title}`"
              @change="(checked) => emit('toggleRow', row.id, checked)"
            />
          </div>

          <div class="min-w-0 flex-1 space-y-1.5">
            <div class="flex items-start justify-between gap-3">
              <p class="min-w-0 flex-1 truncate text-sm font-medium" :title="row.title">
                {{ row.title }}
              </p>
              <AmountText
                :value="row.diffAmount"
                :currency="row.currency"
                variant="diff"
                class="shrink-0 whitespace-nowrap text-right"
              />
            </div>

            <p class="line-clamp-2 text-xs text-muted-foreground">{{ row.description }}</p>

            <div class="flex flex-wrap items-center gap-2">
              <ExceptionStatusBadge :status="row.status" />
              <ExceptionSeverityBadge :severity="row.severity" />
              <ExceptionTypeBadge :type="row.type" />
              <span
                class="ml-auto inline-flex items-center gap-0.5 whitespace-nowrap text-xs text-primary"
              >
                查看详情
                <ChevronRight class="h-3.5 w-3.5" />
              </span>
            </div>
          </div>
        </div>
      </div>
    </li>
  </ul>
</template>
