/**
 * 通用接口契约
 * TODO-BACKEND：统一响应包装格式（{code,message,data} 或 RESTful 裸 body）
 * TODO-BACKEND：分页参数与返回字段命名（page/pageSize 或 pageNum/pageSize）
 */
export interface ApiResponse<T> {
  code: number
  message: string
  data: T
  traceId?: string
  /** 由前端拦截器根据响应头 x-mock 注入，用于标识演示数据 */
  mock?: boolean
}

/** 分页请求入参 */
export interface PageQuery {
  page: number
  pageSize: number
}

/** 分页返回结构 */
export interface PageResult<T> {
  list: T[]
  total: number
  page: number
  pageSize: number
}

/** TODO-BACKEND：币种枚举最终取值范围 */
export type Currency = 'CNY' | 'USD' | 'EUR'

/** 单币种金额 */
export interface MoneyAmount {
  currency: Currency
  amount: number
}

/**
 * 按币种汇总的金额。
 * 核验场景不做汇率折算，不同币种必须分别汇总与展示。
 */
export type AmountBuckets = Partial<Record<Currency, number>>
