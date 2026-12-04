<script setup lang="ts">
import {
  AlertTriangle,
  ArrowLeft,
  CheckCheck,
  FileBarChart2,
  ListChecks,
  Loader2,
  Sparkles,
} from 'lucide-vue-next'
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import type { BillRecord, ContractRate, ExceptionItem } from '@/api/contracts'
import { resolveErrorMessage } from '@/api/errors'
import AmountBuckets from '@/components/common/AmountBuckets.vue'
import AmountText from '@/components/common/AmountText.vue'
import DataTable from '@/components/common/DataTable.vue'
import EmptyState from '@/components/common/EmptyState.vue'
import ErrorState from '@/components/common/ErrorState.vue'
import LoadingState from '@/components/common/LoadingState.vue'
import PageContainer from '@/components/common/PageContainer.vue'
import PageHeader from '@/components/common/PageHeader.vue'
import ExceptionStatusBadge from '@/components/common/ExceptionStatusBadge.vue'
import ExceptionTypeBadge from '@/components/common/ExceptionTypeBadge.vue'
import TaskStatusBadge from '@/components/common/TaskStatusBadge.vue'
import type { DataTableColumn } from '@/components/common/table'
import StatCard from '@/components/charts/StatCard.vue'
import Badge from '@/components/ui/Badge.vue'
import Button from '@/components/ui/Button.vue'
import Card from '@/components/ui/Card.vue'
import CardContent from '@/components/ui/CardContent.vue'
import CardHeader from '@/components/ui/CardHeader.vue'
import CardTitle from '@/components/ui/CardTitle.vue'
import { useExceptions } from '@/features/exceptions/api/useExceptions'
import BatchReviewDialog from '@/features/exceptions/components/BatchReviewDialog.vue'
import ConfidenceBadge from '@/features/exceptions/components/ConfidenceBadge.vue'
import ExceptionReviewDialog from '@/features/exceptions/components/ExceptionReviewDialog.vue'
import SelectionCheckbox from '@/features/exceptions/components/SelectionCheckbox.vue'
import { useBillRecords, useContractRates, useTask } from '@/features/verification/api/useVerification'
import {
  AI_CONFIDENCE_THRESHOLD,
  AI_DISCLAIMER,
  AI_SUGGESTION_LABEL,
  AI_SUGGESTION_TONE,
  TASK_STATUS_LABEL,
} from '@/lib/constants'
import { accumulateAmounts, formatDate, formatNumber } from '@/lib/format'
import { ROUTES } from '@/router/routes'
import { cn } from '@/lib/utils'

const route = useRoute()
const router = useRouter()
const taskId = computed(() => String(route.params.taskId ?? ''))

const task = useTask(taskId)
const exceptions = useExceptions(
  computed(() => ({ taskId: taskId.value })),
  { enabled: computed(() => task.data.value?.status === 'completed') },
)
const contractRates = useContractRates(taskId)
const billRecords = useBillRecords(taskId)

const detail = computed(() => task.data.value)
const isCompleted = computed(() => detail.value?.status === 'completed')
const exceptionRows = computed(() => exceptions.data.value?.list ?? [])

const riskAmounts = computed(
  () =>
    detail.value?.summary?.riskAmounts ??
    accumulateAmounts(
      exceptionRows.value.map((item) => ({ amount: item.diffAmount, currency: item.currency })),
    ),
)
const confirmedAmounts = computed(() =>
  accumulateAmounts(
    exceptionRows.value
      .filter((item) => item.status === 'confirmed')
      .map((item) => ({ amount: item.recoverableAmount ?? 0, currency: item.currency })),
  ),
)

// 高置信异常：仅统计待处理（open）且置信度达到阈值的条目，作为人工复核优先级提示
const openRows = computed(() => exceptionRows.value.filter((item) => item.status === 'open'))
const highConfidenceOpenRows = computed(() =>
  openRows.value.filter((item) => item.ai.confidence >= AI_CONFIDENCE_THRESHOLD),
)
const highConfidenceOpenCount = computed(() => highConfidenceOpenRows.value.length)
const hasOpenRows = computed(() => isCompleted.value && openRows.value.length > 0)
const openExceptionsLink = computed(
  () =>
    `${ROUTES.exceptions.root}?taskId=${encodeURIComponent(taskId.value)}&status=open`,
)

const selectedIds = ref<string[]>([])
const reviewTarget = ref<ExceptionItem | null>(null)
const batchOpen = ref(false)
const activeTab = ref<'exceptions' | 'contracts' | 'bills'>('exceptions')

