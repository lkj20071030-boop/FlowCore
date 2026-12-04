import { computed, toValue, type MaybeRefOrGetter } from 'vue'
import { useMutation, useQuery, useQueryClient, type QueryClient } from '@tanstack/vue-query'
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
  query: MaybeRefOrGetter<ExceptionQuery> = {},
  options: { enabled?: MaybeRefOrGetter<boolean> } = {},
) {
  const resolved = computed<ExceptionQuery>(() => toValue(query) ?? {})

  return useQuery({
    queryKey: computed(() => exceptionKeys.list(resolved.value)),
    queryFn: () =>
      request<PageResult<ExceptionItem>>({
        url: endpoints.exception.list,
        method: 'GET',
        params: {
          page: resolved.value.page ?? 1,
          pageSize: resolved.value.pageSize ?? 50,
          taskId: resolved.value.taskId,
          status: resolved.value.status,
          type: resolved.value.type,
          severity: resolved.value.severity,
          currency: resolved.value.currency,
          q: resolved.value.keyword,
          sort: resolved.value.sort,
        },
      }),
    enabled: computed(() => toValue(options.enabled) ?? true),
  })
}

/** 异常详情（证据溯源） */
export function useException(exceptionId: MaybeRefOrGetter<string | undefined>) {
  return useQuery({
    queryKey: computed(() => exceptionKeys.detail(toValue(exceptionId) ?? '')),
    queryFn: () =>
      request<ExceptionItem>({
        url: endpoints.exception.detail(toValue(exceptionId) as string),
      }),
    enabled: computed(() => Boolean(toValue(exceptionId))),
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
