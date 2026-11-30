import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'
import { GlassPanel } from '@/components/common/GlassPanel'

const TONE_STYLE = {
  primary: 'bg-primary/12 text-primary',
  success: 'bg-success/15 text-success-text',
  warning: 'bg-warning/18 text-warning-text',
  destructive: 'bg-destructive/12 text-destructive-text',
} as const

export interface StatCardProps {
  label: string
  value: ReactNode
  hint?: string
  icon?: LucideIcon
  tone?: keyof typeof TONE_STYLE
  className?: string
}

/** 指标卡：经营总览与报告页的核心数字展示 */
export function StatCard({ label, value, hint, icon: Icon, tone = 'primary', className }: StatCardProps) {
  return (
    <GlassPanel className={cn('flex items-start justify-between gap-4 p-4', className)}>
      <div className="min-w-0 flex-1 space-y-1">
        <p className="text-xs text-muted-foreground">{label}</p>
        <div className="tabular text-2xl font-semibold leading-tight">{value}</div>
        {hint ? <p className="text-xs text-muted-foreground">{hint}</p> : null}
      </div>
      {Icon ? (
        <span
          className={cn(
            'flex h-9 w-9 shrink-0 items-center justify-center rounded-lg',
            TONE_STYLE[tone],
          )}
        >
          <Icon className="h-4 w-4" />
        </span>
      ) : null}
    </GlassPanel>
  )
}
