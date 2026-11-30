import type { Currency } from './common'

/**
 * 异常费用与人工确认契约
 * TODO-BACKEND：ExceptionType / ExceptionSeverity 枚举最终取值
 * TODO-BACKEND：人工确认语义（confirmed/dismissed 是否需审核意见、是否二次复核）
 * TODO-BACKEND：recoverableAmount 由前端提交还是后端计算
 * TODO-BACKEND：证据溯源字段格式（原始行号、文件指纹、片段截取规则）
 */
export type ExceptionType =
  | 'duplicate_charge'
  | 'rate_diff'
  | 'abnormal_amount'
  | 'missing_evidence'

export type ExceptionSeverity = 'high' | 'medium' | 'low'

export type ExceptionStatus = 'open' | 'confirmed' | 'dismissed'

/** AI 匹配依据：合同/基准值与账单实际值的关键字段比对 */
export interface AiMatchBasis {
  /** 比对项，如「海运费单价」 */
  label: string
  /** 合同或行业基准值 */
  expected: string
  /** 账单实际值 */
  actual: string
  /** 数据来源，如「合同 HT-2026-001 · 海运费」 */
  source: string
}

/** AI 建议动作：建议确认 / 建议人工复核 / 建议补齐凭据 */
export type AiSuggestion = 'confirm' | 'review' | 'verify'

/**
 * AI 核验分析
 * TODO-BACKEND：真实模型输出的解释文案、依据字段与置信度由后端提供，前端仅负责展示
 */
export interface AiAnalysis {
  /** 自然语言异常解释 */
  explanation: string
  /** 匹配依据 */
  basis: AiMatchBasis[]
  /** 置信度 0~1 */
  confidence: number
  /** 建议动作 */
  suggestion: AiSuggestion
}

/** 证据：原始记录溯源片段 */
export interface Evidence {
  billRecordId: string
  sourceRow: number
  billFileName: string
  snippet: string
  /** 关联的合同费率条目（费率差异类异常） */
  contractRefId?: string
  contractSnippet?: string
}

export interface ExceptionItem {
  id: string
  taskId: string
  type: ExceptionType
  severity: ExceptionSeverity
  title: string
  description: string
  expectedAmount: number
  actualAmount: number
  /** 差额，正数代表多收金额 */
  diffAmount: number
  currency: Currency
  evidence: Evidence[]
  /** AI 核验分析（演示数据，仅作辅助参考，不替代人工确认） */
  ai: AiAnalysis
  status: ExceptionStatus
  reviewer?: string
  reviewComment?: string
  reviewedAt?: string
  /** 人工确认后的可追回金额；仅代表已确认多收，不代表资金已实际追回 */
  recoverableAmount?: number
}

/** 人工确认提交体 */
export interface ReviewPayload {
  status: 'confirmed' | 'dismissed'
  comment?: string
}

/** 批量人工确认提交体 */
export interface BatchReviewPayload {
  ids: string[]
  status: 'confirmed' | 'dismissed'
  comment?: string
}

export interface BatchReviewResult {
  updated: number
}

/** 异常列表查询参数 */
export interface ExceptionQuery {
  taskId?: string
  status?: ExceptionStatus
  type?: ExceptionType
  // TODO-BACKEND: severity / currency / keyword / sort 的参数名与排序语义待后端确认
  severity?: ExceptionSeverity
  currency?: Currency
  /** 关键词：匹配异常标题、描述与编号（不区分大小写） */
  keyword?: string
  /** 差额排序：仅在指定币种时生效，避免跨币种比较数值 */
  sort?: 'diff_desc' | 'diff_asc'
  page?: number
  pageSize?: number
}
