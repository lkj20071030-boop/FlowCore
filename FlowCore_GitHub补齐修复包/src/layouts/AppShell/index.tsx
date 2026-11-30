import * as React from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { DemoModeNotice } from '@/components/common/DemoModeNotice'
import { useUiStore } from '@/store/uiStore'
import { cn } from '@/lib/utils'
import { AppHeader } from './AppHeader'
import { AppSidebar } from './AppSidebar'
import { MobileNav } from './MobileNav'

/** 主框架：桌面常驻侧栏 / 平板折叠 / 移动端抽屉 */
export function AppShell() {
  const location = useLocation()
  const collapsed = useUiStore((state) => state.sidebarCollapsed)
  const mobileNavOpen = useUiStore((state) => state.mobileNavOpen)
  const setMobileNavOpen = useUiStore((state) => state.setMobileNavOpen)

  // 路由变化时自动关闭移动端抽屉
  React.useEffect(() => {
    setMobileNavOpen(false)
  }, [location.pathname, setMobileNavOpen])

  return (
    <div className="flex min-h-screen">
      <aside
        className={cn(
          'glass sticky top-0 hidden h-screen shrink-0 border-y-0 border-l-0 transition-all lg:block',
          collapsed ? 'w-[68px]' : 'w-64',
        )}
      >
        <AppSidebar collapsed={collapsed} />
      </aside>

      <MobileNav open={mobileNavOpen} onClose={() => setMobileNavOpen(false)} />

      <div className="flex min-w-0 flex-1 flex-col">
        <AppHeader />
        <main className="flex-1">
          <div className="px-4 pt-4 sm:px-6">
            <DemoModeNotice />
          </div>
          <Outlet />
        </main>
      </div>
    </div>
  )
}
