<script setup lang="ts">
import {
  AlertTriangle,
  FileCheck2,
  Info,
  PiggyBank,
  ShieldAlert,
  ShieldCheck,
  Wallet,
} from 'lucide-vue-next'
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import type { VerificationTask } from '@/api/contracts'
import AmountBuckets from '@/components/common/AmountBuckets.vue'
import DataTable from '@/components/common/DataTable.vue'
import EmptyState from '@/components/common/EmptyState.vue'
import ErrorState from '@/components/common/ErrorState.vue'
import GlassPanel from '@/components/common/GlassPanel.vue'
import LoadingState from '@/components/common/LoadingState.vue'
import PageContainer from '@/components/common/PageContainer.vue'
import PageHeader from '@/components/common/PageHeader.vue'
import TaskStatusBadge from '@/components/common/TaskStatusBadge.vue'
import type { DataTableColumn } from '@/components/common/table'
import BarSeries from '@/components/charts/BarSeries.vue'
import DonutRing from '@/components/charts/DonutRing.vue'
import StatCard from '@/components/charts/StatCard.vue'
import Button from '@/components/ui/Button.vue'
import Card from '@/components/ui/Card.vue'
import CardContent from '@/components/ui/CardContent.vue'
import CardHeader from '@/components/ui/CardHeader.vue'
import CardTitle from '@/components/ui/CardTitle.vue'
import TodoCard from '@/features/dashboard/components/TodoCard.vue'
import { useExceptions } from '@/features/exceptions/api/useExceptions'
import { useDashboardOverview } from '@/features/reports/api/useReport'
import { useTasks } from '@/features/verification/api/useVerification'
import { EXCEPTION_TYPE_COLOR, EXCEPTION_TYPE_LABEL } from '@/lib/constants'
import {
  accumulateAmounts,
  formatCurrency,
  formatDate,
  formatNumber,
  toMoneyList,
} from '@/lib/format'
import { ROUTES } from '@/router/routes'

/** 金额口径：不同币种分别汇总，不做汇率折算 */
const CURRENCY_SCOPE_HINT = '按币种分别汇总，不做汇率折算'

const router = useRouter()
const overview = useDashboardOverview()
const tasks = useTasks(1, 5)
const openExceptions = useExceptions({ status: 'open', pageSize: 100 })

const overviewData = computed(() => overview.data.value)
const taskList = computed(() => tasks.data.value?.list ?? [])
const openList = computed(() => openExceptions.data.value?.list ?? [])

/** 待确认异常列表：用于汇总待确认金额与高风险数量 */
const pendingAmounts = computed(() =>
  toMoneyList(
    accumulateAmounts(
      openList.value.map((item) => ({ amount: item.diffAmount, currency: item.currency })),
    ),
  ),
)
const highRiskCount = computed(
  () => openList.value.filter((item) => item.severity === 'high').length,
)

const isPending = computed(() => overview.isPending.value || openExceptions.isPending.value)
const isError = computed(() => overview.isError.value || openExceptions.isError.value)

function retryAll() {
  void overview.refetch()
  void openExceptions.refetch()
}

const segments = computed(
  () =>
    overviewData.value?.typeDistribution.map((item) => ({
      label: EXCEPTION_TYPE_LABEL[item.type],
      value: item.count,
      color: EXCEPTION_TYPE_COLOR[item.type],
    })) ?? [],
)
/** 无有效计数 / 金额时展示空态，避免图表区域空白无提示 */
const hasDistribution = computed(() => segments.value.some((segment) => segment.value > 0))
const hasTrend = computed(
  () => overviewData.value?.trend.some((item) => item.amount > 0) ?? false,
)

const columns: DataTableColumn<VerificationTask>[] = [
  { key: 'name', header: '任务名称' },
  { key: 'status', header: '状态' },
  { key: 'createdAt', header: '创建时间' },
  { key: 'action', header: '操作', class: 'text-right' },
]

function goTask(taskId: string) {
  void router.push(ROUTES.verification.taskDetail(taskId))
}
</script>

