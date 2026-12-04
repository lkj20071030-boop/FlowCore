import { cn } from '@/lib/utils'

export type ButtonVariant =
  | 'default'
  | 'secondary'
  | 'outline'
  | 'ghost'
  | 'destructive'
  | 'link'
export type ButtonSize = 'default' | 'sm' | 'lg' | 'icon'

const BASE =
  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-4 [&_svg]:shrink-0'

const VARIANTS: Record<ButtonVariant, string> = {
  default: 'bg-primary-solid text-primary-solid-foreground shadow-sm hover:bg-primary-solid/90',
  secondary: 'bg-secondary text-secondary-foreground hover:bg-secondary/80',
  outline: 'border border-input bg-background/50 hover:bg-accent/10 hover:text-foreground',
  ghost: 'hover:bg-accent/10 hover:text-foreground',
  destructive: 'bg-destructive text-destructive-foreground hover:bg-destructive/90',
  link: 'text-primary underline-offset-4 hover:underline',
}

const SIZES: Record<ButtonSize, string> = {
  default: 'h-9 px-4 py-2',
  sm: 'h-8 rounded-md px-3 text-xs',
  lg: 'h-10 rounded-md px-6',
  icon: 'h-9 w-9',
}

/** 生成按钮样式，供 RouterLink 等非 button 元素复用 */
export function buttonVariants(options: {
  variant?: ButtonVariant
  size?: ButtonSize
  class?: string
} = {}): string {
  const { variant = 'default', size = 'default', class: extra } = options
  return cn(BASE, VARIANTS[variant], SIZES[size], extra)
}
