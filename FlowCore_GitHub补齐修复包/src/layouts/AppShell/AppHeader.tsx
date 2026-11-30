import { Menu, PanelLeftClose, PanelLeftOpen } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { useCompanyStore } from '@/store/companyStore'
import { useUiStore } from '@/store/uiStore'
import { MOCK_DATA_LABEL } from '@/lib/constants'
import { ThemeToggle } from './ThemeToggle'

export function AppHeader() {
  const collapsed = useUiStore((state) => state.sidebarCollapsed)
  const toggleSidebar = useUiStore((state) => state.toggleSidebar)
  const setMobileNavOpen = useUiStore((state) => state.setMobileNavOpen)
  const company = useCompanyStore((state) => state.company)

  return (
    <header className="glass sticky top-0 z-30 flex h-14 items-center gap-3 border-x-0 border-t-0 border-b px-3 sm:px-4">
      <Button
        variant="ghost"
        size="icon"
        className="lg:hidden"
        aria-label="打开导航"
        onClick={() => setMobileNavOpen(true)}
      >
        <Menu className="h-4 w-4" />
      </Button>

      <Button
        variant="ghost"
        size="icon"
        className="hidden lg:inline-flex"
        aria-label={collapsed ? '展开侧边栏' : '收起侧边栏'}
        onClick={toggleSidebar}
      >
        {collapsed ? (
          <PanelLeftOpen className="h-4 w-4" />
        ) : (
          <PanelLeftClose className="h-4 w-4" />
        )}
      </Button>

      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium">{company.name}</p>
      </div>

      <Badge tone="muted" className="hidden sm:inline-flex">
        {MOCK_DATA_LABEL}
      </Badge>
      <ThemeToggle />
    </header>
  )
}
