import type { Currency } from '@/api/contracts'
import { cn } from '@/lib/utils'
import { formatCurrency } from '@/lib/format'

export interface AmountTextProps {
  value: number
  currency?: Currency
  /** diff 模式：正数标红（多收），负数标绿（节省） */
  variant?: 'plain' | 'diff' | 'gain'
  className?: string
}

export function AmountText({
  value,
  currency = 'CNY',
  variant = 'plain',
  className,
}: AmountTextProps) {
  const toneClass =
    variant === 'diff'
      ? value > 0
        ? 'text-destructive-text'
        : value < 0
          ? 'text-success-text'
          : 'text-muted-foreground'
      : variant === 'gain'
        ? 'text-success-text'
        : 'text-foreground'

  const prefix = variant === 'diff' && value > 0 ? '+' : ''

  return (
    <span className={cn('tabular font-medium', toneClass, className)}>
      {prefix}
      {formatCurrency(value, currency)}
    </span>
  )
}
