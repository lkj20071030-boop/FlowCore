import { Badge } from '@/components/ui/badge'
import { getConfidenceLevel } from '@/lib/constants'
import { cn } from '@/lib/utils'

export interface ConfidenceBadgeProps {
  /** 置信度 0~1 */
  confidence: number
  className?: string
}

/** AI 置信度标签：高 / 中 / 低 */
export function ConfidenceBadge({ confidence, className }: ConfidenceBadgeProps) {
  const level = getConfidenceLevel(confidence)
  return (
    <Badge tone={level.tone} className={cn('tabular', className)}>
      {level.label}置信 {Math.round(confidence * 100)}%
    </Badge>
  )
}
