/** 运行时环境变量，统一在此读取，业务代码禁止直接访问 import.meta.env */
export const env = {
  appTitle: import.meta.env.VITE_APP_TITLE ?? 'FlowCore',
  apiBaseUrl: import.meta.env.VITE_API_BASE_URL ?? '/api',
  enableMock: import.meta.env.VITE_ENABLE_MOCK !== 'false',
} as const
