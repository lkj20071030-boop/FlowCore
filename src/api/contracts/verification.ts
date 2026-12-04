import type { AmountBuckets, Currency } from './common'

/**
 * 核验任务与文件相关契约
 * TODO-BACKEND：任务状态机取值、进度获取方式（轮询 / SSE / WebSocket）
 * TODO-BACKEND：上传字段名、文件数量上限、大小上限、是否分片
 * TODO-BACKEND：金额单位与精度（分 / 元 / decimal 字符串）
 */
export type TaskStatus = 'pending' | 'parsing' | 'verifying' | 'completed' | 'failed'

/** 核验结果汇总 */
export interface TaskSummary {
  totalChecked: number
  passedCount: number
  exceptionCount: number
  /** 风险金额：按币种分别汇总，禁止跨币种相加 */
  riskAmounts: AmountBuckets
}

export interface VerificationTask {
  id: string
  name: string
  status: TaskStatus
  /** 0 ~ 100 */
  progress: number
  contractFileName: string
  billFileNames: string[]
  createdAt: string
  finishedAt?: string
  failureReason?: string
  summary?: TaskSummary
}

/** 上传返回 */
export interface UploadResult {
  taskId: string
  accepted: boolean
  message?: string
}

/** 合同费率条目 */
export interface ContractRate {
  id: string
  contractNo: string
  carrier: string
  lane: string
  chargeItem: string
  unit: string
  rate: number
  currency: Currency
  effectiveFrom: string
  effectiveTo: string
}

/** 物流账单原始记录 */
export interface BillRecord {
  id: string
  billNo: string
  carrier: string
  lane: string
  chargeItem: string
  amount: number
  currency: Currency
  quantity: number
  unit: string
  occurredAt: string
  /** 原始文件中的行号，用于证据溯源 */
  sourceRow: number
}