<template>
  <PageContainer>
    <PageHeader title="经营总览" description="核验规模、资金风险与已确认可追回金额">
      <template #actions>
        <Button @click="router.push(ROUTES.verification.upload)">发起新核验</Button>
      </template>
    </PageHeader>

    <LoadingState v-if="isPending" :rows="4" />
    <ErrorState v-else-if="isError" @retry="retryAll" />
    <template v-else-if="overviewData">
      <section class="space-y-3">
        <div class="flex flex-wrap items-baseline gap-x-2 gap-y-1">
          <h2 class="text-base font-semibold">今日待办</h2>
          <p class="text-xs text-muted-foreground">优先处理待确认异常与高风险项</p>
        </div>
        <div class="grid min-w-0 gap-4 md:grid-cols-2 xl:grid-cols-3">
          <TodoCard
            label="待确认异常"
            hint="等待人工确认，确认后计入可追回金额"
            :icon="AlertTriangle"
            tone="warning"
            :to="`${ROUTES.exceptions.root}?status=open`"
            action-label="去处理"
          >
            {{ formatNumber(openExceptions.data.value?.total ?? 0) }}
          </TodoCard>

          <TodoCard
            label="待确认金额"
            hint="按币种分别汇总，不做汇率折算"
            :icon="Wallet"
            tone="destructive"
            :to="`${ROUTES.exceptions.root}?status=open`"
            action-label="查看明细"
          >
            <span v-if="pendingAmounts.length === 0" class="tabular">{{ formatNumber(0, 2) }}</span>
            <div v-else class="space-y-0.5">
              <div
                v-for="item in pendingAmounts"
                :key="item.currency"
                class="flex items-baseline justify-between gap-3"
              >
                <span class="text-xs font-medium tracking-wide text-muted-foreground">
                  {{ item.currency }}
                </span>
                <span class="tabular text-xl leading-tight">
                  {{ formatCurrency(item.amount, item.currency) }}
                </span>
              </div>
            </div>
          </TodoCard>

          <TodoCard
            label="高风险待复核"
            hint="待确认异常中风险等级为高的项目"
            :icon="ShieldAlert"
            tone="destructive"
            :to="`${ROUTES.exceptions.root}?status=open&severity=high`"
            action-label="优先复核"
          >
            {{ formatNumber(highRiskCount) }}
          </TodoCard>
        </div>
      </section>

      <div class="grid min-w-0 gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="累计核验记录"
          :value="formatNumber(overviewData.totalChecked)"
          :hint="`共 ${overviewData.totalTasks} 个核验任务`"
          :icon="FileCheck2"
          tone="primary"
        />
        <StatCard
          label="识别异常"
          :value="formatNumber(overviewData.exceptionCount)"
          hint="重复收费 / 费率差异 / 金额异常 / 缺少凭据"
          :icon="AlertTriangle"
          tone="warning"
        />
        <StatCard
          label="风险金额"
          :hint="CURRENCY_SCOPE_HINT"
          :icon="ShieldCheck"
          tone="destructive"
        >
          <AmountBuckets :amounts="overviewData.riskAmounts" />
        </StatCard>
        <StatCard
          label="已确认可追回金额"
          :hint="`仅统计人工确认的异常 · ${CURRENCY_SCOPE_HINT}`"
          :icon="PiggyBank"
          tone="success"
        >
          <AmountBuckets :amounts="overviewData.recoveredAmounts" />
        </StatCard>
      </div>

      <p class="flex items-start gap-2 rounded-lg border border-border/60 bg-muted/20 px-4 py-3 text-xs text-muted-foreground">
        <Info class="mt-0.5 h-3.5 w-3.5 shrink-0" />
        <span>
          金额口径：仅统计人工确认（已确认）异常的可追回金额，待确认与已驳回不计入；确认不代表资金已追回，多币种按币种分别列示，不做汇率折算。
        </span>
      </p>

      <div class="grid min-w-0 gap-4 lg:grid-cols-2">
        <Card class="min-w-0">
          <CardHeader>
            <CardTitle>异常类型分布</CardTitle>
          </CardHeader>
          <CardContent>
            <DonutRing
              v-if="hasDistribution"
              :segments="segments"
              center-label="异常总数"
              :center-value="formatNumber(overviewData.exceptionCount)"
            />
            <EmptyState
              v-else
              title="暂无异常类型分布"
              description="当前统计周期内未识别到异常记录。"
            />
          </CardContent>
        </Card>

        <Card class="min-w-0">
          <CardHeader>
            <CardTitle>近 6 个月风险金额趋势（{{ overviewData.trendCurrency }}）</CardTitle>
          </CardHeader>
          <CardContent>
            <BarSeries
              v-if="hasTrend"
              :currency="overviewData.trendCurrency"
              :data="overviewData.trend.map((item) => ({ label: item.period.slice(5), value: item.amount }))"
            />
            <EmptyState
              v-else
              title="暂无风险金额趋势"
              description="近 6 个月暂无可对比的风险金额记录。"
            />
          </CardContent>
        </Card>
      </div>

      <GlassPanel class="p-5" level="card">
        <div class="flex items-center justify-between pb-4">
          <h2 class="text-base font-semibold">最近核验任务</h2>
          <Button variant="ghost" size="sm" @click="router.push(ROUTES.verification.tasks)">
            全部任务
          </Button>
        </div>
        <DataTable
          :columns="columns"
          :rows="taskList"
          :row-key="(row) => row.id"
          :loading="tasks.isPending.value"
          clickable
          @row-click="(row) => goTask(row.id)"
        >
          <template #cell-name="{ row }">
            <span class="font-medium">{{ row.name }}</span>
          </template>
          <template #cell-status="{ row }">
            <TaskStatusBadge :status="row.status" />
          </template>
          <template #cell-createdAt="{ row }">
            <span class="text-muted-foreground">{{ formatDate(row.createdAt, true) }}</span>
          </template>
          <template #cell-action="{ row }">
            <Button variant="ghost" size="sm" @click.stop="goTask(row.id)">查看</Button>
          </template>
        </DataTable>
      </GlassPanel>
    </template>
  </PageContainer>
</template>
