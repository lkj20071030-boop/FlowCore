import type {
  Currency,
  ExceptionQuery,
  ExceptionSeverity,
  ExceptionStatus,
  ExceptionType,
} from '@/api/contracts'
import {
  EXCEPTION_SEVERITY_LABEL,
  EXCEPTION_STATUS_LABEL,
  EXCEPTION_TYPE_LABEL,
} from '@/lib/constants'

export type ExceptionSort = NonNullable<ExceptionQuery['sort']>

/** 异常中心筛选状态（与 URL 查询参数一一对应） */
export interface ExceptionFilters {
  status: ExceptionStatus | 'all'
  type: ExceptionType | 'all'
  severity: ExceptionSeverity | 'all'
  currency: Currency | 'all'
  taskId?: string
  keyword: string
  sort?: ExceptionSort
}

const CURRENCY_VALUES: readonly Currency[] = ['CNY', 'USD', 'EUR']

function readStatus(value: string | null): ExceptionStatus | 'all' {
  return value !== null && Object.hasOwn(EXCEPTION_STATUS_LABEL, value)
    ? (value as ExceptionStatus)
    : 'all'
}

function readType(value: string | null): ExceptionType | 'all' {
  return value !== null && Object.hasOwn(EXCEPTION_TYPE_LABEL, value)
    ? (value as ExceptionType)
    : 'all'
}

function readSeverity(value: string | null): ExceptionSeverity | 'all' {
  return value !== null && Object.hasOwn(EXCEPTION_SEVERITY_LABEL, value)
    ? (value as ExceptionSeverity)
    : 'all'
}

function readCurrency(value: string | null): Currency | 'all' {
  return value !== null && (CURRENCY_VALUES as readonly string[]).includes(value)
    ? (value as Currency)
    : 'all'
}

function readSort(value: string | null): ExceptionSort | undefined {
  return value === 'diff_desc' || value === 'diff_asc' ? value : undefined
}

/** 解析 URL 查询参数；非法值回退 all / 默认值 */
export function parseExceptionFilters(params: URLSearchParams): ExceptionFilters {
  const currency = readCurrency(params.get('currency'))
  return {
    status: readStatus(params.get('status')),
    type: readType(params.get('type')),
    severity: readSeverity(params.get('severity')),
    currency,
    taskId: params.get('taskId') || undefined,
    keyword: params.get('q') ?? '',
    // 未指定币种时忽略排序，避免跨币种比较差额
    sort: currency !== 'all' ? readSort(params.get('sort')) : undefined,
  }
}

/** 生成规范化查询参数：默认值不写入 URL，非法值自然被丢弃 */
export function buildExceptionSearchParams(filters: ExceptionFilters): URLSearchParams {
  const params = new URLSearchParams()
  if (filters.status !== 'all') params.set('status', filters.status)
  if (filters.type !== 'all') params.set('type', filters.type)
  if (filters.severity !== 'all') params.set('severity', filters.severity)
  if (filters.currency !== 'all') params.set('currency', filters.currency)
  if (filters.taskId) params.set('taskId', filters.taskId)
  const keyword = filters.keyword.trim()
  if (keyword) params.set('q', keyword)
  if (filters.currency !== 'all' && filters.sort) params.set('sort', filters.sort)
  return params
}

/** 转换为接口查询参数 */
export function toExceptionQuery(filters: ExceptionFilters): ExceptionQuery {
  return {
    taskId: filters.taskId,
    status: filters.status === 'all' ? undefined : filters.status,
    type: filters.type === 'all' ? undefined : filters.type,
    severity: filters.severity === 'all' ? undefined : filters.severity,
    currency: filters.currency === 'all' ? undefined : filters.currency,
    keyword: filters.keyword.trim() || undefined,
    sort: filters.currency !== 'all' ? filters.sort : undefined,
  }
}

/** 是否存在非默认筛选条件（用于重置按钮禁用态） */
export function hasActiveExceptionFilters(filters: ExceptionFilters): boolean {
  return (
    filters.status !== 'all' ||
    filters.type !== 'all' ||
    filters.severity !== 'all' ||
    filters.currency !== 'all' ||
    Boolean(filters.taskId) ||
    filters.keyword.trim() !== ''
  )
}
