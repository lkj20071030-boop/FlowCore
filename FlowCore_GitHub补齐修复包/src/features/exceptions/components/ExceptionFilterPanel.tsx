import { RotateCcw, Search } from 'lucide-react'
import * as React from 'react'
import type { Currency, VerificationTask } from '@/api/contracts'
import { GlassPanel } from '@/components/common/GlassPanel'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import type { ExceptionFilters, ExceptionSort } from '@/features/exceptions/lib/exceptionFilters'
import { hasActiveExceptionFilters } from '@/features/exceptions/lib/exceptionFilters'
import {
  EXCEPTION_SEVERITY_LABEL,
  EXCEPTION_STATUS_LABEL,
  EXCEPTION_TYPE_LABEL,
} from '@/lib/constants'
import { cn } from '@/lib/utils'

const SELECT_CLASS =
  'h-9 max-w-[60vw] rounded-md border border-input bg-background/60 px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring'

const CURRENCY_OPTIONS: { value: Currency; label: string }[] = [
  { value: 'CNY', label: '人民币 CNY' },
  { value: 'USD', label: '美元 USD' },
  { value: 'EUR', label: '欧元 EUR' },
]

interface FilterSelectProps {
  label: string
  value: string
  onChange: (value: string) => void
  disabled?: boolean
  title?: string
  children: React.ReactNode
}

function FilterSelect({ label, value, onChange, disabled, title, children }: FilterSelectProps) {
  return (
    <label
      className="flex items-center gap-2 text-xs text-muted-foreground"
      title={title}
    >
      <span className="whitespace-nowrap">{label}</span>
      <select
        className={cn(SELECT_CLASS, disabled && 'cursor-not-allowed opacity-50')}
        value={value}
        disabled={disabled}
        onChange={(event) => onChange(event.target.value)}
      >
        {children}
      </select>
    </label>
  )
}

export interface ExceptionFilterPanelProps {
  filters: ExceptionFilters
  /** 当前筛选结果条数 */
  total: number
  tasks: VerificationTask[]
  onChange: (patch: Partial<ExceptionFilters>) => void
  onReset: () => void
}

/** 异常中心筛选区：所有条件通过 URL 查询参数持久化 */
export function ExceptionFilterPanel({
  filters,
  total,
  tasks,
  onChange,
  onReset,
}: ExceptionFilterPanelProps) {
  const [keyword, setKeyword] = React.useState(filters.keyword)
  // 记录最近一次由输入框写入 URL 的关键词，避免 URL 回写时覆盖用户继续输入的内容
  const pushedKeywordRef = React.useRef(filters.keyword)

  // 外部（清空筛选 / 浏览器前进后退）变化时同步输入框
  React.useEffect(() => {
    if (filters.keyword === pushedKeywordRef.current) return
    pushedKeywordRef.current = filters.keyword
    setKeyword(filters.keyword)
  }, [filters.keyword])

  // 输入防抖 300ms 后写入 URL
  React.useEffect(() => {
    if (keyword === filters.keyword) return
    const timer = window.setTimeout(() => {
      pushedKeywordRef.current = keyword
      onChange({ keyword })
    }, 300)
    return () => window.clearTimeout(timer)
  }, [keyword, filters.keyword, onChange])

  const handleReset = () => {
    setKeyword('')
    pushedKeywordRef.current = ''
    onReset()
  }

  const currencyAll = filters.currency === 'all'
  const sortHint = '跨币种金额不可直接比较，请先选择币种'

  return (
    <GlassPanel className="space-y-3 p-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <Button
          variant={filters.status === 'open' ? 'default' : 'outline'}
          size="sm"
          aria-pressed={filters.status === 'open'}
          className="whitespace-nowrap"
          onClick={() => onChange({ status: filters.status === 'open' ? 'all' : 'open' })}
        >
          待我确认
        </Button>

        <div className="relative w-full sm:max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={keyword}
            onChange={(event) => setKeyword(event.target.value)}
            placeholder="搜索异常项 / 描述"
            aria-label="搜索异常项或描述"
            className="pl-9"
          />
        </div>

        <div className="flex items-center gap-2 sm:ml-auto">
          <Button
            variant="ghost"
            size="sm"
            disabled={!hasActiveExceptionFilters(filters)}
            onClick={handleReset}
          >
            <RotateCcw className="h-3.5 w-3.5" />
            重置筛选
          </Button>
          <span className="text-xs text-muted-foreground">
            共 <span className="tabular font-medium text-foreground">{total}</span> 条异常
          </span>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <FilterSelect
          label="任务"
          value={filters.taskId ?? ''}
          onChange={(value) => onChange({ taskId: value || undefined })}
        >
          <option value="">全部任务</option>
          {tasks.map((task) => (
            <option key={task.id} value={task.id} title={task.id}>
              {task.name}
            </option>
          ))}
        </FilterSelect>

        <FilterSelect
          label="处理状态"
          value={filters.status}
          onChange={(value) => onChange({ status: value as ExceptionFilters['status'] })}
        >
          <option value="all">全部</option>
          {(Object.keys(EXCEPTION_STATUS_LABEL) as (keyof typeof EXCEPTION_STATUS_LABEL)[]).map(
            (value) => (
              <option key={value} value={value}>
                {EXCEPTION_STATUS_LABEL[value]}
              </option>
            ),
          )}
        </FilterSelect>

        <FilterSelect
          label="异常类型"
          value={filters.type}
          onChange={(value) => onChange({ type: value as ExceptionFilters['type'] })}
        >
          <option value="all">全部</option>
          {(Object.keys(EXCEPTION_TYPE_LABEL) as (keyof typeof EXCEPTION_TYPE_LABEL)[]).map(
            (value) => (
              <option key={value} value={value}>
                {EXCEPTION_TYPE_LABEL[value]}
              </option>
            ),
          )}
        </FilterSelect>

        <FilterSelect
          label="风险等级"
          value={filters.severity}
          onChange={(value) => onChange({ severity: value as ExceptionFilters['severity'] })}
        >
          <option value="all">全部</option>
          {(Object.keys(EXCEPTION_SEVERITY_LABEL) as (keyof typeof EXCEPTION_SEVERITY_LABEL)[]).map(
            (value) => (
              <option key={value} value={value}>
                {EXCEPTION_SEVERITY_LABEL[value]}风险
              </option>
            ),
          )}
        </FilterSelect>

        <FilterSelect
          label="币种"
          value={filters.currency}
          onChange={(value) => onChange({ currency: value as ExceptionFilters['currency'] })}
        >
          <option value="all">全部</option>
          {CURRENCY_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </FilterSelect>

        <FilterSelect
          label="差额排序"
          value={filters.sort ?? ''}
          disabled={currencyAll}
          title={currencyAll ? sortHint : undefined}
          onChange={(value) =>
            onChange({ sort: value ? (value as ExceptionSort) : undefined })
          }
        >
          <option value="">默认排序</option>
          <option value="diff_desc">差额从高到低</option>
          <option value="diff_asc">差额从低到高</option>
        </FilterSelect>
      </div>

      {currencyAll ? (
        <p className="text-xs text-muted-foreground">
          跨币种金额不可直接比较，请先选择币种后再按差额排序。
        </p>
      ) : null}
    </GlassPanel>
  )
}
