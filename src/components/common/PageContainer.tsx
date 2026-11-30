import * as React from 'react'
import { cn } from '@/lib/utils'

/** 页面内容容器：统一最大宽度与内边距 */
export function PageContainer({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn('mx-auto w-full max-w-[1440px] space-y-6 p-4 sm:p-6', className)}
      {...props}
    />
  )
}
