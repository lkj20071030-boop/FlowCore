<script setup lang="ts" generic="T extends object">
import { cn } from '@/lib/utils'
import EmptyState from './EmptyState.vue'
import LoadingState from './LoadingState.vue'
import type { DataTableColumn } from './table'

withDefaults(
  defineProps<{
    columns: DataTableColumn<T>[]
    rows: T[]
    rowKey: (row: T) => string
    loading?: boolean
    stickyHeader?: boolean
    clickable?: boolean
  }>(),
  { loading: false, stickyHeader: false, clickable: false },
)

const emit = defineEmits<{ 'row-click': [row: T] }>()

defineSlots<{
  [key: `cell-${string}`]: (props: { row: T }) => unknown
  [key: `head-${string}`]: (props: { column: DataTableColumn<T> }) => unknown
  empty?: () => unknown
}>()

const ALIGN_CLASS: Record<'left' | 'center' | 'right', string> = {
  left: 'text-left',
  center: 'text-center',
  right: 'text-right',
}

function cellClass(column: DataTableColumn<T>): string {
  return cn(column.align ? ALIGN_CLASS[column.align] : undefined, column.class)
}

function cellStyle(column: DataTableColumn<T>): Record<string, string> | undefined {
  return column.minWidth ? { minWidth: column.minWidth } : undefined
}

function cellContent(row: T, column: DataTableColumn<T>): string {
  if (column.render) return column.render(row)
  const value = (row as Record<string, unknown>)[column.key]
  if (value === null || value === undefined) return '—'
  return String(value)
}

function onRowClick(row: T) {
  emit('row-click', row)
}
</script>

<template>
  <LoadingState v-if="loading" :rows="5" />
  <slot v-else-if="rows.length === 0" name="empty">
    <EmptyState title="暂无数据" description="当前筛选条件下没有记录。" />
  </slot>
  <div
    v-else
    :class="
      cn(
        'rounded-lg border border-border/60',
        stickyHeader ? 'max-h-[70vh] overflow-auto' : 'overflow-x-auto',
      )
    "
  >
    <table class="w-full caption-bottom text-sm">
      <thead :class="stickyHeader ? 'sticky top-0 z-10 bg-muted/60 backdrop-blur' : 'bg-muted/30'">
        <tr class="border-b border-border/60">
          <th
            v-for="column in columns"
            :key="column.key"
            :class="
              cn(
                'h-10 px-4 text-left align-middle text-xs font-medium uppercase tracking-wide text-muted-foreground',
                cellClass(column),
              )
            "
            :style="cellStyle(column)"
          >
            <slot :name="`head-${column.key}`" :column="column">{{ column.header }}</slot>
          </th>
        </tr>
      </thead>
      <tbody>
        <tr
          v-for="row in rows"
          :key="rowKey(row)"
          :class="
            cn(
              'border-b border-border/60 transition-colors last:border-0 hover:bg-accent/5',
              clickable ? 'cursor-pointer' : '',
            )
          "
          @click="onRowClick(row)"
        >
          <td
            v-for="column in columns"
            :key="column.key"
            :class="cn('px-4 py-3 align-middle', cellClass(column))"
            :style="cellStyle(column)"
          >
            <slot :name="`cell-${column.key}`" :row="row">
              {{ cellContent(row, column) }}
            </slot>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
