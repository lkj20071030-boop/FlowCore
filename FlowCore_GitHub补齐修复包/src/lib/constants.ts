import type {
  AiSuggestion,
  ExceptionSeverity,
  ExceptionStatus,
  ExceptionType,
  TaskStatus,
} from '@/api/contracts'

/** 语义色调，供 Badge / 状态标签复用 */
export type Tone = 'primary' | 'success' | 'warning' | 'destructive' | 'muted'

export const TASK_STATUS_LABEL: Record<TaskStatus, string> = {
  pending: '待处理',
  parsing: '解析中',
  verifying: '核验中',
  completed: '已完成',
  failed: '核验失败',
}

export const TASK_STATUS_TONE: Record<TaskStatus, Tone> = {
  pending: 'muted',
  parsing: 'primary',
  verifying: 'primary',
  completed: 'success',
  failed: 'destructive',
}

export const EXCEPTION_TYPE_LABEL: Record<ExceptionType, string> = {
  duplicate_charge: '重复收费',
  rate_diff: '费率差异',
  abnormal_amount: '金额异常',
  missing_evidence: '缺少凭据',
}

/** 异常类型使用中性色，醒目颜色集中留给风险与处理状态 */
export const EXCEPTION_TYPE_TONE: Record<ExceptionType, Tone> = {
  duplicate_charge: 'muted',
  rate_diff: 'muted',
  abnormal_amount: 'muted',
  missing_evidence: 'muted',
}

/** 异常类型可视化配色（引用设计 token，禁止硬编码色值） */
export const EXCEPTION_TYPE_COLOR: Record<ExceptionType, string> = {
  duplicate_charge: 'hsl(var(--destructive))',
  rate_diff: 'hsl(var(--warning))',
  abnormal_amount: 'hsl(var(--primary))',
  missing_evidence: 'hsl(var(--muted-foreground))',
}

export const EXCEPTION_SEVERITY_LABEL: Record<ExceptionSeverity, string> = {
  high: '高',
  medium: '中',
  low: '低',
}

export const EXCEPTION_SEVERITY_TONE: Record<ExceptionSeverity, Tone> = {
  high: 'destructive',
  medium: 'warning',
  low: 'muted',
}

export const EXCEPTION_STATUS_LABEL: Record<ExceptionStatus, string> = {
  open: '待确认',
  confirmed: '已确认',
  dismissed: '已驳回',
}

export const EXCEPTION_STATUS_TONE: Record<ExceptionStatus, Tone> = {
  open: 'warning',
  confirmed: 'success',
  dismissed: 'muted',
}

/** 高置信阈值：达到该值的待确认异常可由 AI 建议批量确认 */
export const AI_CONFIDENCE_THRESHOLD = 0.85

export const AI_SUGGESTION_LABEL: Record<AiSuggestion, string> = {
  confirm: '建议确认',
  review: '建议人工复核',
  verify: '建议补齐凭据',
}

export const AI_SUGGESTION_TONE: Record<AiSuggestion, Tone> = {
  confirm: 'success',
  review: 'warning',
  verify: 'muted',
}

export const AI_DISCLAIMER = 'AI 分析由演示模型生成，仅供参考，最终以人工确认为准。'

/** 置信度分级：>=85% 高，>=60% 中，其余低 */
export function getConfidenceLevel(confidence: number): { label: '高' | '中' | '低'; tone: Tone } {
  if (confidence >= AI_CONFIDENCE_THRESHOLD) return { label: '高', tone: 'success' }
  if (confidence >= 0.6) return { label: '中', tone: 'warning' }
  return { label: '低', tone: 'muted' }
}

/** 上传限制（前端预校验，最终以后端为准 TODO-BACKEND） */
export const ACCEPTED_UPLOAD_EXTENSIONS = ['.xlsx', '.xls', '.csv'] as const
export const MAX_UPLOAD_SIZE_MB = 20

/** 演示原型标识文案 */
export const DEMO_NOTICE = '演示原型 · 请勿录入真实敏感财务数据'
export const MOCK_DATA_LABEL = '演示数据'