// 仅待确认异常可批量处理，过滤掉状态已变更的残留选择
const selectedOpenIds = computed(() =>
  selectedIds.value.filter((id) => openRows.value.some((item) => item.id === id)),
)
const allOpenSelected = computed(
  () => openRows.value.length > 0 && selectedOpenIds.value.length === openRows.value.length,
)

const reviewOpen = computed({
  get: () => reviewTarget.value !== null,
  set: (open: boolean) => {
    if (!open) reviewTarget.value = null
  },
})

function toggleRow(id: string, checked: boolean) {
  selectedIds.value = checked
    ? selectedIds.value.includes(id)
      ? selectedIds.value
      : [...selectedIds.value, id]
    : selectedIds.value.filter((item) => item !== id)
}

const exceptionColumns: DataTableColumn<ExceptionItem>[] = [
  { key: 'select', header: '', class: 'w-10', minWidth: '40px' },
  { key: 'title', header: '异常项', minWidth: '240px' },
  { key: 'type', header: '类型', minWidth: '96px' },
  { key: 'aiConfidence', header: 'AI 置信度', minWidth: '110px', class: 'whitespace-nowrap' },
  { key: 'aiSuggestion', header: 'AI 建议', minWidth: '120px', class: 'whitespace-nowrap' },
  { key: 'diffAmount', header: '差额', minWidth: '140px', align: 'right', class: 'whitespace-nowrap' },
  { key: 'status', header: '状态', minWidth: '88px', class: 'whitespace-nowrap' },
  { key: 'action', header: '操作', minWidth: '180px', align: 'right' },
]

const contractColumns: DataTableColumn<ContractRate>[] = [
  { key: 'chargeItem', header: '费用项' },
  { key: 'carrier', header: '承运商' },
  { key: 'lane', header: '航线' },
  { key: 'unit', header: '单位' },
  { key: 'rate', header: '费率' },
  { key: 'effective', header: '生效期' },
]

const billColumns: DataTableColumn<BillRecord>[] = [
  { key: 'sourceRow', header: '行号' },
  { key: 'chargeItem', header: '费用项' },
  { key: 'amount', header: '金额' },
  { key: 'quantity', header: '数量/单位' },
  { key: 'occurredAt', header: '发生日期' },
]

const TABS = [
  { key: 'exceptions', label: '异常清单' },
  { key: 'contracts', label: '合同费率' },
  { key: 'bills', label: '账单原始记录' },
] as const

function goBack() {
  void router.push(ROUTES.verification.tasks)
}

function goReport() {
  void router.push(ROUTES.reports.detail(taskId.value))
}

function confirmHighConfidence() {
  selectedIds.value = highConfidenceOpenRows.value.map((item) => item.id)
  batchOpen.value = true
}
</script>

