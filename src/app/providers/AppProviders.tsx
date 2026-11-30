import * as React from 'react'
import { Toaster } from '@/components/ui/sonner'
import { MockProvider } from './MockProvider'
import { QueryProvider } from './QueryProvider'
import { ThemeProvider } from './ThemeProvider'

/** 应用级 Provider 装配（顺序：主题 → 数据 → Mock → 全局提示） */
export function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider>
      <QueryProvider>
        <MockProvider>
          {children}
          <Toaster />
        </MockProvider>
      </QueryProvider>
    </ThemeProvider>
  )
}
