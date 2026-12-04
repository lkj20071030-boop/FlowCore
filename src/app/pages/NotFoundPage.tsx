import { FileQuestion } from 'lucide-react'
import { Link } from 'react-router-dom'
import { ROUTES } from '@/app/router/routes'
import { EmptyState } from '@/components/common/EmptyState'
import { PageContainer } from '@/components/common/PageContainer'
import { Button } from '@/components/ui/button'

export function NotFoundPage() {
  return (
    <PageContainer className="flex min-h-[60vh] items-center justify-center">
      <EmptyState
        icon={FileQuestion}
        title="页面不存在"
        description="您访问的页面已被移除或地址有误。"
        action={
          <Button asChild variant="outline" size="sm">
            <Link to={ROUTES.dashboard}>返回经营总览</Link>
          </Button>
        }
      />
    </PageContainer>
  )
}
