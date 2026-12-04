<script setup lang="ts">
import { Sparkles } from 'lucide-vue-next'
import { computed } from 'vue'
import type { ExceptionTypeStat, VerificationReport } from '@/api/contracts'
import GlassPanel from '@/components/common/GlassPanel.vue'
import Badge from '@/components/ui/Badge.vue'
import {
  AI_DISCLAIMER,
  EXCEPTION_TYPE_LABEL,
  MOCK_DATA_LABEL,
} from '@/lib/constants'
import { formatAmountBuckets, formatNumber } from '@/lib/format'

const props = defineProps<{ report: VerificationReport }>()

/** 取异常数量最多的类型，用于摘要中的主要异常描述 */
function pickDominantType(items: ExceptionTypeStat[]): ExceptionTypeStat | undefined {
  return items.reduce<ExceptionTypeStat | undefined>((best, item) => {
    if (item.count <= 0) return best
    return best === undefined || item.count > best.count ? item : best
  }, undefined)
}

const dominant = computed(() => pickDominantType(props.report.typeDistribution))
const hasRecovered = computed(() =>
  Object.values(props.report.recoveredAmounts).some((amount) => (amount ?? 0) > 0),
)
const pending = computed(() => props.report.handlingResult.pending)

const summary = computed(() => {
  const typeClause = dominant.value
    ? `，主要集中在${EXCEPTION_TYPE_LABEL[dominant.value.type]}类`
    : ''
  const recoveredClause = hasRecovered.value
    ? `已确认可追回金额 ${formatAmountBuckets(props.report.recoveredAmounts)}`
    : '暂未形成已确认可追回金额'
  const pendingClause =
    pending.value > 0 ? `仍有 ${formatNumber(pending.value)} 项待处理` : '异常已全部处理完毕'

  return props.report.exceptionCount === 0
    ? `本次共核验 ${formatNumber(props.report.totalChecked)} 条记录，未发现异常，费用结构与核验规则一致，暂无待处理事项。`
    : `本次共核验 ${formatNumber(props.report.totalChecked)} 条记录，识别 ${formatNumber(props.report.exceptionCount)} 项异常${typeClause}；${recoveredClause}，${pendingClause}。`
})
</script>

<template>
  <GlassPanel class="p-5">
    <div class="flex flex-wrap items-center gap-2 pb-3">
      <span class="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/12 text-primary">
        <Sparkles class="h-4 w-4" />
      </span>
      <h2 class="text-base font-semibold">AI 核验结论</h2>
      <Badge tone="muted">{{ MOCK_DATA_LABEL }}</Badge>
    </div>
    <p class="text-sm leading-relaxed">
      <span class="font-medium text-foreground">结论：</span>
      {{ summary }}
    </p>
    <p class="pt-3 text-xs text-muted-foreground">{{ AI_DISCLAIMER }}</p>
  </GlassPanel>
</template>
