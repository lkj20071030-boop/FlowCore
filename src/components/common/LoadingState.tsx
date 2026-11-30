import { Loader2 } from 'lucide-react'
import { cn } from '@/lib/utils'

export interface LoadingStateProps {
  label?: string
  /** rows：骨架列表；spinner：居中转圈 */
  variant?: 'spinner' | 'rows'
  rows?: number
  className?: string
}

export function LoadingState({
  label = '加载中…',
  variant = 'rows',
  rows = 4,
  className,
}: LoadingStateProps) {
  if (variant === 'spinner') {
    return (
      <div className={cn('flex items-center justify-center gap-2 py-14 text-sm text-muted-foreground', className)}>
        <Loader2 className="h-4 w-4 animate-spin" />
        {label}
      </div>
    )
  }

  return (
    <div className={cn('space-y-3', className)} aria-busy="true" aria-label={label}>
      {Array.from({ length: rows }).map((_, index) => (
        <div key={index} className="h-12 animate-pulse rounded-lg bg-muted/50" />
      ))}
    </div>
  )
}
