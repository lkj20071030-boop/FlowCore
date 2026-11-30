import { cva, type VariantProps } from 'class-variance-authority'
import * as React from 'react'
import { cn } from '@/lib/utils'

const badgeVariants = cva(
  'inline-flex items-center whitespace-nowrap rounded-full border px-2.5 py-0.5 text-xs font-medium transition-colors',
  {
    variants: {
      tone: {
        default: 'border-transparent bg-primary/12 text-primary',
        primary: 'border-transparent bg-primary/12 text-primary',
        success: 'border-transparent bg-success/15 text-success-text',
        warning: 'border-transparent bg-warning/18 text-warning-text',
        destructive: 'border-transparent bg-destructive/12 text-destructive-text',
        muted: 'border-border bg-muted/60 text-muted-foreground',
      },
    },
    defaultVariants: {
      tone: 'default',
    },
  },
)

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, tone, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ tone }), className)} {...props} />
}

export { Badge, badgeVariants }
