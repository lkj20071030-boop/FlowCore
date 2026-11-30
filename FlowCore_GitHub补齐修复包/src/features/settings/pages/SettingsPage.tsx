import * as React from 'react'
import { toast } from 'sonner'
import { DemoModeNotice } from '@/components/common/DemoModeNotice'
import { PageContainer } from '@/components/common/PageContainer'
import { PageHeader } from '@/components/common/PageHeader'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { useCompanyStore } from '@/store/companyStore'
import { ThemeToggle } from '@/layouts/AppShell/ThemeToggle'

export function SettingsPage() {
  const company = useCompanyStore((state) => state.company)
  const setCompany = useCompanyStore((state) => state.setCompany)
  const [name, setName] = React.useState(company.name)
  const [creditCode, setCreditCode] = React.useState(company.creditCode)

  const handleSave = () => {
    setCompany({ ...company, name: name.trim() || company.name, creditCode: creditCode.trim() })
    toast.success('企业信息已保存（本地演示）')
  }

  return (
    <PageContainer>
      <PageHeader title="设置" description="主题偏好与企业信息（演示使用）" />

      <DemoModeNotice variant="full" />

      <Card>
        <CardHeader>
          <CardTitle>外观主题</CardTitle>
        </CardHeader>
        <CardContent className="flex items-center justify-between gap-4">
          <p className="text-sm text-muted-foreground">
            支持浅色、深色与跟随系统三种模式，设置会保存在本地。
          </p>
          <ThemeToggle />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>企业信息</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 sm:max-w-md">
          <div className="space-y-1.5">
            <label htmlFor="company-name" className="text-xs font-medium text-muted-foreground">
              企业名称
            </label>
            <Input id="company-name" value={name} onChange={(event) => setName(event.target.value)} />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="company-code" className="text-xs font-medium text-muted-foreground">
              统一社会信用代码
            </label>
            <Input
              id="company-code"
              value={creditCode}
              onChange={(event) => setCreditCode(event.target.value)}
            />
          </div>
          <div>
            <Button onClick={handleSave}>保存</Button>
          </div>
        </CardContent>
      </Card>
    </PageContainer>
  )
}
