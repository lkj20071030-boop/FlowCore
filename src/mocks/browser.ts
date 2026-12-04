import { setupWorker } from 'msw/browser'
import { handlers } from './handlers'

/** 浏览器端 Mock Worker */
export const worker = setupWorker(...handlers)

/**
 * 启动 Mock（未匹配的请求直接放行给真实后端）
 * 注意：service worker 路径与 scope 必须跟随部署子路径，否则 GitHub Pages 下无法拦截
 */
export async function startMockWorker(): Promise<void> {
  await worker.start({
    serviceWorker: {
      url: `${import.meta.env.BASE_URL}mockServiceWorker.js`,
      options: { scope: import.meta.env.BASE_URL },
    },
    onUnhandledFrame: 'bypass',
    quiet: false,
  })
}
