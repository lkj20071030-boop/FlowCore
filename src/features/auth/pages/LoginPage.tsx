import { ArrowRight, KeyRound, UserRound } from 'lucide-react'
import * as React from 'react'
import { useNavigate } from 'react-router-dom'
import { ROUTES } from '@/app/router/routes'
import { DemoModeNotice } from '@/components/common/DemoModeNotice'
import { GlassPanel } from '@/components/common/GlassPanel'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

/**
 * 登录页原型：本阶段不开发真实鉴权
 * 仅提供演示入口，任何输入都可直接进入演示环境
 */
export function LoginPage() {
  const navigate = useNavigate()
  const [account, setAccount] = React.useState('')
  const [password, setPassword] = React.useState('')

  const enterDemo = () => {
    navigate(ROUTES.dashboard, { replace: true })
  }

  return (
    <GlassPanel level="panel" className="w-full max-w-sm p-6">
      <div className="space-y-1 pb-5">
        <h1 className="text-lg font-semibold">登录到工作台</h1>
        <p className="text-xs text-muted-foreground">
          当前为演示原型，未启用真实登录鉴权
        </p>
      </div>

      <form
        className="space-y-4"
        onSubmit={(event) => {
          event.preventDefault()
          enterDemo()
        }}
      >
        <div className="space-y-1.5">
          <label htmlFor="login-account" className="text-xs font-medium text-muted-foreground">
            企业账号
          </label>
          <div className="relative">
            <UserRound className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              id="login-account"
              value={account}
              onChange={(event) => setAccount(event.target.value)}
              placeholder="demo@flowcore.example"
              className="pl-9"
              autoComplete="off"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="login-password" className="text-xs font-medium text-muted-foreground">
            密码
          </label>
          <div className="relative">
            <KeyRound className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              id="login-password"
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="任意输入即可进入演示"
              className="pl-9"
            />
          </div>
        </div>

        <Button type="submit" className="w-full">
          以演示身份进入
          <ArrowRight className="h-4 w-4" />
        </Button>
      </form>

      <DemoModeNotice variant="full" className="mt-5" />
    </GlassPanel>
  )
}
