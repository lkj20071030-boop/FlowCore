import type { ExceptionSeverity, ExceptionStatus, ExceptionType, TaskStatus } from '@/api/contracts'
import { Badge } from '@/components/ui/badge'
import {
  EXCEPTION_SEVERITY_LABEL,
  EXCEPTION_SEVERITY_TONE,
  EXCEPTION_STATUS_LABEL,
  EXCEPTION_STATUS_TONE,
  EXCEPTION_TYPE_LABEL,
  EXCEPTION_TYPE_TONE,
  TASK_STATUS_LABEL,
  TASK_STATUS_TONE,
} from '@/lib/constants'

export function TaskStatusBadge({ status }: { status: TaskStatus }) {
  return <Badge tone={TASK_STATUS_TONE[status]}>{TASK_STATUS_LABEL[status]}</Badge>
}

export function ExceptionTypeBadge({ type }: { type: ExceptionType }) {
  return <Badge tone={EXCEPTION_TYPE_TONE[type]}>{EXCEPTION_TYPE_LABEL[type]}</Badge>
}

export function ExceptionStatusBadge({ status }: { status: ExceptionStatus }) {
  return <Badge tone={EXCEPTION_STATUS_TONE[status]}>{EXCEPTION_STATUS_LABEL[status]}</Badge>
}

export function ExceptionSeverityBadge({ severity }: { severity: ExceptionSeverity }) {
  return (
    <Badge tone={EXCEPTION_SEVERITY_TONE[severity]}>
      {EXCEPTION_SEVERITY_LABEL[severity]}风险
    </Badge>
  )
}
