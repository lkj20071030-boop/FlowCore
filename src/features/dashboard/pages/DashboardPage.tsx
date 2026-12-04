import { AlertTriangle, FileCheck2, Info, PiggyBank, ShieldAlert, ShieldCheck, Wallet } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { ROUTES } from '@/app/router/routes'
import { PageContainer } from '@/components/common/PageContainer'
import { PageHeader } from '@/components/common/PageHeader'
import { DataTable, type DataTableColumn } from '@/components/common/DataTable'
import { EmptyState } from '@/components/common/EmptyState'
import { ErrorState } from '@/components/common/ErrorState'
import { LoadingState } from '@/components/common/LoadingState'
import { TaskStatusBadge } from '@/components/common/StatusBadge'
import { GlassPanel } from '@/components/common/GlassPanel'
import { AmountBuckets } from '@/components/common/AmountBuckets'
import { BarSeries } from '@/components/charts/BarSeries'
import { DonutRing, type DonutSegment } from '@/components/charts/DonutRing'
import { StatCard } from '@/components/charts/StatCard'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import type { VerificationTask } from '@/api/contracts'
import { TodoCard } from '@/features/dashboard/components/TodoCard'
import { useExceptions } from '@/features/exceptions/api/useExceptions'
import { useDashboardOverview } from '@/features/reports/api/useReport'
import { useTasks } from '@/features/verification/api/useVerification'
import { EXCEPTION_TYPE_COLOR, EXCEPTION_TYPE_LABEL } from '@/lib/constants'
import { accumulateAmounts, formatCurrency, formatDate, formatNumber, toMoneyList } from '@/lib/format'

/** 金额口径：不同币种分别汇总，不做汇率折算 */
const CURRENCY_SCOPE_HINT = '按币种分别汇总，不做汇率折算'

