import { Sparkles } from 'lucide-react'
import type { AiAnalysis, ExceptionItem } from '@/api/contracts'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { ConfidenceBadge } from '@/features/exceptions/components/ConfidenceBadge'
import {
  AI_DISCLAIMER,
  AI_SUGGESTION_LABEL,
  AI_SUGGESTION_TONE,
} from '@/lib/constants'

export interface AiAnalysisCardProps {
  analysis: AiAnalysis
  /** 异常类型：用于把匹配依据的基准正确标注为合同、参考区间或合同依据 */
  type?: ExceptionItem['type']
  className?: string
}

/** AI 核验分析：仅作辅助参考，不改变异常状态 */
export function AiAnalysisCard({ analysis, type, className }: AiAnalysisCardProps) {
  const basisLabel =
    type === 'abnormal_amount'
      ? '参考区间'
      : type === 'missing_evidence'
        ? '合同依据'
        : type
          ? '合同约定'
          : '合同 / 基准'

  return (
    <Card className={className}>
      <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2 space-y-0">
        <CardTitle className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-primary" />
          AI 核验分析
        </CardTitle>
        <div className="flex flex-wrap items-center gap-2">
          <ConfidenceBadge confidence={analysis.confidence} />
          <Badge tone={AI_SUGGESTION_TONE[analysis.suggestion]}>
            {AI_SUGGESTION_LABEL[analysis.suggestion]}
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        <p className="break-words text-sm leading-relaxed">{analysis.explanation}</p>

        {analysis.basis.length > 0 ? (
          <div className="space-y-2">
            <p className="text-xs font-medium text-muted-foreground">匹配依据</p>
            <ul className="space-y-3">
              {analysis.basis.map((basis, index) => (
                <li
                  key={`${basis.label}-${index}`}
                  className="rounded-lg border border-border/60 bg-muted/20 p-3"
                >
                  <p className="break-words pb-2 text-sm font-medium">{basis.label}</p>
                  <div className="grid gap-2 sm:grid-cols-2">
                    <div className="min-w-0 rounded-md bg-background/60 p-2">
                      <p className="text-xs text-muted-foreground">{basisLabel}</p>
                      <p className="tabular break-words text-sm">{basis.expected}</p>
                    </div>
                    <div className="min-w-0 rounded-md bg-destructive/5 p-2">
                      <p className="text-xs text-muted-foreground">账单列示</p>
                      <p className="tabular break-words text-sm text-destructive-text">{basis.actual}</p>
                    </div>
                  </div>
                  <p className="break-words pt-2 text-xs text-muted-foreground">
                    来源：{basis.source}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        ) : null}

        <p className="text-xs text-muted-foreground">{AI_DISCLAIMER}</p>
      </CardContent>
    </Card>
  )
}
