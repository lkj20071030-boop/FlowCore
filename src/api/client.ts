import axios, { type AxiosError, type AxiosInstance, type AxiosRequestConfig, type AxiosResponse } from 'axios'
import type { ApiResponse } from '@/api/contracts'
import { env } from '@/lib/env'
import { ApiError } from './errors'

export const http: AxiosInstance = axios.create({
  baseURL: env.apiBaseUrl,
  timeout: 20000,
})

http.interceptors.request.use((config) => {
  // TODO-BACKEND：接入真实鉴权后在此注入 Authorization 与租户标识
  return config
})

http.interceptors.response.use(
  (response) => response,
  (error: AxiosError<ApiResponse<unknown>>) => {
    const payload = error.response?.data
    return Promise.reject(
      new ApiError(
        payload?.message ?? error.message ?? '网络异常',
        payload?.code ?? error.response?.status ?? -1,
        payload?.traceId,
      ),
    )
  },
)

let servingMock = false

/** 当前请求是否由 MSW 提供（用于全局展示「演示数据」标识） */
export function isServingMock(): boolean {
  return servingMock
}

/**
 * 发起请求并解包统一响应结构。
 * TODO-BACKEND：确认响应包装格式后，收敛下方的兼容分支
 */
export async function request<T>(config: AxiosRequestConfig): Promise<T> {
  const response: AxiosResponse<ApiResponse<T> | T> = await http.request(config)
  if (response.headers['x-mock'] === 'true') servingMock = true

  const body = response.data as ApiResponse<T>
  if (body && typeof body === 'object' && 'code' in body && 'data' in body) {
    if (body.code !== 0 && body.code !== 200) {
      throw new ApiError(body.message || '业务处理失败', body.code, body.traceId)
    }
    if (body.mock) servingMock = true
    return body.data
  }

  // 兼容 RESTful 裸 body 的临时分支
  return response.data as T
}
