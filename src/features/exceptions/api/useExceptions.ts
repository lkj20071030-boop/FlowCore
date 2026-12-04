import { useMutation, useQuery, useQueryClient, type QueryClient } from '@tanstack/react-query'
import type {
  BatchReviewPayload,
  BatchReviewResult,
  ExceptionItem,
  ExceptionQuery,
  PageResult,
  ReviewPayload,
} from '@/api/contracts'
import { request } from '@/api/client'
import { endpoints } from '@/api/endpoints'
import { verificationKeys } from '@/features/verification/api/useVerification'

export const exceptionKeys = {
  all: ['exceptions'] as const,
  list: (query: ExceptionQuery) => [...exceptionKeys.all, 'list', query] as const,
  detail: (exceptionId: string) => [...exceptionKeys.all, 'detail', exceptionId] as const,
}

/** 异常列表（支持任务、状态、类型过滤；enabled 用于等待任务完成后再取结果） */
export function useExceptions(
  query: ExceptionQuery = {},
  options: { enabled?: boolean } = {},
) {
  return useQuery({
    queryKey: exceptionKeys.list(query),
    queryFn: () =>
      request<PageResult<ExceptionItem>>({
        url: endpoints.exception.list,
        method: 'GET',
        params: {
          page: query.page ?? 1,
          pageSize: query.pageSize ?? 50,
          taskId: query.taskId,
          status: query.status,
          type: query.type,
          severity: query.severity,
          currency: query.currency,
          q: query.keyword,
          sort: query.sort,
        },
      }),
    enabled: options.enabled ?? true,
  })
}

/** 异常详情（证据溯源） */
export function useException(exceptionId: string | undefined) {
  return useQuery({
    queryKey: exceptionKeys.detail(exceptionId ?? ''),
    queryFn: () => request<ExceptionItem>({ url: endpoints.exception.detail(exceptionId as string) }),
    enabled: Boolean(exceptionId),
  })
}

/** 确认结果会影响异常列表、任务汇总、报告与总览统计 */
function invalidateReviewRelated(queryClient: QueryClient) {
  void queryClient.invalidateQueries({ queryKey: exceptionKeys.all })
  void queryClient.invalidateQueries({ queryKey: verificationKeys.all })
  void queryClient.invalidateQueries({ queryKey: ['reports'] })
  void queryClient.invalidateQueries({ queryKey: ['dashboard'] })
}

/** 人工确认 / 驳回 */
export function useReviewException() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload: { exceptionId: string; review: ReviewPayload }) =>
      request<ExceptionItem>({
        url: endpoints.exception.review(payload.exceptionId),
        method: 'POST',
        data: payload.review,
      }),
    onSuccess: () => invalidateReviewRelated(queryClient),
  })
}

/** 批量人工确认 / 驳回 */
export function useBatchReview() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload: BatchReviewPayload) =>
      request<BatchReviewResult>({
        url: endpoints.exception.batchReview,
        method: 'POST',
        data: payload,
      }),
    onSuccess: () => invalidateReviewRelated(queryClient),
  })
}
