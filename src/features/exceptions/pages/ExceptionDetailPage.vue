<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ArrowLeft, CheckCircle2, XCircle } from 'lucide-vue-next'
import { ROUTES } from '@/router/routes'
import type { ExceptionItem } from '@/api/contracts'
import AmountText from '@/components/common/AmountText.vue'
import ErrorState from '@/components/common/ErrorState.vue'
import ExceptionSeverityBadge from '@/components/common/ExceptionSeverityBadge.vue'
import ExceptionStatusBadge from '@/components/common/ExceptionStatusBadge.vue'
import ExceptionTypeBadge from '@/components/common/ExceptionTypeBadge.vue'
import LoadingState from '@/components/common/LoadingState.vue'
import PageContainer from '@/components/common/PageContainer.vue'
import PageHeader from '@/components/common/PageHeader.vue'
import Button from '@/components/ui/Button.vue'
import Card from '@/components/ui/Card.vue'
import CardContent from '@/components/ui/CardContent.vue'
import CardHeader from '@/components/ui/CardHeader.vue'
import CardTitle from '@/components/ui/CardTitle.vue'
import AiAnalysisCard from '@/features/exceptions/components/AiAnalysisCard.vue'
import EvidenceList from '@/features/exceptions/components/EvidenceList.vue'
import ExceptionReviewDialog from '@/features/exceptions/components/ExceptionReviewDialog.vue'
import { useException } from '@/features/exceptions/api/useExceptions'
import { formatDate } from '@/lib/format'

/** 不同异常类型的金额依据含义不同，避免把历史区间或缺失依据误标成合同应收费 */
const AMOUNT_LABEL: Record<ExceptionItem['type'], { expected: string; diff: string }> = {
  duplicate_charge: { expected: '合同约定金额', diff: '重复收取金额' },
  rate_diff: { expected: '合同约定金额', diff: '超出合同金额' },
  abnormal_amount: { expected: '参考区间 / 上限', diff: '超出参考上限' },
  missing_evidence: { expected: '合同依据', diff: '涉及金额' },
}

const route = useRoute()
const router = useRouter()

const exceptionId = computed(() => {
  const value = route.params.exceptionId
  return Array.isArray(value) ? value[0] : value
})

const { data, isPending, refetch } = useException(exceptionId)
const detail = computed(() => data.value)
const reviewOpen = ref(false)

const amountLabel = computed(() => (detail.value ? AMOUNT_LABEL[detail.value.type] : null))
const hasContractBasis = computed(() =>
  detail.value ? detail.value.type !== 'missing_evidence' : false,
)
const referenceText = computed(() => {
  const item = detail.value
  if (!item || item.type !== 'abnormal_amount') return undefined
  return item.ai.basis[0]?.expected
})
const diffVariant = computed<'plain' | 'diff'>(() =>
  detail.value?.type === 'missing_evidence' ? 'plain' : 'diff',
)

function goBack() {
  void router.push(ROUTES.exceptions.root)
}
</script>

<template>
  <PageContainer>
    <template v-if="isPending">
      <LoadingState :rows="4" />
    </template>

    <template v-else-if="detail">
      <PageHeader :title="detail.title" :description="detail.description">
        <template #actions>
          <Button variant="outline" @click="goBack">
            <ArrowLeft class="h-4 w-4" />
            返回异常中心
          </Button>
          <Button @click="reviewOpen = true">人工确认</Button>
        </template>
      </PageHeader>

      <div class="flex flex-wrap items-center gap-2">
        <ExceptionTypeBadge :type="detail.type" />
        <ExceptionSeverityBadge :severity="detail.severity" />
        <ExceptionStatusBadge :status="detail.status" />
        <span class="text-xs text-muted-foreground">任务编号 {{ detail.taskId }}</span>
      </div>

      <div class="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader>
            <p class="text-sm font-semibold leading-none tracking-tight text-muted-foreground">
              {{ amountLabel?.expected }}
            </p>
          </CardHeader>
          <CardContent class="space-y-1">
            <template v-if="!hasContractBasis">
              <p class="text-base font-medium leading-snug">未找到对应条款</p>
              <p class="text-xs text-muted-foreground">建议向货代索取收费依据</p>
            </template>
            <p v-else-if="referenceText" class="tabular text-lg font-semibold leading-snug">
              {{ referenceText }}
            </p>
            <AmountText
              v-else
              :value="detail.expectedAmount"
              :currency="detail.currency"
              class="text-xl"
            />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <p class="text-sm font-semibold leading-none tracking-tight text-muted-foreground">
              账单列示金额
            </p>
          </CardHeader>
          <CardContent class="space-y-1">
            <AmountText :value="detail.actualAmount" :currency="detail.currency" class="text-xl" />
            <p class="text-xs text-muted-foreground">未核验实际支付</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <p class="text-sm font-semibold leading-none tracking-tight text-muted-foreground">
              {{ amountLabel?.diff }}
            </p>
          </CardHeader>
          <CardContent>
            <AmountText
              :value="detail.diffAmount"
              :currency="detail.currency"
              :variant="diffVariant"
              class="text-xl"
            />
          </CardContent>
        </Card>
      </div>

      <AiAnalysisCard :analysis="detail.ai" :type="detail.type" />

      <Card>
        <CardHeader>
          <CardTitle>原始证据溯源</CardTitle>
        </CardHeader>
        <CardContent>
          <EvidenceList :evidence="detail.evidence" />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>处理结果</CardTitle>
        </CardHeader>
        <CardContent class="space-y-2 text-sm">
          <p v-if="detail.status === 'open'" class="text-muted-foreground">
            该异常尚未处理，请执行人工确认。
          </p>
          <template v-else>
            <p class="flex items-center gap-2">
              <CheckCircle2
                v-if="detail.status === 'confirmed'"
                class="h-4 w-4 text-success-text"
              />
              <XCircle v-else class="h-4 w-4 text-muted-foreground" />
              <span>{{ detail.status === 'confirmed' ? '已确认异常' : '已驳回' }}</span>
              <AmountText
                v-if="detail.status === 'confirmed' && detail.recoverableAmount !== undefined"
                :value="detail.recoverableAmount"
                :currency="detail.currency"
                variant="gain"
              />
            </p>
            <p class="text-xs text-muted-foreground">
              审核人：{{ detail.reviewer ?? '—' }} · 审核时间：{{
                formatDate(detail.reviewedAt, true)
              }}
            </p>
            <p v-if="detail.reviewComment" class="rounded-md bg-muted/40 p-3 text-xs">
              {{ detail.reviewComment }}
            </p>
          </template>
        </CardContent>
      </Card>

      <ExceptionReviewDialog
        :exception="detail"
        :open="reviewOpen"
        @update:open="reviewOpen = $event"
      />
    </template>

    <ErrorState v-else title="异常记录加载失败" @retry="refetch" />
  </PageContainer>
</template>
