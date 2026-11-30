import { ArrowLeft, CheckCircle2, XCircle } from 'lucide-react'
import * as React from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ROUTES } from '@/app/router/routes'
import type { ExceptionItem } from '@/api/contracts'
import { AmountText } from '@/components/common/AmountText'
import { ErrorState } from '@/components/common/ErrorState'
import { LoadingState } from '@/components/common/LoadingState'
import { PageContainer } from '@/components/common/PageContainer'
import { PageHeader } from '@/components/common/PageHeader'
import {
  ExceptionSeverityBadge,
  ExceptionStatusBadge,
  ExceptionTypeBadge,
} from '@/components/common/StatusBadge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { AiAnalysisCard } from '@/features/exceptions/components/AiAnalysisCard'
import { EvidenceList } from '@/features/exceptions/components/EvidenceList'
import { ExceptionReviewDialog } from '@/features/exceptions/components/ExceptionReviewDialog'
import { useException } from '@/features/exceptions/api/useExceptions'
import { formatDate } from '@/lib/format'

/** 不同异常类型的金额依据含义不同，避免把历史区间或缺失依据误标成合同应收费 */
const AMOUNT_LABEL: Record<ExceptionItem['type'], { expected: string; diff: string }> = {
  duplicate_charge: { expected: '合同约定金额', diff: '重复收取金额' },
  rate_diff: { expected: '合同约定金额', diff: '超出合同金额' },
  abnormal_amount: { expected: '参考区间 / 上限', diff: '超出参考上限' },
  missing_evidence: { expected: '合同依据', diff: '涉及金额' },
}

export function ExceptionDetailPage() {
  const { exceptionId } = useParams<{ exceptionId: string }>()
  const navigate = useNavigate()
  const exception = useException(exceptionId)
  const [reviewOpen, setReviewOpen] = React.useState(false)

  if (exception.isPending) {
    return (
      <PageContainer>
        <LoadingState rows={4} />
      </PageContainer>
    )
  }

  if (exception.isError || !exception.data) {
    return (
      <PageContainer>
        <ErrorState title="异常记录加载失败" onRetry={() => void exception.refetch()} />
      </PageContainer>
    )
  }

  const detail = exception.data
  const amountLabel = AMOUNT_LABEL[detail.type]
  const hasContractBasis = detail.type !== 'missing_evidence'
  const referenceText =
    detail.type === 'abnormal_amount' ? detail.ai.basis[0]?.expected : undefined

  return (
    <PageContainer>
      <PageHeader
        title={detail.title}
        description={detail.description}
        actions={
          <>
            <Button variant="outline" onClick={() => navigate(ROUTES.exceptions.root)}>
              <ArrowLeft className="h-4 w-4" />
              返回异常中心
            </Button>
            <Button onClick={() => setReviewOpen(true)}>人工确认</Button>
          </>
        }
      />

      <div className="flex flex-wrap items-center gap-2">
        <ExceptionTypeBadge type={detail.type} />
        <ExceptionSeverityBadge severity={detail.severity} />
        <ExceptionStatusBadge status={detail.status} />
        <span className="text-xs text-muted-foreground">任务编号 {detail.taskId}</span>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm text-muted-foreground">{amountLabel.expected}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-1">
            {!hasContractBasis ? (
              <p className="text-base font-medium leading-snug">未找到对应条款</p>
            ) : referenceText ? (
              <p className="tabular text-lg font-semibold leading-snug">{referenceText}</p>
            ) : (
              <AmountText value={detail.expectedAmount} currency={detail.currency} className="text-xl" />
            )}
            {!hasContractBasis ? (
              <p className="text-xs text-muted-foreground">建议向货代索取收费依据</p>
            ) : null}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm text-muted-foreground">账单列示金额</CardTitle>
          </CardHeader>
          <CardContent className="space-y-1">
            <AmountText value={detail.actualAmount} currency={detail.currency} className="text-xl" />
            <p className="text-xs text-muted-foreground">未核验实际支付</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm text-muted-foreground">{amountLabel.diff}</CardTitle>
          </CardHeader>
          <CardContent>
            <AmountText
              value={detail.diffAmount}
              currency={detail.currency}
              variant={detail.type === 'missing_evidence' ? 'plain' : 'diff'}
              className="text-xl"
            />
          </CardContent>
        </Card>
      </div>

      <AiAnalysisCard analysis={detail.ai} type={detail.type} />

      <Card>
        <CardHeader>
          <CardTitle>原始证据溯源</CardTitle>
        </CardHeader>
        <CardContent>
          <EvidenceList evidence={detail.evidence} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>处理结果</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm">
          {detail.status === 'open' ? (
            <p className="text-muted-foreground">该异常尚未处理，请执行人工确认。</p>
          ) : (
            <>
              <p className="flex items-center gap-2">
                {detail.status === 'confirmed' ? (
                  <CheckCircle2 className="h-4 w-4 text-success-text" />
                ) : (
                  <XCircle className="h-4 w-4 text-muted-foreground" />
                )}
                <span>{detail.status === 'confirmed' ? '已确认异常' : '已驳回'}</span>
                {detail.status === 'confirmed' && detail.recoverableAmount !== undefined ? (
                  <AmountText value={detail.recoverableAmount} currency={detail.currency} variant="gain" />
                ) : null}
              </p>
              <p className="text-xs text-muted-foreground">
                审核人：{detail.reviewer ?? '—'} · 审核时间：{formatDate(detail.reviewedAt, true)}
              </p>
              {detail.reviewComment ? (
                <p className="rounded-md bg-muted/40 p-3 text-xs">{detail.reviewComment}</p>
              ) : null}
            </>
          )}
        </CardContent>
      </Card>

      <ExceptionReviewDialog exception={detail} open={reviewOpen} onOpenChange={setReviewOpen} />
    </PageContainer>
  )
}
