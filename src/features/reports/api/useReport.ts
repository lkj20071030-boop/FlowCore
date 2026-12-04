import { computed, toValue, type MaybeRefOrGetter } from 'vue'
import { useQuery } from '@tanstack/vue-query'
import type { DashboardOverview, VerificationReport } from '@/api/contracts'
import { request } from '@/api/client'
import { endpoints } from '@/api/endpoints'

export const reportKeys = {
  detail: (taskId: string) => ['reports', 'detail', taskId] as const,
}

export const dashboardKeys = {
  overview: ['dashboard', 'overview'] as const,
}

/** 核验报告（交付物） */
export function useReport(taskId: MaybeRefOrGetter<string | undefined>) {
  return useQuery({
    queryKey: computed(() => reportKeys.detail(toValue(taskId) ?? '')),
    queryFn: () =>
      request<VerificationReport>({ url: endpoints.report.detail(toValue(taskId) as string) }),
    enabled: computed(() => Boolean(toValue(taskId))),
  })
}

/** 经营总览指标 */
export function useDashboardOverview() {
  return useQuery({
    queryKey: dashboardKeys.overview,
    queryFn: () => request<DashboardOverview>({ url: endpoints.dashboard.overview }),
  })
}
