import * as React from 'react'
import { useUiStore } from '@/store/uiStore'

/**
 * 主题应用：将主题模式同步到 <html> 的 class 与 localStorage
 * 支持 system 模式下跟随系统偏好实时切换
 */
export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const theme = useUiStore((state) => state.theme)

  React.useEffect(() => {
    const root = document.documentElement
    const media = window.matchMedia('(prefers-color-scheme: dark)')

    const apply = () => {
      const isDark = theme === 'dark' || (theme === 'system' && media.matches)
      root.classList.toggle('dark', isDark)
    }

    apply()
    localStorage.setItem('flowcore-theme', theme)

    if (theme !== 'system') return
    media.addEventListener('change', apply)
    return () => media.removeEventListener('change', apply)
  }, [theme])

  return <>{children}</>
}
