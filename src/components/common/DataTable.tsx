import * as React from 'react'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { cn } from '@/lib/utils'
import { EmptyState } from './EmptyState'
import { LoadingState } from './LoadingState'

export interface DataTableColumn<T> {
  key: string
  header: React.ReactNode
  className?: string
  align?: 'left' | 'center' | 'right'
  minWidth?: string
  render: (row: T) => React.ReactNode
}

export interface DataTableProps<T> {
  columns: DataTableColumn<T>[]
  rows: T[]
  rowKey: (row: T) => string
  loading?: boolean
  empty?: React.ReactNode
  onRowClick?: (row: T) => void
  className?: string
  stickyHeader?: boolean
}

const ALIGN_CLASS: Record<'left' | 'center' | 'right', string> = {
  left: 'text-left',
  center: 'text-center',
  right: 'text-right',
}

export function DataTable<T>({
  columns,
  rows,
  rowKey,
  loading = false,
  empty,
  onRowClick,
  className,
  stickyHeader = false,
}: DataTableProps<T>) {
  if (loading) return <LoadingState rows={5} />

  if (rows.length === 0) {
    return <>{empty ?? <EmptyState title="暂无数据" description="当前筛选条件下没有记录。" />}</>
  }

  const cellProps = (column: DataTableColumn<T>) => ({
    className: cn(column.align ? ALIGN_CLASS[column.align] : undefined, column.className),
    style: column.minWidth ? { minWidth: column.minWidth } : undefined,
  })

  return (
    <div
      className={cn(
        'rounded-lg border border-border/60',
        stickyHeader
          ? 'max-h-[70vh] overflow-auto [&>div]:overflow-visible'
          : 'overflow-x-auto',
        className,
      )}
    >
      <Table>
        <TableHeader
          className={cn(
            'bg-muted/30',
            stickyHeader && 'sticky top-0 z-10 bg-muted/60 backdrop-blur',
          )}
        >
          <TableRow className="hover:bg-transparent">
            {columns.map((column) => (
              <TableHead key={column.key} {...cellProps(column)}>
                {column.header}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((row) => (
            <TableRow
              key={rowKey(row)}
              className={onRowClick ? 'cursor-pointer' : undefined}
              onClick={onRowClick ? () => onRowClick(row) : undefined}
            >
              {columns.map((column) => (
                <TableCell key={column.key} {...cellProps(column)}>
                  {column.render(row)}
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}
