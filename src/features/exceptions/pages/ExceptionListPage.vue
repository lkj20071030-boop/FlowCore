<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ROUTES } from '@/router/routes'
import type { ExceptionItem } from '@/api/contracts'
import AmountText from '@/components/common/AmountText.vue'
import DataTable from '@/components/common/DataTable.vue'
import EmptyState from '@/components/common/EmptyState.vue'
import ErrorState from '@/components/common/ErrorState.vue'
import ExceptionSeverityBadge from '@/components/common/ExceptionSeverityBadge.vue'
import ExceptionStatusBadge from '@/components/common/ExceptionStatusBadge.vue'
import ExceptionTypeBadge from '@/components/common/ExceptionTypeBadge.vue'
import GlassPanel from '@/components/common/GlassPanel.vue'
import PageContainer from '@/components/common/PageContainer.vue'
import PageHeader from '@/components/common/PageHeader.vue'
import type { DataTableColumn } from '@/components/common/table'
import { useExceptions } from '@/features/exceptions/api/useExceptions'
import BatchReviewDialog from '@/features/exceptions/components/BatchReviewDialog.vue'
import BatchReviewToolbar from '@/features/exceptions/components/BatchReviewToolbar.vue'
import ExceptionCardList from '@/features/exceptions/components/ExceptionCardList.vue'
import ExceptionFilterPanel from '@/features/exceptions/components/ExceptionFilterPanel.vue'
import SelectionCheckbox from '@/features/exceptions/components/SelectionCheckbox.vue'
import {
  buildExceptionSearchParams,
  parseExceptionFilters,
  toExceptionQuery,
  type ExceptionFilters,
} from '@/features/exceptions/lib/exceptionFilters'
import { useTasks } from '@/features/verification/api/useVerification'

const route = useRoute()
const router = useRouter()

const filters = computed(() =>
  parseExceptionFilters(new URLSearchParams(route.query as Record<string, string>)),
)

// 筛选条件写入 URL（replace 避免污染浏览历史）
function applyFilters(patch: Partial<ExceptionFilters>) {
  const merged: ExceptionFilters = {
    ...parseExceptionFilters(new URLSearchParams(route.query as Record<string, string>)),
    ...patch,
  }
  // 币种切回「全部」时排序失效，避免跨币种比较差额
  if (merged.currency === 'all') merged.sort = undefined
  void router.replace({ query: Object.fromEntries(buildExceptionSearchParams(merged).entries()) })
}

function resetFilters() {
  void router.replace({ query: {} })
}

const query = computed(() => toExceptionQuery(filters.value))
const { data: exceptionPage, isPending, isError, refetch } = useExceptions(query)
// 任务下拉数据：仅在本页调用一次
const { data: taskPage } = useTasks(1, 50)

const rows = computed(() => exceptionPage.value?.list)

// URL 中的 taskId 若不在任务列表内，回退为全部任务
watch(
  [() => filters.value.taskId, taskPage],
  () => {
    const taskId = filters.value.taskId
    const tasks = taskPage.value
    if (!taskId || !tasks) return
    if (tasks.list.some((task) => task.id === taskId)) return
    applyFilters({ taskId: undefined })
  },
  { immediate: true },
)

const selectedIds = ref<Set<string>>(new Set())
const batchStatus = ref<'confirmed' | 'dismissed' | null>(null)

// 列表刷新或筛选变化后，清理已不存在 / 已非待确认的选中项
watch(rows, (next) => {
  if (!next) return
  const validIds = new Set(next.filter((row) => row.status === 'open').map((row) => row.id))
  const prev = selectedIds.value
  let changed = false
  const nextSelected = new Set<string>()
  prev.forEach((id) => {
    if (validIds.has(id)) nextSelected.add(id)
    else changed = true
  })
  if (changed) selectedIds.value = nextSelected
})

const selectableRows = computed(() => (rows.value ?? []).filter((row) => row.status === 'open'))
const selectedIdList = computed(() => Array.from(selectedIds.value))
const selectedCount = computed(() => selectedIds.value.size)
const allSelected = computed(
  () =>
    selectableRows.value.length > 0 &&
    selectableRows.value.every((row) => selectedIds.value.has(row.id)),
)
const someSelected = computed(() => selectableRows.value.some((row) => selectedIds.value.has(row.id)))

function toggleRow(id: string, checked: boolean) {
  const next = new Set(selectedIds.value)
  if (checked) next.add(id)
  else next.delete(id)
  selectedIds.value = next
}

