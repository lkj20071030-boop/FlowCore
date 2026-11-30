import * as React from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { ROUTES } from '@/app/router/routes'
import type { ExceptionItem } from '@/api/contracts'
import { AmountText } from '@/components/common/AmountText'
import { DataTable, type DataTableColumn } from '@/components/common/DataTable'
import { EmptyState } from '@/components/common/EmptyState'
import { ErrorState } from '@/components/common/ErrorState'
import { GlassPanel } from '@/components/common/GlassPanel'
import { PageContainer } from '@/components/common/PageContainer'
import { PageHeader } from '@/components/common/PageHeader'
import {
  ExceptionSeverityBadge,
  ExceptionStatusBadge,
  ExceptionTypeBadge,
} from '@/components/common/StatusBadge'
import { useExceptions } from '@/features/exceptions/api/useExceptions'
import { BatchReviewDialog } from '@/features/exceptions/components/BatchReviewDialog'
import { BatchReviewToolbar } from '@/features/exceptions/components/BatchReviewToolbar'
import { ExceptionCardList } from '@/features/exceptions/components/ExceptionCardList'
import { ExceptionFilterPanel } from '@/features/exceptions/components/ExceptionFilterPanel'
import { SelectionCheckbox } from '@/features/exceptions/components/SelectionCheckbox'
import {
  buildExceptionSearchParams,
  parseExceptionFilters,
  toExceptionQuery,
  type ExceptionFilters,
} from '@/features/exceptions/lib/exceptionFilters'
import { useTasks } from '@/features/verification/api/useVerification'

