import { Loader2 } from 'lucide-react'
import * as React from 'react'
import { env } from '@/lib/env'

/**
 * 单例启动 MSW，避免 StrictMode 下重复启动
 */
let bootstrapPromise: Promise<void> | null = null

function bootstrapMock(): Promise<void> {
  if (!bootstrapPromise) {
    bootstrapPromise = import('@/mocks/browser').then((module) => module.startMockWorker())
  }
  return bootstrapPromise
}

/**
 * Mock Provider：在 Worker 就绪前不渲染业务，避免首屏请求穿透到未启动的 Mock
 * 生产环境（VITE_ENABLE_MOCK=false）直接放行
 */
export function MockProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = React.useState(!env.enableMock)

  React.useEffect(() => {
    if (!env.enableMock) return
    let cancelled = false
    void bootstrapMock().then(() => {
      if (!cancelled) setReady(true)
    })
    return () => {
      cancelled = true
    }
  }, [])

  if (!ready) {
    return (
      <div className="flex h-screen flex-col items-center justify-center gap-3 text-sm text-muted-foreground">
        <Loader2 className="h-5 w-5 animate-spin text-primary" />
        正在初始化演示数据…
      </div>
    )
  }

  return <>{children}</>
}
