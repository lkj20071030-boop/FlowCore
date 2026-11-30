import { UploadCloud } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { ROUTES } from '@/app/router/routes'
import { DataTable, type DataTableColumn } from '@/components/common/DataTable'
import { EmptyState } from '@/components/common/EmptyState'
import { ErrorState } from '@/components/common/ErrorState'
import { PageContainer } from '@/components/common/PageContainer'
import { PageHeader } from '@/components/common/PageHeader'
import { TaskStatusBadge } from '@/components/common/StatusBadge'
import { Button } from '@/components/ui/button'
import { GlassPanel } from '@/components/common/GlassPanel'
import type { VerificationTask } from '@/api/contracts'
import { useTasks } from '@/features/verification/api/useVerification'
import { formatDate, formatNumber } from '@/lib/format'

function ProgressBar({ value }: { value: number }) {
  return (
    <div className="flex items-center gap-2">
      <div className="h-1.5 w-20 overflow-hidden rounded-full bg-muted">
        <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${value}%` }} />
      </div>
      <span className="tabular text-xs text-muted-foreground">{value}%</span>
    </div>
  )
}

export function TaskListPage() {
  const navigate = useNavigate()
  const tasks = useTasks(1, 50, 2000)

  const columns: DataTableColumn<VerificationTask>[] = [
    {
      key: 'name',
      header: '任务名称',
      minWidth: '220px',
      render: (row) => (
        <div className="space-y-0.5">
          <p className="font-medium">{row.name}</p>
          <p className="text-xs text-muted-foreground">编号 {row.id}</p>
        </div>
      ),
    },
    {
      key: 'status',
      header: '状态',
      minWidth: '96px',
      className: 'whitespace-nowrap',
      render: (row) => <TaskStatusBadge status={row.status} />,
    },
    {
      key: 'progress',
      header: '进度',
      minWidth: '140px',
      render: (row) => <ProgressBar value={row.progress} />,
    },
    {
      key: 'files',
      header: '文件',
      minWidth: '180px',
      className: 'hidden lg:table-cell',
      render: (row) => (
        <span className="text-xs text-muted-foreground">
          {row.contractFileName}
          {row.billFileNames.length > 0 ? ` + ${row.billFileNames.length} 份账单` : ''}
        </span>
      ),
    },
    {
      key: 'exceptionCount',
      header: '异常数',
      minWidth: '90px',
      align: 'right',
      className: 'hidden sm:table-cell',
      render: (row) => (
        <span className="tabular">{row.summary ? formatNumber(row.summary.exceptionCount) : '—'}</span>
      ),
    },
    {
      key: 'createdAt',
      header: '创建时间',
      minWidth: '150px',
      className: 'hidden whitespace-nowrap md:table-cell',
      render: (row) => <span className="text-muted-foreground">{formatDate(row.createdAt, true)}</span>,
    },
    {
      key: 'action',
      header: '操作',
      minWidth: '170px',
      align: 'right',
      render: (row) => (
        <div className="flex justify-end gap-1">
          <Button
            variant="ghost"
            size="sm"
            onClick={(event) => {
              event.stopPropagation()
              navigate(ROUTES.verification.taskDetail(row.id))
            }}
          >
            查看详情
          </Button>
          {row.status === 'completed' ? (
            <Button
              variant="ghost"
              size="sm"
              onClick={(event) => {
                event.stopPropagation()
                navigate(ROUTES.reports.detail(row.id))
              }}
            >
              核验报告
            </Button>
          ) : null}
        </div>
      ),
    },
  ]

  return (
    <PageContainer>
      <PageHeader
        title="核验任务"
        description="查看核验进度、异常清单与核验报告"
        actions={
          <Button onClick={() => navigate(ROUTES.verification.upload)}>
            <UploadCloud className="h-4 w-4" />
            发起新核验
          </Button>
        }
      />

      <GlassPanel className="p-5">
        {tasks.isError ? (
          <ErrorState onRetry={() => tasks.refetch()} />
        ) : (
          <DataTable
            columns={columns}
            rows={tasks.data?.list ?? []}
            rowKey={(row) => row.id}
            loading={tasks.isPending}
            stickyHeader
            onRowClick={(row) => navigate(ROUTES.verification.taskDetail(row.id))}
            empty={
              <EmptyState
                title="暂无核验任务"
                description="上传合同费率与物流账单后，系统会自动解析并生成核验任务。"
                action={
                  <Button size="sm" onClick={() => navigate(ROUTES.verification.upload)}>
                    <UploadCloud className="h-4 w-4" />
                    发起新核验
                  </Button>
                }
              />
            }
          />
        )}
      </GlassPanel>
    </PageContainer>
  )
}
