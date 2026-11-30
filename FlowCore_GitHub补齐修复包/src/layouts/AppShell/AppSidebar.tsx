import { NavLink } from 'react-router-dom'
import { BrandMark } from '@/components/common/BrandMark'
import { appConfig } from '@/config/app'
import { navSections } from '@/config/nav'
import { cn } from '@/lib/utils'

export interface AppSidebarProps {
  collapsed?: boolean
  /** 移动端抽屉中点击导航后回调，用于关闭抽屉 */
  onNavigate?: () => void
  className?: string
}

export function AppSidebar({ collapsed = false, onNavigate, className }: AppSidebarProps) {
  return (
    <nav
      aria-label="主导航"
      className={cn('flex h-full flex-col gap-6 overflow-y-auto p-4', className)}
    >
      <div className={cn('flex items-center gap-2 px-1', collapsed && 'justify-center')}>
        <BrandMark className="h-8 w-8" />
        {!collapsed ? (
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold leading-none">{appConfig.name}</p>
            <p className="truncate text-xs text-muted-foreground">{appConfig.fullName}</p>
          </div>
        ) : null}
      </div>

      <div className="flex flex-1 flex-col gap-5">
        {navSections.map((section) => (
          <div key={section.title} className="space-y-1">
            {!collapsed ? (
              <p className="px-2 text-xs font-medium uppercase tracking-wider text-muted-foreground">
                {section.title}
              </p>
            ) : null}
            {section.items.map((item) => {
              const Icon = item.icon
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end
                  onClick={onNavigate}
                  title={collapsed ? item.label : undefined}
                  className={({ isActive }) =>
                    cn(
                      'flex items-center gap-2.5 rounded-md px-2.5 py-2 text-sm transition-colors',
                      collapsed && 'justify-center',
                      isActive
                        ? 'bg-primary/12 font-medium text-primary'
                        : 'text-muted-foreground hover:bg-accent/10 hover:text-foreground',
                    )
                  }
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  {!collapsed ? <span className="truncate">{item.label}</span> : null}
                </NavLink>
              )
            })}
          </div>
        ))}
      </div>
    </nav>
  )
}
