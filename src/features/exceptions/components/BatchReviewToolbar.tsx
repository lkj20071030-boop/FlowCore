import { GlassPanel } from '@/components/common/GlassPanel'
import { Button } from '@/components/ui/button'

export interface BatchReviewToolbarProps {
  selectedCount: number
  /** 打开批量处理对话框，并指定本次动作 */
  onOpenReview: (status: 'confirmed' | 'dismissed') => void
}

/** 异常中心批量操作工具条 */
export function BatchReviewToolbar({ selectedCount, onOpenReview }: BatchReviewToolbarProps) {
  const disabled = selectedCount === 0

  return (
    <GlassPanel className="flex flex-wrap items-center gap-3 p-4">
      <span className="text-sm">
        已选 <span className="tabular font-semibold text-primary">{selectedCount}</span> 条
      </span>
      <span className="text-xs text-muted-foreground">仅「待确认」异常可批量处理</span>
      <div className="ml-auto flex w-full gap-2 sm:w-auto">
        <Button
          variant="outline"
          size="sm"
          className="flex-1 sm:flex-none"
          disabled={disabled}
          onClick={() => onOpenReview('dismissed')}
        >
          批量驳回
        </Button>
        <Button
          size="sm"
          className="flex-1 sm:flex-none"
          disabled={disabled}
          onClick={() => onOpenReview('confirmed')}
        >
          批量确认
        </Button>
      </div>
    </GlassPanel>
  )
}
