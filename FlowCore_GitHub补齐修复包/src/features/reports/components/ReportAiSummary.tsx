import { Sparkles } from 'lucide-react'
import type { ExceptionTypeStat, VerificationReport } from '@/api/contracts'
import { GlassPanel } from '@/components/common/GlassPanel'
import { Badge } from '@/components/ui/badge'
import { AI_DISCLAIMER, EXCEPTION_TYPE_LABEL, MOCK_DATA_LABEL } from '@/lib/constants'
import { formatAmountBuckets, formatNumber } from '@/lib/format'
import { cn } from '@/lib/utils'

export interface ReportAiSummaryProps {
  report: VerificationReport
  className?: string
}

/** 取异常数量最多的类型，用于摘要中的主要异常描述 */
function pickDominantType(items: ExceptionTypeStat[]): ExceptionTypeStat | undefined {
  return items.reduce<ExceptionTypeStat | undefined>((best, item) => {
    if (item.count <= 0) return best
    return best === undefined || item.count > best.count ? item : best
  }, undefined)
}

/**
 * AI 核验结论（演示）：
 * 仅基于报告接口已有字段做规则化归纳，不发起额外请求，也不虚构后端字段。
 */
export function ReportAiSummary({ report, className }: ReportAiSummaryProps) {
  const dominant = pickDominantType(report.typeDistribution)
  const hasRecovered = Object.values(report.recoveredAmounts).some((amount) => (amount ?? 0) > 0)
  const pending = report.handlingResult.pending

  const typeClause = dominant ? `，主要集中在${EXCEPTION_TYPE_LABEL[dominant.type]}类` : ''
  const recoveredClause = hasRecovered
    ? `已确认可追回金额 ${formatAmountBuckets(report.recoveredAmounts)}`
    : '暂未形成已确认可追回金额'
  const pendingClause = pending > 0 ? `仍有 ${formatNumber(pending)} 项待处理` : '异常已全部处理完毕'

  const summary =
    report.exceptionCount === 0
      ? `本次共核验 ${formatNumber(report.totalChecked)} 条记录，未发现异常，费用结构与核验规则一致，暂无待处理事项。`
      : `本次共核验 ${formatNumber(report.totalChecked)} 条记录，识别 ${formatNumber(report.exceptionCount)} 项异常${typeClause}；${recoveredClause}，${pendingClause}。`

  return (
    <GlassPanel className={cn('p-5', className)}>
      <div className="flex flex-wrap items-center gap-2 pb-3">
        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/12 text-primary">
          <Sparkles className="h-4 w-4" />
        </span>
        <h2 className="text-base font-semibold">AI 核验结论</h2>
        <Badge tone="muted">{MOCK_DATA_LABEL}</Badge>
      </div>
      <p className="text-sm leading-relaxed">
        <span className="font-medium text-foreground">结论：</span>
        {summary}
      </p>
      <p className="pt-3 text-xs text-muted-foreground">{AI_DISCLAIMER}</p>
    </GlassPanel>
  )
}
