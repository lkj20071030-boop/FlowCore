import { X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { AppSidebar } from './AppSidebar'

export interface MobileNavProps {
  open: boolean
  onClose: () => void
}

/** 移动端导航抽屉（<1024px 生效） */
export function MobileNav({ open, onClose }: MobileNavProps) {
  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 lg:hidden">
      <div
        className="absolute inset-0 bg-slate-950/45 backdrop-blur-sm"
        aria-hidden
        onClick={onClose}
      />
      <div className="glass glass-panel absolute inset-y-0 left-0 w-72 border-y-0 border-l-0">
        <div className="flex items-center justify-between px-4 pt-3">
          <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
            导航
          </span>
          <Button variant="ghost" size="icon" aria-label="关闭导航" onClick={onClose}>
            <X className="h-4 w-4" />
          </Button>
        </div>
        <div className="h-[calc(100%-3rem)]">
          <AppSidebar onNavigate={onClose} />
        </div>
      </div>
    </div>
  )
}
