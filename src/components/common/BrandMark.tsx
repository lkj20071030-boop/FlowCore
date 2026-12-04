import * as React from 'react'
import { cn } from '@/lib/utils'

export interface BrandMarkProps extends React.SVGProps<SVGSVGElement> {
  /** 是否渲染圆角方形底座（应用图标样式）；关闭后仅保留内部符号，便于叠加在自有底色上 */
  withTile?: boolean
  /** 无障碍名称 */
  label?: string
}

/**
 * FlowCore 产品标志：成本流与资金流自左汇入「核」，喻示多源单据的核验与风控。
 * 造型刻意收敛为两条流束 + 单一内核，保证 16px 下不糊；颜色一律走设计 token，浅色 / 深色主题均可用。
 */
export function BrandMark({ withTile = true, label = 'FlowCore', className, ...props }: BrandMarkProps) {
  const uid = React.useId()
  const tileId = `${uid}-tile`
  const coreId = `${uid}-core`
  const glossId = `${uid}-gloss`

  return (
    <svg
      viewBox="0 0 48 48"
      role="img"
      aria-label={label}
      className={cn('shrink-0', className)}
      {...props}
    >
      <defs>
        <linearGradient id={tileId} x1="8" y1="4" x2="42" y2="44" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="hsl(var(--primary))" />
          <stop offset="1" stopColor="hsl(var(--accent))" />
        </linearGradient>
        <linearGradient id={coreId} x1="25" y1="20" x2="33" y2="28" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="hsl(var(--primary))" />
          <stop offset="1" stopColor="hsl(var(--accent))" />
        </linearGradient>
        <linearGradient id={glossId} x1="8" y1="5" x2="30" y2="32" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="hsl(var(--primary-foreground))" stopOpacity="0.28" />
          <stop offset="1" stopColor="hsl(var(--primary-foreground))" stopOpacity="0" />
        </linearGradient>
      </defs>

      {withTile ? (
        <>
          <rect x="2" y="2" width="44" height="44" rx="13" fill={`url(#${tileId})`} />
          <rect x="2" y="2" width="44" height="44" rx="13" fill={`url(#${glossId})`} />
        </>
      ) : null}

      <path
        d="M11.5 14 Q18 14 21.5 20"
        fill="none"
        stroke="hsl(var(--primary-foreground))"
        strokeWidth="5"
        strokeLinecap="round"
      />
      <path
        d="M11.5 34 Q18 34 21.5 28"
        fill="none"
        stroke="hsl(var(--primary-foreground))"
        strokeWidth="5"
        strokeLinecap="round"
      />
      <rect
        x="23.6"
        y="18.6"
        width="10.8"
        height="10.8"
        rx="3.1"
        transform="rotate(45 29 24)"
        fill="hsl(var(--primary-foreground))"
      />
      <rect
        x="26.5"
        y="21.5"
        width="5"
        height="5"
        rx="1.6"
        transform="rotate(45 29 24)"
        fill={`url(#${coreId})`}
      />
    </svg>
  )
}
