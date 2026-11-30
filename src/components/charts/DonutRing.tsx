import { cn } from '@/lib/utils'

export interface DonutSegment {
  label: string
  value: number
  color: string
}

export interface DonutRingProps {
  segments: DonutSegment[]
  centerLabel?: string
  centerValue?: string
  size?: number
  className?: string
}

const RADIUS = 42
const CIRCUMFERENCE = 2 * Math.PI * RADIUS

/** 纯 SVG 环形图：用于异常类型分布 */
export function DonutRing({
  segments,
  centerLabel,
  centerValue,
  size = 168,
  className,
}: DonutRingProps) {
  const total = segments.reduce((sum, item) => sum + item.value, 0)

  if (total === 0) {
    return <p className="py-10 text-center text-xs text-muted-foreground">暂无分布数据</p>
  }

  let offset = 0

  return (
    <div className={cn('flex flex-col items-center gap-4 sm:flex-row sm:justify-center', className)}>
      <svg width={size} height={size} viewBox="0 0 100 100" role="img" aria-label="异常类型分布">
        <circle
          cx="50"
          cy="50"
          r={RADIUS}
          fill="none"
          strokeWidth="12"
          className="stroke-muted/50"
        />
        {segments.map((segment) => {
          const ratio = segment.value / total
          const dash = ratio * CIRCUMFERENCE
          const node = (
            <circle
              key={segment.label}
              cx="50"
              cy="50"
              r={RADIUS}
              fill="none"
              strokeWidth="12"
              stroke={segment.color}
              strokeDasharray={`${dash} ${CIRCUMFERENCE - dash}`}
              strokeDashoffset={-offset}
              strokeLinecap="butt"
              transform="rotate(-90 50 50)"
            />
          )
          offset += dash
          return node
        })}
        {centerValue ? (
          <text x="50" y="48" textAnchor="middle" className="fill-foreground text-xs font-semibold">
            {centerValue}
          </text>
        ) : null}
        {centerLabel ? (
          <text x="50" y="60" textAnchor="middle" className="fill-muted-foreground text-[8px]">
            {centerLabel}
          </text>
        ) : null}
      </svg>

      <ul className="space-y-2">
        {segments.map((segment) => (
          <li key={segment.label} className="flex items-center gap-2 text-xs">
            <span
              className="h-2.5 w-2.5 rounded-sm"
              style={{ backgroundColor: segment.color }}
              aria-hidden
            />
            <span className="text-muted-foreground">{segment.label}</span>
            <span className="tabular font-medium">{segment.value}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
