import type { Currency } from '@/api/contracts'
import { cn } from '@/lib/utils'
import { formatCurrency } from '@/lib/format'

export interface BarSeriesDatum {
  label: string
  value: number
}

export interface BarSeriesProps {
  data: BarSeriesDatum[]
  height?: number
  /** 是否展示数值标签 */
  showValue?: boolean
  /** 柱状图只允许单一币种口径，避免跨币种对比失真 */
  currency?: Currency
  className?: string
}

/** 纯 CSS 柱状图：无第三方依赖，自适应容器宽度 */
export function BarSeries({
  data,
  height = 180,
  showValue = true,
  currency = 'CNY',
  className,
}: BarSeriesProps) {
  if (data.length === 0) {
    return <p className="py-10 text-center text-xs text-muted-foreground">暂无可视化数据</p>
  }

  const max = Math.max(...data.map((item) => item.value), 1)

  return (
    <div className={cn('w-full', className)}>
      <div className="flex items-stretch gap-2" style={{ height }}>
        {data.map((item) => {
          const ratio = Math.max(item.value / max, 0.02)
          return (
            <div
              key={item.label}
              className="flex h-full min-w-0 flex-1 flex-col items-center gap-1"
              title={`${item.label}：${formatCurrency(item.value, currency, 0)}`}
            >
              {showValue ? (
                <span className="tabular shrink-0 text-xs text-muted-foreground">
                  {formatCurrency(item.value, currency, 0)}
                </span>
              ) : null}
              <div className="flex w-full flex-1 items-end justify-center">
                <div
                  className="w-full max-w-[42px] rounded-t-md bg-gradient-to-t from-primary/35 to-primary transition-all"
                  style={{ height: `${ratio * 100}%` }}
                  aria-label={`${item.label} ${item.value}`}
                />
              </div>
              <span className="w-full shrink-0 truncate text-center text-xs text-muted-foreground">
                {item.label}
              </span>
            </div>
          )
        })}
      </div>
    </div>
  )
}