<template>
  <PageContainer>
    <LoadingState v-if="task.isPending.value" :rows="5" />
    <ErrorState v-else-if="task.isError.value || !detail" title="任务加载失败" @retry="task.refetch()" />
    <template v-else>
      <PageHeader
        :title="detail.name"
        :description="`编号 ${detail.id} · 创建于 ${formatDate(detail.createdAt, true)}${
          hasOpenRows ? ` · ${openRows.length} 项待确认` : ''
        }`"
      >
        <template #actions>
          <Button variant="outline" @click="goBack">
            <ArrowLeft class="h-4 w-4" />
            返回列表
          </Button>
          <template v-if="hasOpenRows">
            <Button
              variant="outline"
              :disabled="!isCompleted"
              :title="isCompleted ? undefined : '核验完成后可查看报告'"
              @click="goReport"
            >
              <FileBarChart2 class="h-4 w-4" />
              查看核验报告
            </Button>
            <Button @click="router.push(openExceptionsLink)">
              <ListChecks class="h-4 w-4" />
              处理剩余异常（{{ openRows.length }}）
            </Button>
          </template>
          <Button
            v-else
            :disabled="!isCompleted"
            :title="isCompleted ? undefined : '核验完成后可查看报告'"
            @click="goReport"
          >
            <FileBarChart2 class="h-4 w-4" />
            查看核验报告
          </Button>
        </template>
      </PageHeader>

      <div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="核验进度"
          :value="`${formatNumber(detail.progress)}%`"
          :hint="TASK_STATUS_LABEL[detail.status]"
          tone="primary"
        />
        <StatCard
          label="核验记录"
          :value="formatNumber(detail.summary?.totalChecked ?? 0)"
          hint="账单条目数"
        />
        <StatCard label="风险金额" hint="按币种分别汇总，不做汇率折算" tone="destructive">
          <AmountBuckets :amounts="riskAmounts" />
        </StatCard>
        <StatCard label="已确认可追回金额" hint="仅统计人工确认的异常，不代表已到账" tone="success">
          <AmountBuckets :amounts="confirmedAmounts" />
        </StatCard>
      </div>

      <!-- 顶部 AI 风险提示：存在高置信待确认异常时提示人工复核，并提供批量确认入口 -->
      <div
        v-if="highConfidenceOpenCount > 0"
        role="status"
        class="flex flex-wrap items-start gap-2 rounded-lg border border-border/60 bg-muted/30 px-4 py-3"
      >
        <AlertTriangle class="mt-0.5 h-4 w-4 shrink-0 text-warning-text" />
        <div class="min-w-0 flex-1 space-y-0.5">
          <p class="text-sm">
            AI 识别到
            <span class="tabular font-medium">{{ highConfidenceOpenCount }}</span>
            项高置信异常（置信度 ≥ {{ Math.round(AI_CONFIDENCE_THRESHOLD * 100) }}%），建议优先人工复核
          </p>
          <p class="text-xs text-muted-foreground">{{ AI_DISCLAIMER }}</p>
        </div>
        <Button size="sm" variant="outline" class="ml-auto" @click="confirmHighConfidence">
          <Sparkles class="h-4 w-4" />
          批量确认高置信
        </Button>
      </div>

      <div>
        <div class="inline-flex h-9 items-center justify-center overflow-x-auto rounded-lg bg-muted p-1 text-muted-foreground">
          <button
            v-for="tab in TABS"
            :key="tab.key"
            type="button"
            :class="
              cn(
                'inline-flex items-center whitespace-nowrap rounded-md px-3 py-1 text-sm font-medium transition-all',
                activeTab === tab.key
                  ? 'bg-background text-foreground shadow-sm'
                  : 'hover:text-foreground',
              )
            "
            @click="activeTab = tab.key"
          >
            {{ tab.label }}
          </button>
        </div>

        <div v-if="activeTab === 'exceptions'" class="mt-3">
          <Card>
            <CardHeader class="flex-row flex-wrap items-center justify-between gap-2 space-y-0">
              <CardTitle>异常清单</CardTitle>
              <div class="flex flex-wrap items-center gap-2">
                <template v-if="selectedOpenIds.length > 0">
                  <span class="text-xs text-muted-foreground">
                    已选
                    <span class="tabular font-medium text-foreground">{{ selectedOpenIds.length }}</span>
                    项
                  </span>
                  <Button size="sm" variant="ghost" @click="selectedIds = []">清空</Button>
                  <Button size="sm" @click="batchOpen = true">
                    <CheckCheck class="h-4 w-4" />
                    批量确认
                  </Button>
                </template>
                <TaskStatusBadge :status="detail.status" />
              </div>
            </CardHeader>
            <CardContent>
              <DataTable
                v-if="isCompleted"
                :columns="exceptionColumns"
                :rows="exceptionRows"
                :row-key="(row) => row.id"
                :loading="exceptions.isPending.value"
                sticky-header
              >
                <template #head-select>
                  <SelectionCheckbox
                    :checked="allOpenSelected"
                    :indeterminate="selectedOpenIds.length > 0 && !allOpenSelected"
                    :disabled="openRows.length === 0"
                    ariaLabel="全选待确认异常"
                    @change="(checked) => (selectedIds = checked ? openRows.map((item) => item.id) : [])"
                  />
                </template>
                <template #cell-select="{ row }">
                  <SelectionCheckbox
                    v-if="row.status === 'open'"
                    :checked="selectedIds.includes(row.id)"
                    :ariaLabel="`选择异常：${row.title}`"
                    @change="(checked) => toggleRow(row.id, checked)"
                  />
                  <span v-else class="text-xs text-muted-foreground">—</span>
                </template>
                <template #cell-title="{ row }">
                  <div class="space-y-0.5">
                    <p class="truncate font-medium">{{ row.title }}</p>
                    <p class="line-clamp-1 max-w-[320px] text-xs text-muted-foreground">
                      {{ row.description }}
                    </p>
                  </div>
                </template>
                <template #cell-type="{ row }">
                  <ExceptionTypeBadge :type="row.type" />
                </template>
                <template #cell-aiConfidence="{ row }">
                  <ConfidenceBadge :confidence="row.ai.confidence" />
                </template>
                <template #cell-aiSuggestion="{ row }">
                  <Badge :tone="AI_SUGGESTION_TONE[row.ai.suggestion]">
                    {{ AI_SUGGESTION_LABEL[row.ai.suggestion] }}
                  </Badge>
                </template>
                <template #cell-diffAmount="{ row }">
                  <AmountText :value="row.diffAmount" :currency="row.currency" variant="diff" />
                </template>
                <template #cell-status="{ row }">
                  <ExceptionStatusBadge :status="row.status" />
                </template>
                <template #cell-action="{ row }">
                  <div class="flex justify-end gap-1">
                    <Button variant="ghost" size="sm" @click.stop="reviewTarget = row">
                      人工确认
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      @click.stop="router.push(ROUTES.exceptions.detail(row.id))"
                    >
                      证据详情
                    </Button>
                  </div>
                </template>
                <template #empty>
                  <ErrorState
                    v-if="exceptions.isError.value"
                    title="异常清单加载失败"
                    :message="resolveErrorMessage(exceptions.error.value)"
                    @retry="exceptions.refetch()"
                  />
                  <EmptyState
                    v-else
                    title="未发现异常"
                    description="本次核验未识别到费用异常。"
                  />
                </template>
              </DataTable>
              <div
                v-else
                class="flex flex-col items-center gap-2 py-10 text-sm text-muted-foreground"
              >
                <p v-if="detail.status === 'failed'" class="text-destructive-text">
                  核验失败：{{ detail.failureReason ?? '请稍后重试' }}
                </p>
                <template v-else>
                  <Loader2 class="h-5 w-5 animate-spin text-primary" />
                  <p>{{ TASK_STATUS_LABEL[detail.status] }} · 已完成 {{ detail.progress }}%</p>
                  <p class="text-xs">
                    演示环境会自动推进进度，完成后展示异常清单与人工确认入口。
                  </p>
                </template>
              </div>
            </CardContent>
          </Card>
        </div>

        <div v-else-if="activeTab === 'contracts'" class="mt-3">
          <Card>
            <CardHeader>
              <CardTitle>合同费率</CardTitle>
            </CardHeader>
            <CardContent>
              <ErrorState
                v-if="contractRates.isError.value"
                title="合同费率加载失败"
                :message="resolveErrorMessage(contractRates.error.value)"
                @retry="contractRates.refetch()"
              />
              <DataTable
                v-else
                :columns="contractColumns"
                :rows="contractRates.data.value ?? []"
                :row-key="(row) => row.id"
                :loading="contractRates.isPending.value"
              >
                <template #cell-rate="{ row }">
                  <AmountText :value="row.rate" :currency="row.currency" />
                </template>
                <template #cell-effective="{ row }">
                  <span class="text-xs text-muted-foreground">
                    {{ row.effectiveFrom }} ~ {{ row.effectiveTo }}
                  </span>
                </template>
              </DataTable>
            </CardContent>
          </Card>
        </div>

        <div v-else class="mt-3">
          <Card>
            <CardHeader>
              <CardTitle>账单原始记录</CardTitle>
            </CardHeader>
            <CardContent>
              <ErrorState
                v-if="billRecords.isError.value"
                title="账单记录加载失败"
                :message="resolveErrorMessage(billRecords.error.value)"
                @retry="billRecords.refetch()"
              />
              <DataTable
                v-else
                :columns="billColumns"
                :rows="billRecords.data.value ?? []"
                :row-key="(row) => row.id"
                :loading="billRecords.isPending.value"
              >
                <template #cell-sourceRow="{ row }">第 {{ row.sourceRow }} 行</template>
                <template #cell-amount="{ row }">
                  <AmountText :value="row.amount" :currency="row.currency" />
                </template>
                <template #cell-quantity="{ row }">{{ row.quantity }} {{ row.unit }}</template>
              </DataTable>
            </CardContent>
          </Card>
        </div>
      </div>

      <ExceptionReviewDialog
        v-if="reviewTarget"
        v-model:open="reviewOpen"
        :exception="reviewTarget"
      />

      <BatchReviewDialog
        v-model:open="batchOpen"
        :ids="selectedOpenIds"
        status="confirmed"
        @reviewed="selectedIds = []"
      />
    </template>
  </PageContainer>
</template>
