<script setup lang="ts">
import { AlertTriangle, ArrowLeft, FileCheck2, PiggyBank, ShieldCheck } from 'lucide-vue-next'
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import type { Currency } from '@/api/contracts'
import AmountBuckets from '@/components/common/AmountBuckets.vue'
import ErrorState from '@/components/common/ErrorState.vue'
import GlassPanel from '@/components/common/GlassPanel.vue'
import LoadingState from '@/components/common/LoadingState.vue'
import PageContainer from '@/components/common/PageContainer.vue'
import PageHeader from '@/components/common/PageHeader.vue'
import BarSeries from '@/components/charts/BarSeries.vue'
import DonutRing from '@/components/charts/DonutRing.vue'
import StatCard from '@/components/charts/StatCard.vue'
import Button from '@/components/ui/Button.vue'
import Card from '@/components/ui/Card.vue'
import CardContent from '@/components/ui/CardContent.vue'
import CardHeader from '@/components/ui/CardHeader.vue'
import CardTitle from '@/components/ui/CardTitle.vue'
import EvidenceList from '@/features/exceptions/components/EvidenceList.vue'
import { useReport } from '@/features/reports/api/useReport'
import ReportAiSummary from '@/features/reports/components/ReportAiSummary.vue'
import { EXCEPTION_TYPE_COLOR, EXCEPTION_TYPE_LABEL } from '@/lib/constants'
import { formatDate, formatNumber, formatPercent } from '@/lib/format'
import { ROUTES } from '@/router/routes'

const route = useRoute()
const router = useRouter()
const taskId = computed(() => (route.params.taskId as string | undefined) ?? undefined)
const report = useReport(taskId)

const data = computed(() => report.data.value)
const isPending = computed(() => report.isPending.value)
const isError = computed(() => report.isError.value)

const segments = computed(
  () =>
    data.value?.typeDistribution.map((item) => ({
      label: EXCEPTION_TYPE_LABEL[item.type],
      value: item.count,
      color: EXCEPTION_TYPE_COLOR[item.type],
    })) ?? [],
)

const handledTotal = computed(() => {
  if (!data.value) return 0
  const result = data.value.handlingResult
  return result.confirmed + result.dismissed + result.pending
})
const confirmedRate = computed(() =>
  data.value && handledTotal.value > 0
    ? data.value.handlingResult.confirmed / handledTotal.value
    : 0,
)

/** 按实际出现的币种分别出图，不做汇率折算 */
const currencies = computed<Currency[]>(
  () => [
    ...new Set<Currency>(
      data.value?.typeDistribution.flatMap(
        (item) => Object.keys(item.amounts) as Currency[],
      ) ?? [],
    ),
  ],
)
</script>

<template>
  <PageContainer>
    <LoadingState v-if="isPending" :rows="5" />
    <ErrorState
      v-else-if="isError || !data"
      title="核验报告加载失败"
      @retry="report.refetch()"
    />
    <template v-else>
      <PageHeader
        title="核验报告"
        :description="`${data.taskName} · 生成于 ${formatDate(data.generatedAt, true)}`"
      >
        <template #actions>
          <Button
            variant="outline"
            @click="router.push(ROUTES.verification.taskDetail(data.taskId))"
          >
            <ArrowLeft class="h-4 w-4" />
            返回核验操作台
          </Button>
        </template>
      </PageHeader>

      <div class="grid min-w-0 gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="核验记录数"
          :value="formatNumber(data.totalChecked)"
          :hint="`通过 ${data.passedCount} · 异常 ${data.exceptionCount}`"
          :icon="FileCheck2"
          tone="primary"
        />
        <StatCard
          label="异常金额"
          :hint="`共识别 ${data.exceptionCount} 项异常 · 按币种分别汇总`"
          :icon="ShieldCheck"
          tone="destructive"
        >
          <AmountBuckets :amounts="data.riskAmounts" />
        </StatCard>
        <StatCard
          label="已确认可追回金额"
          hint="仅统计人工确认的异常 · 确认不代表资金已追回"
          :icon="PiggyBank"
          tone="success"
        >
          <AmountBuckets :amounts="data.recoveredAmounts" />
        </StatCard>
        <StatCard
          label="异常确认率"
          :value="formatPercent(confirmedRate)"
          :hint="`已确认 ${data.handlingResult.confirmed} / 待处理 ${data.handlingResult.pending}`"
          :icon="AlertTriangle"
          tone="warning"
        />
      </div>

      <ReportAiSummary :report="data" />

      <div class="grid min-w-0 gap-4 lg:grid-cols-2">
        <Card class="min-w-0">
          <CardHeader>
            <CardTitle>异常分类</CardTitle>
          </CardHeader>
          <CardContent>
            <DonutRing
              :segments="segments"
              center-label="异常总数"
              :center-value="formatNumber(data.exceptionCount)"
            />
          </CardContent>
        </Card>

        <Card v-if="currencies.length === 0" class="min-w-0">
          <CardHeader>
            <CardTitle>各类异常涉及金额</CardTitle>
          </CardHeader>
          <CardContent>
            <p class="py-10 text-center text-xs text-muted-foreground">本次核验未产生异常金额</p>
          </CardContent>
        </Card>
        <Card v-for="currency in currencies" :key="currency" class="min-w-0">
          <CardHeader>
            <CardTitle>各类异常涉及金额（{{ currency }}）</CardTitle>
          </CardHeader>
          <CardContent>
            <BarSeries
              :currency="currency"
              :data="
                data.typeDistribution
                  .filter((item) => (item.amounts[currency] ?? 0) > 0)
                  .map((item) => ({
                    label: EXCEPTION_TYPE_LABEL[item.type],
                    value: item.amounts[currency] ?? 0,
                  }))
              "
            />
          </CardContent>
        </Card>
      </div>

      <GlassPanel class="p-5">
        <h2 class="pb-3 text-base font-semibold">处理结果</h2>
        <div class="grid gap-4 sm:grid-cols-3">
          <div class="rounded-lg border border-border/60 bg-muted/20 p-4">
            <p class="text-xs text-muted-foreground">已确认</p>
            <p class="tabular text-xl font-semibold text-success-text">
              {{ data.handlingResult.confirmed }}
            </p>
          </div>
          <div class="rounded-lg border border-border/60 bg-muted/20 p-4">
            <p class="text-xs text-muted-foreground">已驳回</p>
            <p class="tabular text-xl font-semibold">{{ data.handlingResult.dismissed }}</p>
          </div>
          <div class="rounded-lg border border-border/60 bg-muted/20 p-4">
            <p class="text-xs text-muted-foreground">待处理</p>
            <p class="tabular text-xl font-semibold text-warning-text">
              {{ data.handlingResult.pending }}
            </p>
          </div>
        </div>
      </GlassPanel>

      <Card>
        <CardHeader>
          <CardTitle>原始证据</CardTitle>
        </CardHeader>
        <CardContent>
          <EvidenceList :evidence="data.evidence" />
        </CardContent>
      </Card>

      <p class="text-xs text-muted-foreground">
        提示：本报告为演示版本，暂不支持 PDF 导出与历史报告管理。
      </p>
    </template>
  </PageContainer>
</template>
