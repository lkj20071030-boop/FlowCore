<script setup lang="ts">
import { computed, ref } from 'vue'
import { toast } from 'vue-sonner'
import type { ExceptionItem } from '@/api/contracts'
import { resolveErrorMessage } from '@/api/errors'
import AmountText from '@/components/common/AmountText.vue'
import Button from '@/components/ui/Button.vue'
import Dialog from '@/components/ui/Dialog.vue'
import { useReviewException } from '@/features/exceptions/api/useExceptions'
import { EXCEPTION_TYPE_LABEL } from '@/lib/constants'

const props = defineProps<{
  exception: ExceptionItem
  open: boolean
}>()

const emit = defineEmits<{ 'update:open': [value: boolean] }>()

const comment = ref('')
const review = useReviewException()
const pending = computed(() => review.isPending.value)

function handleOpenChange(next: boolean) {
  emit('update:open', next)
}

function submit(status: 'confirmed' | 'dismissed') {
  review.mutate(
    { exceptionId: props.exception.id, review: { status, comment: comment.value || undefined } },
    {
      onSuccess: () => {
        toast.success(status === 'confirmed' ? '已确认异常' : '已驳回异常')
        comment.value = ''
        emit('update:open', false)
      },
      onError: (error) => {
        toast.error('操作失败', { description: resolveErrorMessage(error) })
      },
    },
  )
}
</script>

<template>
  <Dialog :open="open" @update:open="handleOpenChange">
    <div class="space-y-1.5">
      <h2 class="text-lg font-semibold leading-none tracking-tight">
        人工确认 · {{ exception.title }}
      </h2>
      <p class="text-sm text-muted-foreground">
        异常类型：{{ EXCEPTION_TYPE_LABEL[exception.type] }} · 差额
        <AmountText :value="exception.diffAmount" :currency="exception.currency" variant="diff" />
      </p>
    </div>

    <div class="space-y-2">
      <label for="review-comment" class="text-xs font-medium text-muted-foreground">
        审核意见（可选）
      </label>
      <textarea
        id="review-comment"
        v-model="comment"
        placeholder="填写与货代沟通结果、退回金额等说明"
        class="min-h-[88px] w-full rounded-md border border-input bg-background/60 px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      />
      <p class="text-xs text-muted-foreground">
        确认仅表示认可该笔多收，金额计入「已确认可追回金额」，不代表资金已追回；驳回则不计入。
      </p>
    </div>

    <div class="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
      <Button variant="outline" :disabled="pending" @click="handleOpenChange(false)">
        取消
      </Button>
      <Button variant="secondary" :disabled="pending" @click="submit('dismissed')">
        驳回
      </Button>
      <Button :disabled="pending" @click="submit('confirmed')">
        {{ pending ? '提交中…' : '确认异常' }}
      </Button>
    </div>
  </Dialog>
</template>
