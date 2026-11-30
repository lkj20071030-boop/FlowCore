import * as React from 'react'
import { toast } from 'sonner'
import { resolveErrorMessage } from '@/api/errors'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { useBatchReview } from '@/features/exceptions/api/useExceptions'

export interface BatchReviewDialogProps {
  /** 已选中的待确认异常 id */
  ids: string[]
  /** 本次批量动作：确认（计入可追回金额）或驳回 */
  status: 'confirmed' | 'dismissed'
  open: boolean
  onOpenChange: (open: boolean) => void
  /** 提交成功后回调，用于清空列表选择 */
  onReviewed?: () => void
}

/** 批量人工确认对话框：确认异常（计入可追回金额）或驳回 */
export function BatchReviewDialog({
  ids,
  status,
  open,
  onOpenChange,
  onReviewed,
}: BatchReviewDialogProps) {
  const [comment, setComment] = React.useState('')
  const batchReview = useBatchReview()
  const pending = batchReview.isPending

  const handleOpenChange = (next: boolean) => {
    if (pending) return
    if (!next) setComment('')
    onOpenChange(next)
  }

  const submit = () => {
    batchReview.mutate(
      { ids, status, comment: comment.trim() || undefined },
      {
        onSuccess: (result) => {
          toast.success(status === 'confirmed' ? '批量确认完成' : '批量驳回完成', {
            description: `共更新 ${result.updated} 条异常`,
          })
          setComment('')
          onOpenChange(false)
          onReviewed?.()
        },
        onError: (error) => {
          toast.error('批量操作失败', { description: resolveErrorMessage(error) })
        },
      },
    )
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{status === 'confirmed' ? '批量确认异常' : '批量驳回异常'}</DialogTitle>
          <DialogDescription>
            已选择 <span className="tabular font-medium text-foreground">{ids.length}</span>{' '}
            条待确认异常，
            {status === 'confirmed'
              ? '确认后计入「已确认可追回金额」，不代表资金已追回。'
              : '驳回后不计入「已确认可追回金额」。'}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-2">
          <label htmlFor="batch-review-comment" className="text-xs font-medium text-muted-foreground">
            审核意见（可选）
          </label>
          <textarea
            id="batch-review-comment"
            value={comment}
            onChange={(event) => setComment(event.target.value)}
            placeholder="填写与货代沟通结果、退回金额等说明，将应用于本次全部选中异常"
            disabled={pending}
            className="min-h-[88px] w-full rounded-md border border-input bg-background/60 px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
          />
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => handleOpenChange(false)} disabled={pending}>
            取消
          </Button>
          <Button
            variant={status === 'confirmed' ? 'default' : 'destructive'}
            onClick={submit}
            disabled={pending || ids.length === 0}
          >
            {pending
              ? '提交中…'
              : status === 'confirmed'
                ? `确认 ${ids.length} 条异常`
                : `驳回 ${ids.length} 条异常`}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
