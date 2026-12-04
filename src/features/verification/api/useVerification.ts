import { computed, toValue, type MaybeRefOrGetter } from 'vue'
import { useMutation, useQuery, useQueryClient } from '@tanstack/vue-query'
import type {
  BillRecord,
  ContractRate,
  PageResult,
  UploadResult,
  VerificationTask,
} from '@/api/contracts'
import { request } from '@/api/client'
import { endpoints } from '@/api/endpoints'

export const verificationKeys = {
  all: ['verification'] as const,
  tasks: (page: number, pageSize: number) =>
    [...verificationKeys.all, 'tasks', page, pageSize] as const,
  task: (taskId: string) => [...verificationKeys.all, 'task', taskId] as const,
  contractRates: (taskId: string) => [...verificationKeys.all, 'contract-rates', taskId] as const,
  billRecords: (taskId: string) => [...verificationKeys.all, 'bill-records', taskId] as const,
}

/** 核验任务列表（refetchInterval 用于列表页展示进度推进） */
export function useTasks(page = 1, pageSize = 20, refetchInterval?: number) {
  return useQuery({
    queryKey: verificationKeys.tasks(page, pageSize),
    queryFn: () =>
      request<PageResult<VerificationTask>>({
        url: endpoints.verification.tasks,
        method: 'GET',
        params: { page, pageSize },
      }),
    refetchInterval,
  })
}

/** 单个核验任务（未完成时自动轮询进度） */
export function useTask(taskId: MaybeRefOrGetter<string | undefined>) {
  return useQuery({
    queryKey: computed(() => verificationKeys.task(toValue(taskId) ?? '')),
    queryFn: () =>
      request<VerificationTask>({ url: endpoints.verification.task(toValue(taskId) as string) }),
    enabled: computed(() => Boolean(toValue(taskId))),
    refetchInterval: (query) => {
      const status = query.state.data?.status
      return status && status !== 'completed' && status !== 'failed' ? 1200 : false
    },
  })
}

/** 合同费率明细 */
export function useContractRates(taskId: MaybeRefOrGetter<string | undefined>) {
  return useQuery({
    queryKey: computed(() => verificationKeys.contractRates(toValue(taskId) ?? '')),
    queryFn: () =>
      request<ContractRate[]>({
        url: endpoints.verification.contractRates(toValue(taskId) as string),
      }),
    enabled: computed(() => Boolean(toValue(taskId))),
  })
}

/** 账单原始记录（证据溯源） */
export function useBillRecords(taskId: MaybeRefOrGetter<string | undefined>) {
  return useQuery({
    queryKey: computed(() => verificationKeys.billRecords(toValue(taskId) ?? '')),
    queryFn: () =>
      request<BillRecord[]>({
        url: endpoints.verification.billRecords(toValue(taskId) as string),
      }),
    enabled: computed(() => Boolean(toValue(taskId))),
  })
}

/** 上传合同费率与物流账单 */
export function useUploadVerification() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload: { contractFile: File; billFiles: File[] }) => {
      const formData = new FormData()
      formData.append('contractFile', payload.contractFile)
      payload.billFiles.forEach((file) => formData.append('billFiles', file))
      return request<UploadResult>({
        url: endpoints.verification.upload,
        method: 'POST',
        data: formData,
      })
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: verificationKeys.all })
    },
  })
}
