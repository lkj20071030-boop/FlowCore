<script setup lang="ts">
import { computed, ref } from 'vue'
import { toast } from 'vue-sonner'
import { resolveErrorMessage } from '@/api/errors'
import Button from '@/components/ui/Button.vue'
import Dialog from '@/components/ui/Dialog.vue'
import { useBatchReview } from '@/features/exceptions/api/useExceptions'

const props = defineProps<{
  /** 已选中的待确认异常 id */
  ids: string[]
  /** 本次批量动作：确认（计入可追回金额）或驳回 */
  status: 'confirmed' | 'dismissed'
  open: boolean
}>()

const emit = defineEmits<{
  'update:open': [value: boolean]
  /** 提交成功后回调，用于清空列表选择 */
  reviewed: []
}>()

const comment = ref('')
const batchReview = useBatchReview()
const pending = computed(() => batchReview.isPending.value)

function handleOpenChange(next: boolean) {
  if (pending.value) return
  if (!next) comment.value = ''
  emit('update:open', next)
}

function submit() {
  batchReview.mutate(
    { ids: props.ids, status: props.status, comment: comment.value.trim() || undefined },
    {
      onSuccess: (result) => {
        toast.success(props.status === 'confirmed' ? '批量确认完成' : '批量驳回完成', {
          description: `共更新 ${result.updated} 条异常`,
        })
        comment.value = ''
        emit('update:open', false)
        emit('reviewed')
      },
      onError: (error) => {
        toast.error('批量操作失败', { description: resolveErrorMessage(error) })
      },
    },
  )
}
</script>

<template>
  <Dialog :open="open" @update:open="handleOpenChange">
    <div class="space-y-1.5">
      <h2 class="text-lg font-semibold leading-none tracking-tight">
        {{ status === 'confirmed' ? '批量确认异常' : '批量驳回异常' }}
      </h2>
      <p class="text-sm text-muted-foreground">
        已选择 <span class="tabular font-medium text-foreground">{{ ids.length }}</span> 条待确认异常，{{
          status === 'confirmed'
            ? '确认后计入「已确认可追回金额」，不代表资金已追回。'
            : '驳回后不计入「已确认可追回金额」。'
        }}
      </p>
    </div>

    <div class="space-y-2">
      <label for="batch-review-comment" class="text-xs font-medium text-muted-foreground">
        审核意见（可选）
      </label>
      <textarea
        id="batch-review-comment"
        v-model="comment"
        placeholder="填写与货代沟通结果、退回金额等说明，将应用于本次全部选中异常"
        :disabled="pending"
        class="min-h-[88px] w-full rounded-md border border-input bg-background/60 px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
      />
    </div>

    <div class="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
      <Button variant="outline" :disabled="pending" @click="handleOpenChange(false)">
        取消
      </Button>
      <Button
        :variant="status === 'confirmed' ? 'default' : 'destructive'"
        :disabled="pending || ids.length === 0"
        @click="submit"
      >
        {{
          pending
            ? '提交中…'
            : status === 'confirmed'
              ? `确认 ${ids.length} 条异常`
              : `驳回 ${ids.length} 条异常`
        }}
      </Button>
    </div>
  </Dialog>
</template>
