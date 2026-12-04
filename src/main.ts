import { createApp } from 'vue'
import { createPinia } from 'pinia'
import { VueQueryPlugin } from '@tanstack/vue-query'
import '@/styles/globals.css'
import App from './App.vue'
import { router } from './router'
import { queryClient } from './api/queryClient'
import { env } from './lib/env'

async function bootstrap() {
  // Mock 就绪后再挂载，避免首屏请求穿透到未启动的 Service Worker
  if (env.enableMock) {
    const { startMockWorker } = await import('@/mocks/browser')
    await startMockWorker()
  }

  const app = createApp(App)
  app.use(createPinia())
  app.use(router)
  app.use(VueQueryPlugin, { queryClient })
  await router.isReady()
  app.mount('#app')
}

void bootstrap().catch((error: unknown) => {
  console.error('[FlowCore] 应用启动失败', error)
  const container = document.getElementById('app')
  if (!container) return

  const panel = document.createElement('main')
  panel.className = 'flex min-h-screen flex-col items-center justify-center gap-4 p-6 text-center'
  panel.setAttribute('role', 'alert')
  const title = document.createElement('h1')
  title.className = 'text-lg font-semibold'
  title.textContent = 'FlowCore 暂时无法启动'
  const message = document.createElement('p')
  message.className = 'max-w-md text-sm text-muted-foreground'
  message.textContent = '请检查网络连接，并允许浏览器使用 Service Worker 后重新加载。'
  const retry = document.createElement('button')
  retry.type = 'button'
  retry.className = 'rounded-md border border-input px-4 py-2 text-sm'
  retry.textContent = '重新加载'
  retry.addEventListener('click', () => window.location.reload())
  panel.append(title, message, retry)
  container.replaceChildren(panel)
})
