import * as React from 'react'
import { cn } from '@/lib/utils'

type GlassLevel = 'card' | 'panel'

export interface GlassPanelProps extends React.HTMLAttributes<HTMLDivElement> {
  /** card：卡片级圆角；panel：面板级更强阴影 */
  level?: GlassLevel
}

/** 数据容器：使用稳定底色与边界建立层级；毛玻璃仅保留给导航与浮层 */
export function GlassPanel({ level = 'card', className, ...props }: GlassPanelProps) {
  return (
    <div
      className={cn(
        'border border-border bg-card',
        level === 'card' ? 'rounded-xl shadow-sm' : 'rounded-2xl shadow-lg',
        className,
      )}
      {...props}
    />
  )
}
