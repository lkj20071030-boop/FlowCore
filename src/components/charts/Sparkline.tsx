import { useId } from 'react'
import { cn } from '@/lib/utils'

export interface SparklineProps {
  data: number[]
  height?: number
  className?: string
}

const VIEW_WIDTH = 100
const VIEW_HEIGHT = 32
const PADDING = 3

/** 纯 SVG 迷你趋势图：用于指标卡与报告的走势示意 */
export function Sparkline({ data, height = 64, className }: SparklineProps) {
  const gradientId = useId()

  if (data.length < 2) {
    return <p className="py-6 text-center text-xs text-muted-foreground">数据不足以绘制趋势</p>
  }

  const max = Math.max(...data)
  const min = Math.min(...data)
  const range = max - min || 1

  const points = data.map((value, index) => {
    const x = (index / (data.length - 1)) * VIEW_WIDTH
    const y = VIEW_HEIGHT - PADDING - ((value - min) / range) * (VIEW_HEIGHT - PADDING * 2)
    return { x, y }
  })

  const linePath = points.map((point, index) => `${index === 0 ? 'M' : 'L'}${point.x},${point.y}`).join(' ')
  const areaPath = `${linePath} L${VIEW_WIDTH},${VIEW_HEIGHT} L0,${VIEW_HEIGHT} Z`

  return (
    <div className={cn('w-full', className)} style={{ height }}>
      <svg
        viewBox={`0 0 ${VIEW_WIDTH} ${VIEW_HEIGHT}`}
        preserveAspectRatio="none"
        className="h-full w-full overflow-visible"
        role="img"
        aria-label="趋势图"
      >
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity="0.32" />
            <stop offset="100%" stopColor="hsl(var(--primary))" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d={areaPath} fill={`url(#${gradientId})`} />
        <path
          d={linePath}
          fill="none"
          stroke="hsl(var(--primary))"
          strokeWidth="1.5"
          vectorEffect="non-scaling-stroke"
          strokeLinejoin="round"
          strokeLinecap="round"
        />
        <circle
          cx={points[points.length - 1].x}
          cy={points[points.length - 1].y}
          r="1.6"
          fill="hsl(var(--primary))"
        />
      </svg>
    </div>
  )
}
