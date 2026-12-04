/**
 * 接口路径唯一来源
 * TODO-BACKEND：所有路径待后端确认
 */
export const endpoints = {
  verification: {
    upload: '/verifications/upload',
    tasks: '/verifications/tasks',
    task: (taskId: string) => `/verifications/tasks/${taskId}`,
    contractRates: (taskId: string) => `/verifications/tasks/${taskId}/contract-rates`,
    billRecords: (taskId: string) => `/verifications/tasks/${taskId}/bill-records`,
  },
  exception: {
    list: '/exceptions',
    batchReview: '/exceptions/batch-review',
    detail: (exceptionId: string) => `/exceptions/${exceptionId}`,
    review: (exceptionId: string) => `/exceptions/${exceptionId}/review`,
  },
  report: {
    detail: (taskId: string) => `/reports/${taskId}`,
  },
  dashboard: {
    overview: '/dashboard/overview',
  },
} as const
