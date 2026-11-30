import { AlertTriangle, ArrowLeft, FileCheck2, PiggyBank, ShieldCheck } from 'lucide-react'
import { useNavigate, useParams } from 'react-router-dom'
import { ROUTES } from '@/app/router/routes'
import { ErrorState } from '@/components/common/ErrorState'
import { LoadingState } from '@/components/common/LoadingState'
import { PageContainer } from '@/components/common/PageContainer'
import { PageHeader } from '@/components/common/PageHeader'
import { GlassPanel } from '@/components/common/GlassPanel'
import { AmountBuckets } from '@/components/common/AmountBuckets'
import { BarSeries } from '@/components/charts/BarSeries'
import { DonutRing, type DonutSegment } from '@/components/charts/DonutRing'
import { StatCard } from '@/components/charts/StatCard'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import type { Currency } from '@/api/contracts'
import { EvidenceList } from '@/features/exceptions/components/EvidenceList'
import { useReport } from '@/features/reports/api/useReport'
import { ReportAiSummary } from '@/features/reports/components/ReportAiSummary'
import { EXCEPTION_TYPE_COLOR, EXCEPTION_TYPE_LABEL } from '@/lib/constants'
import { formatDate, formatNumber, formatPercent } from '@/lib/format'

export function ReportPage() {
  const { taskId } = useParams<{ taskId: string }>()
  const navigate = useNavigate()
  const report = useReport(taskId)

  if (report.isPending) {
    return (
      <PageContainer>
        <LoadingState rows={5} />
      </PageContainer>
    )
  }

  if (report.isError || !report.data) {
    return (
      <PageContainer>
        <ErrorState title="核验报告加载失败" onRetry={() => void report.refetch()} />
      </PageContainer>
    )
  }

  const data = report.data
  const segments: DonutSegment[] = data.typeDistribution.map((item) => ({
    label: EXCEPTION_TYPE_LABEL[item.type],
    value: item.count,
    color: EXCEPTION_TYPE_COLOR[item.type],
  }))
  const handledTotal =
    data.handlingResult.confirmed + data.handlingResult.dismissed + data.handlingResult.pending
  const confirmedRate = handledTotal > 0 ? data.handlingResult.confirmed / handledTotal : 0
  /** 按实际出现的币种分别出图，不做汇率折算 */
  const currencies = [
    ...new Set(data.typeDistribution.flatMap((item) => Object.keys(item.amounts) as Currency[])),
  ]

  return (
    <PageContainer>
      <PageHeader
        title="核验报告"
        description={`${data.taskName} · 生成于 ${formatDate(data.generatedAt, true)}`}
        actions={
          <Button variant="outline" onClick={() => navigate(ROUTES.verification.taskDetail(data.taskId))}>
            <ArrowLeft className="h-4 w-4" />
            返回核验操作台
          </Button>
        }
      />

      <div className="grid min-w-0 gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="核验记录数"
          value={formatNumber(data.totalChecked)}
          hint={`通过 ${data.passedCount} · 异常 ${data.exceptionCount}`}
          icon={FileCheck2}
          tone="primary"
        />
        <StatCard
          label="异常金额"
          value={<AmountBuckets amounts={data.riskAmounts} />}
          hint={`共识别 ${data.exceptionCount} 项异常 · 按币种分别汇总`}
          icon={ShieldCheck}
          tone="destructive"
        />
        <StatCard
          label="已确认可追回金额"
          value={<AmountBuckets amounts={data.recoveredAmounts} />}
          hint="仅统计人工确认的异常 · 确认不代表资金已追回"
          icon={PiggyBank}
          tone="success"
        />
        <StatCard
          label="异常确认率"
          value={formatPercent(confirmedRate)}
          hint={`已确认 ${data.handlingResult.confirmed} / 待处理 ${data.handlingResult.pending}`}
          icon={AlertTriangle}
          tone="warning"
        />
      </div>

      <ReportAiSummary report={data} />

      <div className="grid min-w-0 gap-4 lg:grid-cols-2">
        <Card className="min-w-0">
          <CardHeader>
            <CardTitle>异常分类</CardTitle>
          </CardHeader>
          <CardContent>
            <DonutRing
              segments={segments}
              centerLabel="异常总数"
              centerValue={formatNumber(data.exceptionCount)}
            />
          </CardContent>
        </Card>

        {currencies.length === 0 ? (
          <Card className="min-w-0">
            <CardHeader>
              <CardTitle>各类异常涉及金额</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="py-10 text-center text-xs text-muted-foreground">本次核验未产生异常金额</p>
            </CardContent>
          </Card>
        ) : (
          currencies.map((currency) => (
            <Card key={currency} className="min-w-0">
              <CardHeader>
                <CardTitle>各类异常涉及金额（{currency}）</CardTitle>
              </CardHeader>
              <CardContent>
                <BarSeries
                  currency={currency}
                  data={data.typeDistribution
                    .filter((item) => (item.amounts[currency] ?? 0) > 0)
                    .map((item) => ({
                      label: EXCEPTION_TYPE_LABEL[item.type],
                      value: item.amounts[currency] ?? 0,
                    }))}
                />
              </CardContent>
            </Card>
          ))
        )}
      </div>

      <GlassPanel className="p-5">
        <h2 className="pb-3 text-base font-semibold">处理结果</h2>
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-lg border border-border/60 bg-muted/20 p-4">
            <p className="text-xs text-muted-foreground">已确认</p>
            <p className="tabular text-xl font-semibold text-success-text">{data.handlingResult.confirmed}</p>
          </div>
          <div className="rounded-lg border border-border/60 bg-muted/20 p-4">
            <p className="text-xs text-muted-foreground">已驳回</p>
            <p className="tabular text-xl font-semibold">{data.handlingResult.dismissed}</p>
          </div>
          <div className="rounded-lg border border-border/60 bg-muted/20 p-4">
            <p className="text-xs text-muted-foreground">待处理</p>
            <p className="tabular text-xl font-semibold text-warning-text">{data.handlingResult.pending}</p>
          </div>
        </div>
      </GlassPanel>

      <Card>
        <CardHeader>
          <CardTitle>原始证据</CardTitle>
        </CardHeader>
        <CardContent>
          <EvidenceList evidence={data.evidence} />
        </CardContent>
      </Card>

      <p className="text-xs text-muted-foreground">
        提示：本报告为演示版本，暂不支持 PDF 导出与历史报告管理。
      </p>
    </PageContainer>
  )
}