export function DashboardPage() {
  const navigate = useNavigate()
  const overview = useDashboardOverview()
  const tasks = useTasks(1, 5)
  const openExceptions = useExceptions({ status: 'open', pageSize: 100 })

  /** 待确认异常列表：用于汇总待确认金额与高风险数量 */
  const openList = openExceptions.data?.list ?? []
  const pendingAmounts = toMoneyList(
    accumulateAmounts(
      openList.map((item) => ({ amount: item.diffAmount, currency: item.currency })),
    ),
  )
  const highRiskCount = openList.filter((item) => item.severity === 'high').length

  /** 总览与待办共用三态，重试时一并刷新 */
  const isPending = overview.isPending || openExceptions.isPending
  const isError = overview.isError || openExceptions.isError
  const retryAll = () => {
    void overview.refetch()
    void openExceptions.refetch()
  }

  const segments: DonutSegment[] =
    overview.data?.typeDistribution.map((item) => ({
      label: EXCEPTION_TYPE_LABEL[item.type],
      value: item.count,
      color: EXCEPTION_TYPE_COLOR[item.type],
    })) ?? []
  /** 无有效计数 / 金额时展示空态，避免图表区域空白无提示 */
  const hasDistribution = segments.some((segment) => segment.value > 0)
  const hasTrend = overview.data?.trend.some((item) => item.amount > 0) ?? false

  const columns: DataTableColumn<VerificationTask>[] = [
    { key: 'name', header: '任务名称', render: (row) => <span className="font-medium">{row.name}</span> },
    { key: 'status', header: '状态', render: (row) => <TaskStatusBadge status={row.status} /> },
    {
      key: 'createdAt',
      header: '创建时间',
      render: (row) => <span className="text-muted-foreground">{formatDate(row.createdAt, true)}</span>,
    },
    {
      key: 'action',
      header: '操作',
      className: 'text-right',
      render: (row) => (
        <Button variant="ghost" size="sm" onClick={() => navigate(ROUTES.verification.taskDetail(row.id))}>
          查看
        </Button>
      ),
    },
  ]

  return (
    <PageContainer>
      <PageHeader
        title="经营总览"
        description="核验规模、资金风险与已确认可追回金额"
        actions={
          <Button onClick={() => navigate(ROUTES.verification.upload)}>发起新核验</Button>
        }
      />

      {isPending ? (
        <LoadingState rows={4} />
      ) : isError ? (
        <ErrorState onRetry={retryAll} />
      ) : overview.data ? (
        <>
          <section className="space-y-3">
            <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
              <h2 className="text-base font-semibold">今日待办</h2>
              <p className="text-xs text-muted-foreground">优先处理待确认异常与高风险项</p>
            </div>
            <div className="grid min-w-0 gap-4 md:grid-cols-2 xl:grid-cols-3">
              <TodoCard
                label="待确认异常"
                value={formatNumber(openExceptions.data?.total ?? 0)}
                hint="等待人工确认，确认后计入可追回金额"
                icon={AlertTriangle}
                tone="warning"
                to={`${ROUTES.exceptions.root}?status=open`}
                actionLabel="去处理"
              />
              <TodoCard
                label="待确认金额"
                value={
                  pendingAmounts.length === 0 ? (
                    <span className="tabular">{formatNumber(0, 2)}</span>
                  ) : (
                    <div className="space-y-0.5">
                      {pendingAmounts.map((item) => (
                        <div key={item.currency} className="flex items-baseline justify-between gap-3">
                          <span className="text-xs font-medium tracking-wide text-muted-foreground">
                            {item.currency}
                          </span>
                          <span className="tabular text-xl leading-tight">
                            {formatCurrency(item.amount, item.currency)}
                          </span>
                        </div>
                      ))}
                    </div>
                  )
                }
                hint={CURRENCY_SCOPE_HINT}
                icon={Wallet}
                tone="destructive"
                to={`${ROUTES.exceptions.root}?status=open`}
                actionLabel="查看明细"
              />
              <TodoCard
                label="高风险待复核"
                value={formatNumber(highRiskCount)}
                hint="待确认异常中风险等级为高的项目"
                icon={ShieldAlert}
                tone="destructive"
                to={`${ROUTES.exceptions.root}?status=open&severity=high`}
                actionLabel="优先复核"
              />
            </div>
          </section>

          <div className="grid min-w-0 gap-4 md:grid-cols-2 xl:grid-cols-4">
            <StatCard
              label="累计核验记录"
              value={formatNumber(overview.data.totalChecked)}
              hint={`共 ${overview.data.totalTasks} 个核验任务`}
              icon={FileCheck2}
              tone="primary"
            />
            <StatCard
              label="识别异常"
              value={formatNumber(overview.data.exceptionCount)}
              hint="重复收费 / 费率差异 / 金额异常 / 缺少凭据"
              icon={AlertTriangle}
              tone="warning"
            />
            <StatCard
              label="风险金额"
              value={<AmountBuckets amounts={overview.data.riskAmounts} />}
              hint={CURRENCY_SCOPE_HINT}
              icon={ShieldCheck}
              tone="destructive"
            />
            <StatCard
              label="已确认可追回金额"
              value={<AmountBuckets amounts={overview.data.recoveredAmounts} />}
              hint={`仅统计人工确认的异常 · ${CURRENCY_SCOPE_HINT}`}
              icon={PiggyBank}
              tone="success"
            />
          </div>

          <p className="flex items-start gap-2 rounded-lg border border-border/60 bg-muted/20 px-4 py-3 text-xs text-muted-foreground">
            <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            <span>
              金额口径：仅统计人工确认（已确认）异常的可追回金额，待确认与已驳回不计入；确认不代表资金已追回，多币种按币种分别列示，不做汇率折算。
            </span>
          </p>

          <div className="grid min-w-0 gap-4 lg:grid-cols-2">
            <Card className="min-w-0">
              <CardHeader>
                <CardTitle>异常类型分布</CardTitle>
              </CardHeader>
              <CardContent>
                {hasDistribution ? (
                  <DonutRing
                    segments={segments}
                    centerLabel="异常总数"
                    centerValue={formatNumber(overview.data.exceptionCount)}
                  />
                ) : (
                  <EmptyState
                    title="暂无异常类型分布"
                    description="当前统计周期内未识别到异常记录。"
                  />
                )}
              </CardContent>
            </Card>

            <Card className="min-w-0">
              <CardHeader>
                <CardTitle>近 6 个月风险金额趋势（{overview.data.trendCurrency}）</CardTitle>
              </CardHeader>
              <CardContent>
                {hasTrend ? (
                  <BarSeries
                    currency={overview.data.trendCurrency}
                    data={overview.data.trend.map((item) => ({ label: item.period.slice(5), value: item.amount }))}
                  />
                ) : (
                  <EmptyState
                    title="暂无风险金额趋势"
                    description="近 6 个月暂无可对比的风险金额记录。"
                  />
                )}
              </CardContent>
            </Card>
          </div>

          <GlassPanel className="p-5" level="card">
            <div className="flex items-center justify-between pb-4">
              <h2 className="text-base font-semibold">最近核验任务</h2>
              <Button variant="ghost" size="sm" onClick={() => navigate(ROUTES.verification.tasks)}>
                全部任务
              </Button>
            </div>
            <DataTable
              columns={columns}
              rows={tasks.data?.list ?? []}
              rowKey={(row) => row.id}
              loading={tasks.isPending}
              onRowClick={(row) => navigate(ROUTES.verification.taskDetail(row.id))}
            />
          </GlassPanel>
        </>
      ) : null}
    </PageContainer>
  )
}
