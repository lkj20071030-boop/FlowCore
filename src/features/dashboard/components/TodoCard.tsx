import type { LucideIcon } from 'lucide-react'
import { ArrowRight } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { GlassPanel } from '@/components/common/GlassPanel'
import { cn } from '@/lib/utils'

const TONE_STYLE = {
  primary: 'bg-primary/12 text-primary',
  success: 'bg-success/15 text-success-text',
  warning: 'bg-warning/18 text-warning-text',
  destructive: 'bg-destructive/12 text-destructive',
} as const

export interface TodoCardProps {
  label: string
  /** 支持多币种金额等复合内容 */
  value: ReactNode
  hint?: string
  icon: LucideIcon
  tone?: keyof typeof TONE_STYLE
  /** 点击后跳转地址（可携带 query） */
  to: string
  /** 右侧行动提示，如「去处理」「查看明细」 */
  actionLabel: string
  className?: string
}

/**
 * 今日待办卡：整卡可点击的待办入口，复用 GlassPanel。
 * 悬停边框高亮 + 右侧行动提示 + 键盘焦点环，明确可交互。
 */
export function TodoCard({
  label,
  value,
  hint,
  icon: Icon,
  tone = 'primary',
  to,
  actionLabel,
  className,
}: TodoCardProps) {
  return (
    <Link
      to={to}
      className={cn(
        'group block h-full rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background',
        className,
      )}
    >
      <GlassPanel className="flex h-full flex-col gap-3 p-4 transition-colors group-hover:border-primary/50 group-focus-visible:border-primary/50">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0 flex-1 space-y-1">
            <p className="text-xs text-muted-foreground">{label}</p>
            <div className="tabular text-2xl font-semibold leading-tight">{value}</div>
            {hint ? <p className="text-xs text-muted-foreground">{hint}</p> : null}
          </div>
          <span
            className={cn(
              'flex h-9 w-9 shrink-0 items-center justify-center rounded-lg',
              TONE_STYLE[tone],
            )}
          >
            <Icon className="h-4 w-4" />
          </span>
        </div>
        <span className="mt-auto inline-flex items-center gap-1 self-end text-xs font-medium text-primary">
          {actionLabel}
          <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
        </span>
      </GlassPanel>
    </Link>
  )
}
