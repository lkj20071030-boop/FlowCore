import { ChevronRight } from 'lucide-react'
import type { ExceptionItem } from '@/api/contracts'
import { AmountText } from '@/components/common/AmountText'
import { EmptyState } from '@/components/common/EmptyState'
import { LoadingState } from '@/components/common/LoadingState'
import {
  ExceptionSeverityBadge,
  ExceptionStatusBadge,
  ExceptionTypeBadge,
} from '@/components/common/StatusBadge'
import { SelectionCheckbox } from '@/features/exceptions/components/SelectionCheckbox'

export interface ExceptionCardListProps {
  rows: ExceptionItem[]
  loading?: boolean
  selectedIds: Set<string>
  onToggleRow: (id: string, checked: boolean) => void
  onOpenDetail: (row: ExceptionItem) => void
}

/** 移动端异常卡片列表：替代桌面表格，保留待确认项的批量选择能力 */
export function ExceptionCardList({
  rows,
  loading = false,
  selectedIds,
  onToggleRow,
  onOpenDetail,
}: ExceptionCardListProps) {
  if (loading) return <LoadingState rows={3} />

  if (rows.length === 0) {
    return (
      <EmptyState title="暂无异常记录" description="当前筛选条件下没有异常费用。" />
    )
  }

  return (
    <ul className="space-y-3">
      {rows.map((row) => {
        const selectable = row.status === 'open'

        return (
          <li key={row.id}>
            <div
              role="button"
              tabIndex={0}
              onClick={() => onOpenDetail(row)}
              onKeyDown={(event) => {
                if (event.target !== event.currentTarget) return
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault()
                  onOpenDetail(row)
                }
              }}
              className="cursor-pointer rounded-lg border border-border/60 bg-background/40 p-3 transition-colors hover:bg-accent/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <div className="flex items-start gap-2">
                {selectable ? (
                  <div className="pt-0.5" onClick={(event) => event.stopPropagation()}>
                    <SelectionCheckbox
                      checked={selectedIds.has(row.id)}
                      ariaLabel={`选择异常 ${row.title}`}
                      onChange={(checked) => onToggleRow(row.id, checked)}
                    />
                  </div>
                ) : null}

                <div className="min-w-0 flex-1 space-y-1.5">
                  <div className="flex items-start justify-between gap-3">
                    <p className="min-w-0 flex-1 truncate text-sm font-medium" title={row.title}>
                      {row.title}
                    </p>
                    <AmountText
                      value={row.diffAmount}
                      currency={row.currency}
                      variant="diff"
                      className="shrink-0 whitespace-nowrap text-right"
                    />
                  </div>

                  <p className="line-clamp-2 text-xs text-muted-foreground">{row.description}</p>

                  <div className="flex flex-wrap items-center gap-2">
                    <ExceptionStatusBadge status={row.status} />
                    <ExceptionSeverityBadge severity={row.severity} />
                    <ExceptionTypeBadge type={row.type} />
                    <span className="ml-auto inline-flex items-center gap-0.5 whitespace-nowrap text-xs text-primary">
                      查看详情
                      <ChevronRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </li>
        )
      })}
    </ul>
  )
}
