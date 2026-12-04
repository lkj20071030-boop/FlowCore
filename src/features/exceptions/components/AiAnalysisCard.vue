<script setup lang="ts">
import { computed } from 'vue'
import { Sparkles } from 'lucide-vue-next'
import type { AiAnalysis, ExceptionItem } from '@/api/contracts'
import Badge from '@/components/ui/Badge.vue'
import Card from '@/components/ui/Card.vue'
import CardContent from '@/components/ui/CardContent.vue'
import ConfidenceBadge from '@/features/exceptions/components/ConfidenceBadge.vue'
import {
  AI_DISCLAIMER,
  AI_SUGGESTION_LABEL,
  AI_SUGGESTION_TONE,
} from '@/lib/constants'

const props = defineProps<{
  analysis: AiAnalysis
  /** 异常类型：用于把匹配依据的基准正确标注为合同、参考区间或合同依据 */
  type?: ExceptionItem['type']
}>()

const basisLabel = computed(() => {
  if (props.type === 'abnormal_amount') return '参考区间'
  if (props.type === 'missing_evidence') return '合同依据'
  return props.type ? '合同约定' : '合同 / 基准'
})
</script>

<template>
  <Card>
    <div class="flex flex-wrap items-center justify-between gap-2 p-5">
      <div class="flex items-center gap-2 text-base font-semibold leading-none tracking-tight">
        <Sparkles class="h-4 w-4 text-primary" />
        AI 核验分析
      </div>
      <div class="flex flex-wrap items-center gap-2">
        <ConfidenceBadge :confidence="analysis.confidence" />
        <Badge :tone="AI_SUGGESTION_TONE[analysis.suggestion]">
          {{ AI_SUGGESTION_LABEL[analysis.suggestion] }}
        </Badge>
      </div>
    </div>

    <CardContent class="space-y-4">
      <p class="break-words text-sm leading-relaxed">{{ analysis.explanation }}</p>

      <div v-if="analysis.basis.length > 0" class="space-y-2">
        <p class="text-xs font-medium text-muted-foreground">匹配依据</p>
        <ul class="space-y-3">
          <li
            v-for="(basis, index) in analysis.basis"
            :key="`${basis.label}-${index}`"
            class="rounded-lg border border-border/60 bg-muted/20 p-3"
          >
            <p class="break-words pb-2 text-sm font-medium">{{ basis.label }}</p>
            <div class="grid gap-2 sm:grid-cols-2">
              <div class="min-w-0 rounded-md bg-background/60 p-2">
                <p class="text-xs text-muted-foreground">{{ basisLabel }}</p>
                <p class="tabular break-words text-sm">{{ basis.expected }}</p>
              </div>
              <div class="min-w-0 rounded-md bg-destructive/5 p-2">
                <p class="text-xs text-muted-foreground">账单列示</p>
                <p class="tabular break-words text-sm text-destructive-text">{{ basis.actual }}</p>
              </div>
            </div>
            <p class="break-words pt-2 text-xs text-muted-foreground">来源：{{ basis.source }}</p>
          </li>
        </ul>
      </div>

      <p class="text-xs text-muted-foreground">{{ AI_DISCLAIMER }}</p>
    </CardContent>
  </Card>
</template>
