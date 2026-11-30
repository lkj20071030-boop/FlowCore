import type { AmountBuckets, Currency } from './common'
import type { Evidence, ExceptionType } from './exception'

/**
 * 核验报告契约（对外交付物）
 * 展示：核验数量、异常金额、异常分类、原始证据、人工确认后的可追回金额
 */
export interface ExceptionTypeStat {
  type: ExceptionType
  count: number
  /** 该类型异常涉及金额，按币种分别汇总 */
  amounts: AmountBuckets
}

export interface VerificationReport {
  taskId: string
  taskName: string
  generatedAt: string
  totalChecked: number
  passedCount: number
  exceptionCount: number
  /** 风险金额：按币种分别汇总，禁止跨币种相加 */
  riskAmounts: AmountBuckets
  /** 已确认可追回金额：人工确认后的多收金额，按币种分别汇总；不代表已到账 */
  recoveredAmounts: AmountBuckets
  typeDistribution: ExceptionTypeStat[]
  handlingResult: {
    confirmed: number
    dismissed: number
    pending: number
  }
  evidence: Evidence[]
}

/** 经营总览指标 */
export interface DashboardOverview {
  totalTasks: number
  completedTasks: number
  totalChecked: number
  exceptionCount: number
  riskAmounts: AmountBuckets
  recoveredAmounts: AmountBuckets
  typeDistribution: ExceptionTypeStat[]
  /** 近 6 个月风险金额趋势（单币种口径，避免趋势对比失真） */
  trend: { period: string; amount: number }[]
  trendCurrency: Currency
}
