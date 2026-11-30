import { Outlet } from 'react-router-dom'
import { BrandMark } from '@/components/common/BrandMark'
import { appConfig } from '@/config/app'

/** 认证/演示入口布局：居中卡片式 */
export function AuthLayout() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-6 px-4 py-10">
      <div className="flex items-center gap-2">
        <BrandMark className="h-9 w-9" />
        <div>
          <p className="text-sm font-semibold leading-none">{appConfig.name}</p>
          <p className="text-xs text-muted-foreground">{appConfig.fullName}</p>
        </div>
      </div>
      <Outlet />
      <p className="text-xs text-muted-foreground">
        © {new Date().getFullYear()} {appConfig.name} · {appConfig.description}
      </p>
    </div>
  )
}
