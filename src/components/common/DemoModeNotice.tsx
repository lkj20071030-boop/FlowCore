import { ShieldAlert } from 'lucide-react'
import { DEMO_NOTICE } from '@/lib/constants'
import { cn } from '@/lib/utils'

export interface DemoModeNoticeProps {
  /** compact：仅一行提示；full：带说明的告示条 */
  variant?: 'compact' | 'full'
  className?: string
}

/**
 * 演示原型标识：本项目未接入真实鉴权，不得录入真实企业敏感财务数据
 */
export function DemoModeNotice({ variant = 'compact', className }: DemoModeNoticeProps) {
  return (
    <div
      role="note"
      className={cn(
        'flex items-start gap-2 rounded-md border border-warning/30 bg-warning/10 px-3 py-2 text-xs text-warning-foreground',
        className,
      )}
    >
      <ShieldAlert className="mt-0.5 h-3.5 w-3.5 shrink-0 text-warning-text" />
      <span className="text-foreground/80">
        <strong className="font-medium">{DEMO_NOTICE}</strong>
        {variant === 'full'
          ? ' · 当前版本未启用真实登录鉴权，所有数据均为模拟数据，仅用于产品演示与功能验证。'
          : null}
      </span>
    </div>
  )
}
