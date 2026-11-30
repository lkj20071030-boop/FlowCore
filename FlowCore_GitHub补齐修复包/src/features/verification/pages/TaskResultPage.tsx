import { AlertTriangle, ArrowLeft, CheckCheck, FileBarChart2, ListChecks, Loader2, Sparkles } from 'lucide-react'
import * as React from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ROUTES } from '@/app/router/routes'
import type { ExceptionItem } from '@/api/contracts'
import { resolveErrorMessage } from '@/api/errors'
import { AmountBuckets } from '@/components/common/AmountBuckets'
import { AmountText } from '@/components/common/AmountText'
import { DataTable, type DataTableColumn } from '@/components/common/DataTable'
import { EmptyState } from '@/components/common/EmptyState'
import { ErrorState } from '@/components/common/ErrorState'
import { LoadingState } from '@/components/common/LoadingState'
import { PageContainer } from '@/components/common/PageContainer'
import { PageHeader } from '@/components/common/PageHeader'
import { ExceptionStatusBadge, ExceptionTypeBadge, TaskStatusBadge } from '@/components/common/StatusBadge'
import { StatCard } from '@/components/charts/StatCard'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { BatchReviewDialog } from '@/features/exceptions/components/BatchReviewDialog'
import { ConfidenceBadge } from '@/features/exceptions/components/ConfidenceBadge'
import { ExceptionReviewDialog } from '@/features/exceptions/components/ExceptionReviewDialog'
import { SelectionCheckbox } from '@/features/exceptions/components/SelectionCheckbox'
import { useExceptions } from '@/features/exceptions/api/useExceptions'
import { useBillRecords, useContractRates, useTask } from '@/features/verification/api/useVerification'
import {
  AI_CONFIDENCE_THRESHOLD,
  AI_DISCLAIMER,
  AI_SUGGESTION_LABEL,
  AI_SUGGESTION_TONE,
  TASK_STATUS_LABEL,
} from '@/lib/constants'
import { accumulateAmounts, formatDate, formatNumber } from '@/lib/format'

