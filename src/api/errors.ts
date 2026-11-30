/** 统一业务异常 */
export class ApiError extends Error {
  readonly code: number
  readonly traceId?: string

  constructor(message: string, code = -1, traceId?: string) {
    super(message)
    this.name = 'ApiError'
    this.code = code
    this.traceId = traceId
  }
}

/** 将任意错误归一为可展示文案 */
export function resolveErrorMessage(error: unknown): string {
  if (error instanceof ApiError) return error.message
  if (error instanceof Error) return error.message
  return '请求失败，请稍后重试'
}
