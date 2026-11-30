import * as React from 'react'
import { toast } from 'sonner'
import type { ExceptionItem } from '@/api/contracts'
import { resolveErrorMessage } from '@/api/errors'
import { AmountText } from '@/components/common/AmountText'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { useReviewException } from '@/features/exceptions/api/useExceptions'
import { EXCEPTION_TYPE_LABEL } from '@/lib/constants'

export interface ExceptionReviewDialogProps {
  exception: ExceptionItem
  open: boolean
  onOpenChange: (open: boolean) => void
}

/** 人工确认对话框：确认异常（计入可追回金额）或驳回 */
export function ExceptionReviewDialog({ exception, open, onOpenChange }: ExceptionReviewDialogProps) {
  const [comment, setComment] = React.useState('')
  const review = useReviewException()

  const submit = (status: 'confirmed' | 'dismissed') => {
    review.mutate(
      { exceptionId: exception.id, review: { status, comment: comment || undefined } },
      {
        onSuccess: () => {
          toast.success(status === 'confirmed' ? '已确认异常' : '已驳回异常')
          setComment('')
          onOpenChange(false)
        },
        onError: (error) => {
          toast.error('操作失败', { description: resolveErrorMessage(error) })
        },
      },
    )
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>人工确认 · {exception.title}</DialogTitle>
          <DialogDescription>
            异常类型：{EXCEPTION_TYPE_LABEL[exception.type]} · 差额{' '}
            <AmountText value={exception.diffAmount} currency={exception.currency} variant="diff" />
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-2">
          <label htmlFor="review-comment" className="text-xs font-medium text-muted-foreground">
            审核意见（可选）
          </label>
          <textarea
            id="review-comment"
            value={comment}
            onChange={(event) => setComment(event.target.value)}
            placeholder="填写与货代沟通结果、退回金额等说明"
            className="min-h-[88px] w-full rounded-md border border-input bg-background/60 px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
          <p className="text-xs text-muted-foreground">
            确认仅表示认可该笔多收，金额计入「已确认可追回金额」，不代表资金已追回；驳回则不计入。
          </p>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={review.isPending}>
            取消
          </Button>
          <Button
            variant="secondary"
            onClick={() => submit('dismissed')}
            disabled={review.isPending}
          >
            驳回
          </Button>
          <Button onClick={() => submit('confirmed')} disabled={review.isPending}>
            {review.isPending ? '提交中…' : '确认异常'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