export function ExceptionListPage() {
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const filters = React.useMemo(() => parseExceptionFilters(searchParams), [searchParams])

  // 筛选条件写入 URL（replace 避免污染浏览历史）
  const applyFilters = React.useCallback(
    (patch: Partial<ExceptionFilters>) => {
      setSearchParams(
        (prev) => {
          const merged: ExceptionFilters = { ...parseExceptionFilters(prev), ...patch }
          // 币种切回「全部」时排序失效，避免跨币种比较差额
          if (merged.currency === 'all') merged.sort = undefined
          return buildExceptionSearchParams(merged)
        },
        { replace: true },
      )
    },
    [setSearchParams],
  )

  const resetFilters = React.useCallback(() => {
    setSearchParams(new URLSearchParams(), { replace: true })
  }, [setSearchParams])

  const query = React.useMemo(() => toExceptionQuery(filters), [filters])
  const exceptions = useExceptions(query)
  // 任务下拉数据：仅在本页调用一次
  const tasks = useTasks(1, 50)

  const rows = exceptions.data?.list

  // URL 中的 taskId 若不在任务列表内，回退为全部任务
  React.useEffect(() => {
    if (!filters.taskId || !tasks.data) return
    if (tasks.data.list.some((task) => task.id === filters.taskId)) return
    applyFilters({ taskId: undefined })
  }, [filters.taskId, tasks.data, applyFilters])

  const [selectedIds, setSelectedIds] = React.useState<Set<string>>(() => new Set())
  const [batchStatus, setBatchStatus] = React.useState<'confirmed' | 'dismissed' | null>(null)

  // 列表刷新或筛选变化后，清理已不存在 / 已非待确认的选中项
  React.useEffect(() => {
    if (!rows) return
    const validIds = new Set(
      rows.filter((row) => row.status === 'open').map((row) => row.id),
    )
    setSelectedIds((prev) => {
      let changed = false
      const next = new Set<string>()
      prev.forEach((id) => {
        if (validIds.has(id)) next.add(id)
        else changed = true
      })
      return changed ? next : prev
    })
  }, [rows])

  const selectableRows = React.useMemo(
    () => (rows ?? []).filter((row) => row.status === 'open'),
    [rows],
  )
  const selectedCount = selectedIds.size
  const allSelected =
    selectableRows.length > 0 && selectableRows.every((row) => selectedIds.has(row.id))
  const someSelected = selectableRows.some((row) => selectedIds.has(row.id))

  const toggleRow = (id: string, checked: boolean) => {
    setSelectedIds((prev) => {
      const next = new Set(prev)
      if (checked) next.add(id)
      else next.delete(id)
      return next
    })
  }

  const toggleAll = (checked: boolean) => {
    setSelectedIds((prev) => {
      const next = new Set(prev)
      selectableRows.forEach((row) => {
        if (checked) next.add(row.id)
        else next.delete(row.id)
      })
      return next
    })
  }

  const openDetail = (row: ExceptionItem) => navigate(ROUTES.exceptions.detail(row.id))

  const columns: DataTableColumn<ExceptionItem>[] = [
    {
      key: 'select',
      className: 'w-10',
      minWidth: '40px',
      header: (
        <SelectionCheckbox
          checked={allSelected}
          indeterminate={someSelected && !allSelected}
          disabled={selectableRows.length === 0}
          ariaLabel="全选待确认异常"
          onChange={toggleAll}
        />
      ),
      render: (row) => (
        <div
          className="flex items-center justify-center"
          onClick={(event) => event.stopPropagation()}
        >
          <SelectionCheckbox
            checked={selectedIds.has(row.id)}
            disabled={row.status !== 'open'}
            ariaLabel={`选择异常 ${row.title}`}
            onChange={(checked) => toggleRow(row.id, checked)}
          />
        </div>
      ),
    },
    {
      key: 'title',
      header: '异常项',
      className: 'w-[220px]',
      minWidth: '220px',
      render: (row) => (
        <div className="space-y-0.5">
          <p className="max-w-[320px] truncate font-medium" title={row.title}>
            {row.title}
          </p>
          <p
            className="line-clamp-1 max-w-[320px] text-xs text-muted-foreground"
            title={row.description}
          >
            {row.description}
          </p>
        </div>
      ),
    },
    {
      key: 'type',
      header: '类型',
      className: 'w-24 whitespace-nowrap',
      minWidth: '96px',
      render: (row) => <ExceptionTypeBadge type={row.type} />,
    },
    {
      key: 'severity',
      header: '风险等级',
      className: 'w-24 whitespace-nowrap',
      minWidth: '96px',
      render: (row) => <ExceptionSeverityBadge severity={row.severity} />,
    },
    {
      key: 'diffAmount',
      header: '差额',
      className: 'w-[140px] whitespace-nowrap',
      minWidth: '140px',
      align: 'right',
      render: (row) => (
        <AmountText value={row.diffAmount} currency={row.currency} variant="diff" />
      ),
    },
    {
      key: 'status',
      header: '状态',
      className: 'w-[88px] whitespace-nowrap',
      minWidth: '88px',
      render: (row) => <ExceptionStatusBadge status={row.status} />,
    },
  ]

  return (
    <PageContainer>
      <PageHeader title="异常中心" description="跨任务汇总异常费用，支持筛选与人工确认" />

      <ExceptionFilterPanel
        filters={filters}
        total={exceptions.data?.total ?? 0}
        tasks={tasks.data?.list ?? []}
        onChange={applyFilters}
        onReset={resetFilters}
      />

      <BatchReviewToolbar selectedCount={selectedCount} onOpenReview={setBatchStatus} />

      <GlassPanel className="p-4 md:p-5">
        {exceptions.isError ? (
          <ErrorState onRetry={() => exceptions.refetch()} />
        ) : (
          <>
            {/* 桌面端表格 */}
            <div className="hidden md:block">
              <DataTable
                columns={columns}
                rows={rows ?? []}
                rowKey={(row) => row.id}
                loading={exceptions.isPending}
                stickyHeader
                onRowClick={openDetail}
                empty={
                  <EmptyState
                    title="暂无异常记录"
                    description="当前筛选条件下没有异常费用。"
                  />
                }
              />
            </div>

            {/* 移动端卡片列表 */}
            <div className="md:hidden">
              <ExceptionCardList
                rows={rows ?? []}
                loading={exceptions.isPending}
                selectedIds={selectedIds}
                onToggleRow={toggleRow}
                onOpenDetail={openDetail}
              />
            </div>
          </>
        )}
      </GlassPanel>

      <BatchReviewDialog
        ids={Array.from(selectedIds)}
        status={batchStatus ?? 'confirmed'}
        open={batchStatus !== null}
        onOpenChange={(open) => {
          if (!open) setBatchStatus(null)
        }}
        onReviewed={() => setSelectedIds(new Set())}
      />
    </PageContainer>
  )
}
