import { useQuery } from '@tanstack/react-query'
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
export function useReport(taskId: string | undefined) {
  return useQuery({
    queryKey: reportKeys.detail(taskId ?? ''),
    queryFn: () => request<VerificationReport>({ url: endpoints.report.detail(taskId as string) }),
    enabled: Boolean(taskId),
  })
}

/** 经营总览指标 */
export function useDashboardOverview() {
  return useQuery({
    queryKey: dashboardKeys.overview,
    queryFn: () => request<DashboardOverview>({ url: endpoints.dashboard.overview }),
  })
}
