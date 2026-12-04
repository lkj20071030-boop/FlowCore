import type { AmountBuckets as AmountBucketsValue } from '@/api/contracts'
import { formatNumber, toMoneyList } from '@/lib/format'
import { cn } from '@/lib/utils'

export interface AmountBucketsProps {
  amounts: AmountBucketsValue
  /** 紧凑模式：用于正文或表格内的多币种金额 */
  compact?: boolean
  className?: string
}

/**
 * 多币种金额：按固定币种顺序逐行展示，金额右对齐。
 * 不使用加号连接，避免被理解为跨币种求和。
 */
export function AmountBuckets({ amounts, compact = false, className }: AmountBucketsProps) {
  const list = toMoneyList(amounts)

  if (list.length === 0) {
    return (
      <span className={cn('tabular font-semibold', compact ? 'text-sm' : 'text-xl', className)}>
        0.00
      </span>
    )
  }

  return (
    <div className={cn('w-full space-y-0.5', className)}>
      {list.map((item) => (
        <div key={item.currency} className="flex items-baseline justify-between gap-4">
          <span className="text-xs font-medium tracking-wide text-muted-foreground">
            {item.currency}
          </span>
          <span
            className={cn('tabular font-semibold leading-tight', compact ? 'text-sm' : 'text-xl')}
          >
            {formatNumber(item.amount, 2)}
          </span>
        </div>
      ))}
    </div>
  )
}
