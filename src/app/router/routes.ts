/** 路由路径唯一来源（不含组件引用，避免循环依赖） */
export const ROUTES = {
  root: '/',
  login: '/login',
  dashboard: '/dashboard',
  verification: {
    root: '/verification',
    upload: '/verification/upload',
    tasks: '/verification/tasks',
    taskDetailPattern: '/verification/tasks/:taskId',
    taskDetail: (taskId: string) => `/verification/tasks/${taskId}`,
  },
  exceptions: {
    root: '/exceptions',
    detailPattern: '/exceptions/:exceptionId',
    detail: (exceptionId: string) => `/exceptions/${exceptionId}`,
  },
  reports: {
    detailPattern: '/reports/:taskId',
    detail: (taskId: string) => `/reports/${taskId}`,
  },
  settings: '/settings',
} as const