export function TaskResultPage() {
  const { taskId } = useParams<{ taskId: string }>()
  const navigate = useNavigate()
  const task = useTask(taskId)
  // 未完成前不请求异常清单，避免缓存到空结果；任务完成后再取核验结果
  const exceptions = useExceptions({ taskId }, { enabled: task.data?.status === 'completed' })
  const contractRates = useContractRates(taskId)
  const billRecords = useBillRecords(taskId)
  const [reviewTarget, setReviewTarget] = React.useState<ExceptionItem | null>(null)
  const [selectedIds, setSelectedIds] = React.useState<string[]>([])
  const [batchOpen, setBatchOpen] = React.useState(false)

  if (task.isPending) {
    return (
      <PageContainer>
        <LoadingState rows={5} />
      </PageContainer>
    )
  }

  if (task.isError || !task.data) {
    return (
      <PageContainer>
        <ErrorState title="任务加载失败" onRetry={() => void task.refetch()} />
      </PageContainer>
    )
  }

  const detail = task.data
  const isCompleted = detail.status === 'completed'
  const exceptionRows = exceptions.data?.list ?? []
  const riskAmounts =
    detail.summary?.riskAmounts ??
    accumulateAmounts(
      exceptionRows.map((item) => ({ amount: item.diffAmount, currency: item.currency })),
    )
  const confirmedAmounts = accumulateAmounts(
    exceptionRows
      .filter((item) => item.status === 'confirmed')
      .map((item) => ({ amount: item.recoverableAmount ?? 0, currency: item.currency })),
  )

  // 高置信异常：仅统计待处理（open）且置信度达到阈值的条目，作为人工复核优先级提示
  const openRows = exceptionRows.filter((item) => item.status === 'open')
  const highConfidenceOpenRows = openRows.filter(
    (item) => item.ai.confidence >= AI_CONFIDENCE_THRESHOLD,
  )
  const highConfidenceOpenCount = highConfidenceOpenRows.length
  const hasOpenRows = isCompleted && openRows.length > 0
  const openExceptionsLink = `${ROUTES.exceptions.root}?taskId=${encodeURIComponent(detail.id)}&status=open`
  // 仅待确认异常可批量处理，过滤掉状态已变更的残留选择
  const selectedOpenIds = selectedIds.filter((id) => openRows.some((item) => item.id === id))
  const allOpenSelected = openRows.length > 0 && selectedOpenIds.length === openRows.length

  const toggleRow = (id: string, checked: boolean) => {
    setSelectedIds((prev) =>
      checked ? (prev.includes(id) ? prev : [...prev, id]) : prev.filter((item) => item !== id),
    )
  }

  const exceptionColumns: DataTableColumn<ExceptionItem>[] = [
    {
      key: 'select',
      header: (
        <SelectionCheckbox
          checked={allOpenSelected}
          indeterminate={selectedOpenIds.length > 0 && !allOpenSelected}
          disabled={openRows.length === 0}
          ariaLabel="全选待确认异常"
          onChange={(checked) => setSelectedIds(checked ? openRows.map((item) => item.id) : [])}
        />
      ),
      className: 'w-10',
      minWidth: '40px',
      render: (row) =>
        row.status === 'open' ? (
          <SelectionCheckbox
            checked={selectedIds.includes(row.id)}
            ariaLabel={`选择异常：${row.title}`}
            onChange={(checked) => toggleRow(row.id, checked)}
          />
        ) : (
          <span className="text-xs text-muted-foreground">—</span>
        ),
    },
    {
      key: 'title',
      header: '异常项',
      minWidth: '240px',
      render: (row) => (
        <div className="space-y-0.5">
          <p className="truncate font-medium">{row.title}</p>
          <p className="line-clamp-1 max-w-[320px] text-xs text-muted-foreground">{row.description}</p>
        </div>
      ),
    },
    {
      key: 'type',
      header: '类型',
      minWidth: '96px',
      render: (row) => <ExceptionTypeBadge type={row.type} />,
    },
    {
      key: 'aiConfidence',
      header: 'AI 置信度',
      minWidth: '110px',
      className: 'whitespace-nowrap',
      render: (row) => <ConfidenceBadge confidence={row.ai.confidence} />,
    },
    {
      key: 'aiSuggestion',
      header: 'AI 建议',
      minWidth: '120px',
      className: 'whitespace-nowrap',
      render: (row) => (
        <Badge tone={AI_SUGGESTION_TONE[row.ai.suggestion]}>
          {AI_SUGGESTION_LABEL[row.ai.suggestion]}
        </Badge>
      ),
    },
    {
      key: 'diffAmount',
      header: '差额',
      minWidth: '140px',
      align: 'right',
      className: 'whitespace-nowrap',
      render: (row) => <AmountText value={row.diffAmount} currency={row.currency} variant="diff" />,
    },
    {
      key: 'status',
      header: '状态',
      minWidth: '88px',
      className: 'whitespace-nowrap',
      render: (row) => <ExceptionStatusBadge status={row.status} />,
    },
    {
      key: 'action',
      header: '操作',
      minWidth: '180px',
      align: 'right',
      render: (row) => (
        <div className="flex justify-end gap-1">
          <Button
            variant="ghost"
            size="sm"
            onClick={(event) => {
              event.stopPropagation()
              setReviewTarget(row)
            }}
          >
            人工确认
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={(event) => {
              event.stopPropagation()
              navigate(ROUTES.exceptions.detail(row.id))
            }}
          >
            证据详情
          </Button>
        </div>
      ),
    },
  ]

  return (
    <PageContainer>
      <PageHeader
        title={detail.name}
        description={`编号 ${detail.id} · 创建于 ${formatDate(detail.createdAt, true)}${
          hasOpenRows ? ` · ${openRows.length} 项待确认` : ''
        }`}
        actions={
          <>
            <Button variant="outline" onClick={() => navigate(ROUTES.verification.tasks)}>
              <ArrowLeft className="h-4 w-4" />
              返回列表
            </Button>
            {hasOpenRows ? (
              <>
                <Button
                  variant="outline"
                  onClick={() => navigate(ROUTES.reports.detail(detail.id))}
                  disabled={!isCompleted}
                  title={isCompleted ? undefined : '核验完成后可查看报告'}
                >
                  <FileBarChart2 className="h-4 w-4" />
                  查看核验报告
                </Button>
                <Button onClick={() => navigate(openExceptionsLink)}>
                  <ListChecks className="h-4 w-4" />
                  处理剩余异常（{openRows.length}）
                </Button>
              </>
            ) : (
              <Button
                onClick={() => navigate(ROUTES.reports.detail(detail.id))}
                disabled={!isCompleted}
                title={isCompleted ? undefined : '核验完成后可查看报告'}
              >
                <FileBarChart2 className="h-4 w-4" />
                查看核验报告
              </Button>
            )}
          </>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="核验进度" value={formatNumber(detail.progress) + '%'} hint={TASK_STATUS_LABEL[detail.status]} tone="primary" />
        <StatCard label="核验记录" value={formatNumber(detail.summary?.totalChecked ?? 0)} hint="账单条目数" />
        <StatCard
          label="风险金额"
          value={<AmountBuckets amounts={riskAmounts} />}
          hint="按币种分别汇总，不做汇率折算"
          tone="destructive"
        />
        <StatCard
          label="已确认可追回金额"
          value={<AmountBuckets amounts={confirmedAmounts} />}
          hint="仅统计人工确认的异常，不代表已到账"
          tone="success"
        />
      </div>

      {/* 顶部 AI 风险提示：存在高置信待确认异常时提示人工复核，并提供批量确认入口 */}
      {highConfidenceOpenCount > 0 ? (
        <div
          role="status"
          className="flex flex-wrap items-start gap-2 rounded-lg border border-border/60 bg-muted/30 px-4 py-3"
        >
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-warning-text" />
          <div className="min-w-0 flex-1 space-y-0.5">
            <p className="text-sm">
              AI 识别到{' '}
              <span className="tabular font-medium">{highConfidenceOpenCount}</span> 项高置信异常（置信度 ≥{' '}
              {Math.round(AI_CONFIDENCE_THRESHOLD * 100)}%），建议优先人工复核
            </p>
            <p className="text-xs text-muted-foreground">{AI_DISCLAIMER}</p>
          </div>
          <Button
            size="sm"
            variant="outline"
            className="ml-auto"
            onClick={() => {
              setSelectedIds(highConfidenceOpenRows.map((item) => item.id))
              setBatchOpen(true)
            }}
          >
            <Sparkles className="h-4 w-4" />
            批量确认高置信
          </Button>
        </div>
      ) : null}

      <Tabs defaultValue="exceptions">
        <TabsList className="w-full justify-start overflow-x-auto sm:w-auto">
          <TabsTrigger value="exceptions">异常清单</TabsTrigger>
          <TabsTrigger value="contracts">合同费率</TabsTrigger>
          <TabsTrigger value="bills">账单原始记录</TabsTrigger>
        </TabsList>

        <TabsContent value="exceptions">
          <Card>
            <CardHeader className="flex-row flex-wrap items-center justify-between gap-2 space-y-0">
              <CardTitle>异常清单</CardTitle>
              <div className="flex flex-wrap items-center gap-2">
                {selectedOpenIds.length > 0 ? (
                  <>
                    <span className="text-xs text-muted-foreground">
                      已选{' '}
                      <span className="tabular font-medium text-foreground">
                        {selectedOpenIds.length}
                      </span>{' '}
                      项
                    </span>
                    <Button size="sm" variant="ghost" onClick={() => setSelectedIds([])}>
                      清空
                    </Button>
                    <Button size="sm" onClick={() => setBatchOpen(true)}>
                      <CheckCheck className="h-4 w-4" />
                      批量确认
                    </Button>
                  </>
                ) : null}
                <TaskStatusBadge status={detail.status} />
              </div>
            </CardHeader>
            <CardContent>
              {isCompleted ? (
                <DataTable
                  columns={exceptionColumns}
                  rows={exceptionRows}
                  rowKey={(row) => row.id}
                  loading={exceptions.isPending}
                  stickyHeader
                  empty={
                    exceptions.isError ? (
                      <ErrorState
                        title="异常清单加载失败"
                        message={resolveErrorMessage(exceptions.error)}
                        onRetry={() => void exceptions.refetch()}
                      />
                    ) : (
                      <EmptyState title="未发现异常" description="本次核验未识别到费用异常。" />
                    )
                  }
                />
              ) : (
                <div className="flex flex-col items-center gap-2 py-10 text-sm text-muted-foreground">
                  {detail.status === 'failed' ? (
                    <p className="text-destructive-text">
                      核验失败：{detail.failureReason ?? '请稍后重试'}
                    </p>
                  ) : (
                    <>
                      <Loader2 className="h-5 w-5 animate-spin text-primary" />
                      <p>
                        {TASK_STATUS_LABEL[detail.status]} · 已完成 {detail.progress}%
                      </p>
                      <p className="text-xs">
                        演示环境会自动推进进度，完成后展示异常清单与人工确认入口。
                      </p>
                    </>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="contracts">
          <Card>
            <CardHeader>
              <CardTitle>合同费率</CardTitle>
            </CardHeader>
            <CardContent>
              {contractRates.isError ? (
                <ErrorState
                  title="合同费率加载失败"
                  message={resolveErrorMessage(contractRates.error)}
                  onRetry={() => void contractRates.refetch()}
                />
              ) : (
                <DataTable
                  rows={contractRates.data ?? []}
                  rowKey={(row) => row.id}
                  loading={contractRates.isPending}
                  columns={[
                    { key: 'chargeItem', header: '费用项', render: (row) => row.chargeItem },
                    { key: 'carrier', header: '承运商', render: (row) => row.carrier },
                    { key: 'lane', header: '航线', render: (row) => row.lane },
                    { key: 'unit', header: '单位', render: (row) => row.unit },
                    {
                      key: 'rate',
                      header: '费率',
                      render: (row) => <AmountText value={row.rate} currency={row.currency} />,
                    },
                    {
                      key: 'effective',
                      header: '生效期',
                      render: (row) => (
                        <span className="text-xs text-muted-foreground">
                          {row.effectiveFrom} ~ {row.effectiveTo}
                        </span>
                      ),
                    },
                  ]}
                />
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="bills">
          <Card>
            <CardHeader>
              <CardTitle>账单原始记录</CardTitle>
            </CardHeader>
            <CardContent>
              {billRecords.isError ? (
                <ErrorState
                  title="账单记录加载失败"
                  message={resolveErrorMessage(billRecords.error)}
                  onRetry={() => void billRecords.refetch()}
                />
              ) : (
                <DataTable
                  rows={billRecords.data ?? []}
                  rowKey={(row) => row.id}
                  loading={billRecords.isPending}
                  columns={[
                    { key: 'sourceRow', header: '行号', render: (row) => `第 ${row.sourceRow} 行` },
                    { key: 'chargeItem', header: '费用项', render: (row) => row.chargeItem },
                    {
                      key: 'amount',
                      header: '金额',
                      render: (row) => <AmountText value={row.amount} currency={row.currency} />,
                    },
                    {
                      key: 'quantity',
                      header: '数量/单位',
                      render: (row) => `${row.quantity} ${row.unit}`,
                    },
                    { key: 'occurredAt', header: '发生日期', render: (row) => row.occurredAt },
                  ]}
                />
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {reviewTarget ? (
        <ExceptionReviewDialog
          exception={reviewTarget}
          open={Boolean(reviewTarget)}
          onOpenChange={(open) => {
            if (!open) setReviewTarget(null)
          }}
        />
      ) : null}

      <BatchReviewDialog
        ids={selectedOpenIds}
        status="confirmed"
        open={batchOpen}
        onOpenChange={setBatchOpen}
        onReviewed={() => setSelectedIds([])}
      />
    </PageContainer>
  )
}
