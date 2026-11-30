import { delay, http } from 'msw'
import type { BatchReviewPayload } from '@/api/contracts'
import { db } from '../db'
import { apiPath, fail, ok, okPage } from '../response'

const MOCK_LATENCY = 260

const SEVERITY_VALUES = ['high', 'medium', 'low'] as const
const CURRENCY_VALUES = ['CNY', 'USD', 'EUR'] as const
const SORT_VALUES = ['diff_desc', 'diff_asc'] as const

/** 仅接受白名单内的查询值，非法值视为未指定 */
function parseOneOf<T extends string>(values: readonly T[], value: string | null): T | undefined {
  if (value === null) return undefined
  return (values as readonly string[]).includes(value) ? (value as T) : undefined
}

export const exceptionHandlers = [
  // 异常列表（支持任务、状态、类型、风险等级、币种、关键词过滤与差额排序）
  http.get(apiPath('/exceptions'), async ({ request }) => {
    await delay(MOCK_LATENCY)
    const url = new URL(request.url)
    const page = Number(url.searchParams.get('page') ?? 1)
    const pageSize = Number(url.searchParams.get('pageSize') ?? 20)
    const currency = parseOneOf(CURRENCY_VALUES, url.searchParams.get('currency'))
    const sort = parseOneOf(SORT_VALUES, url.searchParams.get('sort'))
    const filtered = db.listExceptions({
      taskId: url.searchParams.get('taskId') ?? undefined,
      status: url.searchParams.get('status') ?? undefined,
      type: url.searchParams.get('type') ?? undefined,
      severity: parseOneOf(SEVERITY_VALUES, url.searchParams.get('severity')),
      currency,
      keyword: url.searchParams.get('q') ?? undefined,
      // 仅当指定币种且排序值合法时生效，避免跨币种比较差额数值
      sort: currency && sort ? sort : undefined,
    })
    const start = (page - 1) * pageSize
    return okPage(filtered.slice(start, start + pageSize), page, pageSize, filtered.length)
  }),

  // 异常详情（证据溯源）
  http.get(apiPath('/exceptions/:exceptionId'), async ({ params }) => {
    await delay(MOCK_LATENCY)
    const item = db.findException(String(params.exceptionId))
    if (!item) return fail(1404, '异常记录不存在')
    return ok(item)
  }),

  // 批量人工确认 / 驳回（演示）
  http.post(apiPath('/exceptions/batch-review'), async ({ request }) => {
    await delay(MOCK_LATENCY)
    const payload = (await request.json()) as Partial<BatchReviewPayload>
    if (!Array.isArray(payload.ids) || payload.ids.length === 0) {
      return fail(1002, '请选择需要处理的异常')
    }
    if (payload.status !== 'confirmed' && payload.status !== 'dismissed') {
      return fail(1002, '确认动作非法')
    }
    const updated = db.reviewExceptions(payload.ids, payload.status, payload.comment)
    return ok({ updated })
  }),

  // 人工确认 / 驳回
  // TODO-BACKEND：确认语义、审核意见必填性、是否二次复核、recoverableAmount 计算方
  http.post(apiPath('/exceptions/:exceptionId/review'), async ({ params, request }) => {
    await delay(MOCK_LATENCY)
    const item = db.findException(String(params.exceptionId))
    if (!item) return fail(1404, '异常记录不存在')
    const payload = (await request.json()) as { status?: string; comment?: string }
    if (payload.status !== 'confirmed' && payload.status !== 'dismissed') {
      return fail(1002, '确认动作非法')
    }
    item.status = payload.status
    item.reviewComment = payload.comment
    item.reviewedAt = new Date().toISOString()
    item.reviewer = '演示审核员'
    item.recoverableAmount = payload.status === 'confirmed' ? item.diffAmount : 0
    return ok(item)
  }),
]
