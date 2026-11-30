import { Toaster as SonnerToaster } from 'sonner'
import { useUiStore } from '@/store/uiStore'

/**
 * 全局消息提示容器
 * 主题跟随 uiStore，保证深浅色一致
 */
export function Toaster() {
  const theme = useUiStore((state) => state.theme)
  return (
    <SonnerToaster
      position="top-right"
      richColors
      closeButton
      theme={theme === 'dark' ? 'dark' : 'light'}
    />
  )
}
