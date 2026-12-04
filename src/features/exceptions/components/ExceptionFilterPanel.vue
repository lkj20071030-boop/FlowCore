<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { RotateCcw, Search } from 'lucide-vue-next'
import type {
  Currency,
  ExceptionSeverity,
  ExceptionStatus,
  ExceptionType,
  VerificationTask,
} from '@/api/contracts'
import Button from '@/components/ui/Button.vue'
import Input from '@/components/ui/Input.vue'
import GlassPanel from '@/components/common/GlassPanel.vue'
import type { ExceptionFilters, ExceptionSort } from '@/features/exceptions/lib/exceptionFilters'
import { hasActiveExceptionFilters } from '@/features/exceptions/lib/exceptionFilters'
import {
  EXCEPTION_SEVERITY_LABEL,
  EXCEPTION_STATUS_LABEL,
  EXCEPTION_TYPE_LABEL,
} from '@/lib/constants'
import { cn } from '@/lib/utils'

const props = defineProps<{
  filters: ExceptionFilters
  /** 当前筛选结果条数 */
  total: number
  tasks: VerificationTask[]
}>()

const emit = defineEmits<{
  change: [patch: Partial<ExceptionFilters>]
  reset: []
}>()

const SELECT_CLASS =
  'h-9 max-w-[60vw] rounded-md border border-input bg-background/60 px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring'

const CURRENCY_OPTIONS: { value: Currency; label: string }[] = [
  { value: 'CNY', label: '人民币 CNY' },
  { value: 'USD', label: '美元 USD' },
  { value: 'EUR', label: '欧元 EUR' },
]

interface SelectOption {
  value: string
  label: string
  title?: string
}

interface FilterField {
  key: string
  label: string
  value: string
  options: SelectOption[]
  disabled?: boolean
  title?: string
  onChange: (value: string) => void
}

const currencyAll = computed(() => props.filters.currency === 'all')

const filterFields = computed<FilterField[]>(() => [
  {
    key: 'task',
    label: '任务',
    value: props.filters.taskId ?? '',
    options: [
      { value: '', label: '全部任务' },
      ...props.tasks.map((task) => ({ value: task.id, label: task.name, title: task.id })),
    ],
    onChange: (value) => emit('change', { taskId: value || undefined }),
  },
  {
    key: 'status',
    label: '处理状态',
    value: props.filters.status,
    options: [
      { value: 'all', label: '全部' },
      ...(Object.keys(EXCEPTION_STATUS_LABEL) as ExceptionStatus[]).map((value) => ({
        value,
        label: EXCEPTION_STATUS_LABEL[value],
      })),
    ],
    onChange: (value) => emit('change', { status: value as ExceptionFilters['status'] }),
  },
  {
    key: 'type',
    label: '异常类型',
    value: props.filters.type,
    options: [
      { value: 'all', label: '全部' },
      ...(Object.keys(EXCEPTION_TYPE_LABEL) as ExceptionType[]).map((value) => ({
        value,
        label: EXCEPTION_TYPE_LABEL[value],
      })),
    ],
    onChange: (value) => emit('change', { type: value as ExceptionFilters['type'] }),
  },
  {
    key: 'severity',
    label: '风险等级',
    value: props.filters.severity,
    options: [
      { value: 'all', label: '全部' },
      ...(Object.keys(EXCEPTION_SEVERITY_LABEL) as ExceptionSeverity[]).map((value) => ({
        value,
        label: `${EXCEPTION_SEVERITY_LABEL[value]}风险`,
      })),
    ],
    onChange: (value) => emit('change', { severity: value as ExceptionFilters['severity'] }),
  },
  {
    key: 'currency',
    label: '币种',
    value: props.filters.currency,
    options: [{ value: 'all', label: '全部' }, ...CURRENCY_OPTIONS],
    onChange: (value) => emit('change', { currency: value as ExceptionFilters['currency'] }),
  },
  {
    key: 'sort',
    label: '差额排序',
    value: props.filters.sort ?? '',
    disabled: currencyAll.value,
    title: currencyAll.value ? '跨币种金额不可直接比较，请先选择币种' : undefined,
    options: [
      { value: '', label: '默认排序' },
      { value: 'diff_desc', label: '差额从高到低' },
      { value: 'diff_asc', label: '差额从低到高' },
    ],
    onChange: (value) => emit('change', { sort: value ? (value as ExceptionSort) : undefined }),
  },
])

function onSelectChange(field: FilterField, event: Event) {
  field.onChange((event.target as HTMLSelectElement).value)
}

const keyword = ref(props.filters.keyword)
// 记录最近一次由输入框写入 URL 的关键词，避免 URL 回写时覆盖用户继续输入的内容
const pushedKeyword = ref(props.filters.keyword)

// 外部（清空筛选 / 浏览器前进后退）变化时同步输入框
watch(
  () => props.filters.keyword,
  (next) => {
    if (next === pushedKeyword.value) return
    pushedKeyword.value = next
    keyword.value = next
  },
)

// 输入防抖 300ms 后写入 URL
let timer: number | undefined
watch(keyword, (next) => {
  if (next === props.filters.keyword) return
  window.clearTimeout(timer)
  timer = window.setTimeout(() => {
    pushedKeyword.value = next
    emit('change', { keyword: next })
  }, 300)
})
onBeforeUnmount(() => window.clearTimeout(timer))

function handleReset() {
  keyword.value = ''
  pushedKeyword.value = ''
  emit('reset')
}
</script>

<template>
  <GlassPanel class="space-y-3 p-4">
    <div class="flex flex-col gap-3 sm:flex-row sm:items-center">
      <Button
        :variant="filters.status === 'open' ? 'default' : 'outline'"
        size="sm"
        :aria-pressed="filters.status === 'open'"
        class="whitespace-nowrap"
        @click="emit('change', { status: filters.status === 'open' ? 'all' : 'open' })"
      >
        待我确认
      </Button>

      <div class="relative w-full sm:max-w-xs">
        <Search
          class="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
        />
        <Input
          v-model="keyword"
          placeholder="搜索异常项 / 描述"
          aria-label="搜索异常项或描述"
          class="pl-9"
        />
      </div>

      <div class="flex items-center gap-2 sm:ml-auto">
        <Button
          variant="ghost"
          size="sm"
          :disabled="!hasActiveExceptionFilters(filters)"
          @click="handleReset"
        >
          <RotateCcw class="h-3.5 w-3.5" />
          重置筛选
        </Button>
        <span class="text-xs text-muted-foreground">
          共 <span class="tabular font-medium text-foreground">{{ total }}</span> 条异常
        </span>
      </div>
    </div>

    <div class="flex flex-wrap items-center gap-x-4 gap-y-2">
      <label
        v-for="field in filterFields"
        :key="field.key"
        class="flex items-center gap-2 text-xs text-muted-foreground"
        :title="field.title"
      >
        <span class="whitespace-nowrap">{{ field.label }}</span>
        <select
          :class="cn(SELECT_CLASS, field.disabled && 'cursor-not-allowed opacity-50')"
          :value="field.value"
          :disabled="field.disabled"
          @change="onSelectChange(field, $event)"
        >
          <option
            v-for="option in field.options"
            :key="option.value"
            :value="option.value"
            :title="option.title"
          >
            {{ option.label }}
          </option>
        </select>
      </label>
    </div>

    <p v-if="currencyAll" class="text-xs text-muted-foreground">
      跨币种金额不可直接比较，请先选择币种后再按差额排序。
    </p>
  </GlassPanel>
</template>
