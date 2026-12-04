<script setup lang="ts">
import { FileText } from 'lucide-vue-next'
import type { Evidence } from '@/api/contracts'

defineProps<{
  evidence: Evidence[]
}>()
</script>

<template>
  <p v-if="evidence.length === 0" class="text-xs text-muted-foreground">
    该异常暂无关联证据。
  </p>
  <ul v-else class="space-y-3">
    <li
      v-for="(item, index) in evidence"
      :key="`${item.billRecordId}-${item.sourceRow}-${index}`"
      class="rounded-lg border border-border/60 bg-muted/20 p-3"
    >
      <div class="flex items-center gap-2 pb-2 text-sm text-muted-foreground">
        <FileText class="h-4 w-4 text-primary" />
        <span class="truncate">{{ item.billFileName }}</span>
        <span class="shrink-0">· 第 {{ item.sourceRow }} 行</span>
      </div>
      <pre
        class="whitespace-pre-wrap break-all rounded-md bg-background/60 p-2 font-mono text-sm"
      >{{ item.snippet }}</pre>
      <div v-if="item.contractSnippet" class="pt-2">
        <p class="pb-1 text-xs font-medium text-muted-foreground">合同依据</p>
        <pre
          class="whitespace-pre-wrap break-all rounded-md bg-primary/5 p-2 font-mono text-sm text-primary"
        >{{ item.contractSnippet }}</pre>
      </div>
    </li>
  </ul>
</template>
