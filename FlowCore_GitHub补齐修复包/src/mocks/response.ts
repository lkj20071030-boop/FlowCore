import { HttpResponse } from 'msw'
import { env } from '@/lib/env'
import type { ApiResponse, PageResult } from '@/api/contracts'

/** Mock 接口统一前缀 */
export const MOCK_BASE = env.apiBaseUrl

/** 拼接完整 mock 路径 */
export function apiPath(path: string): string {
  return `${MOCK_BASE}${path}`
}

/** 成功响应：统一包装 + x-mock 标识 */
export function ok<T>(data: T) {
  const body: ApiResponse<T> = { code: 0, message: 'ok', data, mock: true }
  return HttpResponse.json(body, { headers: { 'x-mock': 'true' } })
}

/** 分页成功响应：total 为过滤后的全量条数，不能取当前页条数 */
export function okPage<T>(list: T[], page: number, pageSize: number, total = list.length) {
  const payload: PageResult<T> = {
    list,
    total,
    page,
    pageSize,
  }
  return ok(payload)
}

/** 失败响应 */
export function fail(code: number, message: string, status = 200) {
  const body: ApiResponse<null> = { code, message, data: null, mock: true }
  return HttpResponse.json(body, { status, headers: { 'x-mock': 'true' } })
}