function toggleAll(checked: boolean) {
  const next = new Set(selectedIds.value)
  selectableRows.value.forEach((row) => {
    if (checked) next.add(row.id)
    else next.delete(row.id)
  })
  selectedIds.value = next
}

function clearSelection() {
  selectedIds.value = new Set()
}

function openBatch(status: 'confirmed' | 'dismissed') {
  batchStatus.value = status
}

function onBatchOpenChange(open: boolean) {
  if (!open) batchStatus.value = null
}

function openDetail(row: ExceptionItem) {
  void router.push(ROUTES.exceptions.detail(row.id))
}

const rowKey = (row: ExceptionItem) => row.id

const columns: DataTableColumn<ExceptionItem>[] = [
  {
    key: 'select',
    header: '',
    class: 'w-10',
    minWidth: '40px',
  },
  {
    key: 'title',
    header: '异常项',
    class: 'w-[220px]',
    minWidth: '220px',
  },
  {
    key: 'type',
    header: '类型',
    class: 'w-24 whitespace-nowrap',
    minWidth: '96px',
  },
  {
    key: 'severity',
    header: '风险等级',
    class: 'w-24 whitespace-nowrap',
    minWidth: '96px',
  },
  {
    key: 'diffAmount',
    header: '差额',
    class: 'w-[140px] whitespace-nowrap',
    minWidth: '140px',
    align: 'right',
  },
  {
    key: 'status',
    header: '状态',
    class: 'w-[88px] whitespace-nowrap',
    minWidth: '88px',
  },
]
</script>

<template>
  <PageContainer>
    <PageHeader title="异常中心" description="跨任务汇总异常费用，支持筛选与人工确认" />

    <ExceptionFilterPanel
      :filters="filters"
      :total="exceptionPage?.total ?? 0"
      :tasks="taskPage?.list ?? []"
      @change="applyFilters"
      @reset="resetFilters"
    />

    <BatchReviewToolbar :selected-count="selectedCount" @open-review="openBatch" />

    <GlassPanel class="p-4 md:p-5">
      <ErrorState v-if="isError" @retry="refetch" />
      <template v-else>
        <!-- 桌面端表格 -->
        <div class="hidden md:block">
          <DataTable
            :columns="columns"
            :rows="rows ?? []"
            :row-key="rowKey"
            :loading="isPending"
            sticky-header
            clickable
            @row-click="openDetail"
          >
            <template #head-select>
              <SelectionCheckbox
                :checked="allSelected"
                :indeterminate="someSelected && !allSelected"
                :disabled="selectableRows.length === 0"
                aria-label="全选待确认异常"
                @change="toggleAll"
              />
            </template>
            <template #cell-select="{ row }">
              <div class="flex items-center justify-center" @click.stop>
                <SelectionCheckbox
                  :checked="selectedIds.has(row.id)"
                  :disabled="row.status !== 'open'"
                  :aria-label="`选择异常 ${row.title}`"
                  @change="(checked) => toggleRow(row.id, checked)"
                />
              </div>
            </template>
            <template #cell-title="{ row }">
              <div class="space-y-0.5">
                <p class="max-w-[320px] truncate font-medium" :title="row.title">
                  {{ row.title }}
                </p>
                <p
                  class="line-clamp-1 max-w-[320px] text-xs text-muted-foreground"
                  :title="row.description"
                >
                  {{ row.description }}
                </p>
              </div>
            </template>
            <template #cell-type="{ row }">
              <ExceptionTypeBadge :type="row.type" />
            </template>
            <template #cell-severity="{ row }">
              <ExceptionSeverityBadge :severity="row.severity" />
            </template>
            <template #cell-diffAmount="{ row }">
              <AmountText :value="row.diffAmount" :currency="row.currency" variant="diff" />
            </template>
            <template #cell-status="{ row }">
              <ExceptionStatusBadge :status="row.status" />
            </template>
            <template #empty>
              <EmptyState title="暂无异常记录" description="当前筛选条件下没有异常费用。" />
            </template>
          </DataTable>
        </div>

        <!-- 移动端卡片列表 -->
        <div class="md:hidden">
          <ExceptionCardList
            :rows="rows ?? []"
            :loading="isPending"
            :selected-ids="selectedIds"
            @toggle-row="toggleRow"
            @open-detail="openDetail"
          />
        </div>
      </template>
    </GlassPanel>

    <BatchReviewDialog
      :ids="selectedIdList"
      :status="batchStatus ?? 'confirmed'"
      :open="batchStatus !== null"
      @update:open="onBatchOpenChange"
      @reviewed="clearSelection"
    />
  </PageContainer>
</template>
