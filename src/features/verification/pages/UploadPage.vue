<script setup lang="ts">
import {
  AlertCircle,
  CheckCircle2,
  Circle,
  Download,
  FileSpreadsheet,
  Info,
  Loader2,
} from 'lucide-vue-next'
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import { toast } from 'vue-sonner'
import { resolveErrorMessage } from '@/api/errors'
import FileDropzone from '@/components/common/FileDropzone.vue'
import PageContainer from '@/components/common/PageContainer.vue'
import PageHeader from '@/components/common/PageHeader.vue'
import Button from '@/components/ui/Button.vue'
import Card from '@/components/ui/Card.vue'
import CardContent from '@/components/ui/CardContent.vue'
import CardHeader from '@/components/ui/CardHeader.vue'
import CardTitle from '@/components/ui/CardTitle.vue'
import Dialog from '@/components/ui/Dialog.vue'
import { useUploadVerification } from '@/features/verification/api/useVerification'
import { formatFileSize } from '@/lib/format'
import { ROUTES } from '@/router/routes'
import { cn } from '@/lib/utils'

interface SampleField {
  name: string
  description: string
  example: string
}

const CONTRACT_FIELDS: SampleField[] = [
  { name: '合同号', description: '合同唯一编号', example: 'HT-2026-001' },
  { name: '承运商', description: '物流服务商名称', example: '中远海运' },
  { name: '航线', description: '起运港-目的港', example: '上海-鹿特丹' },
  { name: '费用项', description: '与账单一致的费用名称', example: '海运费' },
  { name: '单位', description: '计费单位', example: '40HQ' },
  { name: '费率', description: '合同约定单价', example: '2850' },
  { name: '生效期', description: 'YYYY-MM-DD ~ YYYY-MM-DD', example: '2026-01-01 ~ 2026-12-31' },
]

const BILL_FIELDS: SampleField[] = [
  { name: '账单号', description: '承运商账单编号', example: 'BL-2026-0231' },
  { name: '费用项', description: '账单中的费用名称', example: '海运费' },
  { name: '金额', description: '实际收费金额', example: '3020' },
  { name: '币种', description: 'ISO 币种代码', example: 'USD' },
  { name: '数量', description: '计费数量', example: '1' },
  { name: '发生日期', description: '费用发生日期', example: '2026-03-12' },
]

/** 生成并下载演示模板（CSV，带 BOM 便于 Excel 正确识别中文） */
function downloadTemplate(filename: string, fields: SampleField[]) {
  const escapeCell = (value: string) => `"${value.replace(/"/g, '""')}"`
  const content = [
    fields.map((field) => escapeCell(field.name)).join(','),
    fields.map((field) => escapeCell(field.example)).join(','),
  ].join('\r\n')
  const blob = new Blob([`\uFEFF${content}`], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = filename
  document.body.appendChild(anchor)
  anchor.click()
  anchor.remove()
  URL.revokeObjectURL(url)
}

const STEPS = [
  { title: '准备文件', description: '下载模板，按字段整理数据' },
  { title: '上传文件', description: '合同费率 1 份 + 物流账单' },
  { title: '本地校验', description: '格式、大小与必填字段' },
  { title: '开始核验', description: '解析并创建核验任务' },
] as const

const router = useRouter()
const upload = useUploadVerification()
const contractFiles = ref<File[]>([])
const billFiles = ref<File[]>([])
const sampleOpen = ref(false)

const contractReady = computed(() => contractFiles.value.length === 1)
const billsReady = computed(() => billFiles.value.length > 0)
const ready = computed(() => contractReady.value && billsReady.value)
const uploading = computed(() => upload.isPending.value)
const canSubmit = computed(() => ready.value && !uploading.value)

// 当前所处步骤：准备(0) → 上传(1) → 校验(2) → 开始核验(3)
const currentStep = computed(() =>
  uploading.value || ready.value ? 3 : contractReady.value || billsReady.value ? 2 : 1,
)

const issues = computed(() =>
  [
    contractReady.value ? null : '合同费率文件需上传 1 份',
    billsReady.value ? null : '物流账单至少上传 1 份',
  ].filter((item): item is string => Boolean(item)),
)

const totalBillSize = computed(() => billFiles.value.reduce((sum, file) => sum + file.size, 0))

function handleSubmit() {
  const contractFile = contractFiles.value[0]
  if (!contractFile) return
  upload.mutate(
    { contractFile, billFiles: billFiles.value },
    {
      onSuccess: (result) => {
        toast.success('已创建核验任务', { description: `任务编号：${result.taskId}` })
        void router.push(ROUTES.verification.taskDetail(result.taskId))
      },
      onError: (error) => {
        toast.error('上传失败', { description: resolveErrorMessage(error) })
      },
    },
  )
}

function handleReset() {
  contractFiles.value = []
  billFiles.value = []
  upload.reset()
}

function rejectFile(message: string) {
  toast.error('文件不符合要求', { description: message })
}
</script>

<template>
  <PageContainer>
    <PageHeader
      title="文件导入"
      description="按「准备文件 → 上传 → 校验 → 开始核验」完成导入，系统将自动解析并执行费用核验"
    >
      <template #actions>
        <Button variant="outline" @click="sampleOpen = true">
          <FileSpreadsheet class="h-4 w-4" />
          查看样例与字段
        </Button>
      </template>
    </PageHeader>

    <ol class="grid gap-3 rounded-xl border border-border bg-card p-4 sm:grid-cols-2 lg:grid-cols-4">
      <li v-for="(step, index) in STEPS" :key="step.title" class="flex items-start gap-2.5">
        <span
          :class="
            cn(
              'flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-xs font-medium',
              index < currentStep && 'border-success/40 bg-success/10 text-success-text',
              index === currentStep && 'border-primary bg-primary/10 text-primary',
              index > currentStep && 'border-border text-muted-foreground',
            )
          "
        >
          <CheckCircle2 v-if="index < currentStep" class="h-3.5 w-3.5" />
          <template v-else>{{ index + 1 }}</template>
        </span>
        <div class="min-w-0">
          <p
            :class="
              cn(
                'text-sm font-medium',
                index > currentStep && 'text-muted-foreground',
              )
            "
          >
            {{ step.title }}
          </p>
          <p class="text-xs text-muted-foreground">{{ step.description }}</p>
        </div>
      </li>
    </ol>

    <div
      :class="cn('grid gap-4 lg:grid-cols-2', uploading && 'pointer-events-none opacity-60')"
      :aria-busy="uploading"
    >
      <Card>
        <CardHeader class="flex-row items-center justify-between space-y-0">
          <CardTitle>合同费率</CardTitle>
          <Button
            variant="ghost"
            size="sm"
            @click="downloadTemplate('合同费率导入模板（演示）.csv', CONTRACT_FIELDS)"
          >
            <Download class="h-4 w-4" />
            下载模板
          </Button>
        </CardHeader>
        <CardContent>
          <FileDropzone
            id="contract-upload"
            label="拖拽或点击上传合同费率文件"
            hint="单一文件，支持 .xlsx / .xls / .csv，不超过 20MB"
            :files="contractFiles"
            @update:files="contractFiles = $event"
            @reject="rejectFile"
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader class="flex-row items-center justify-between space-y-0">
          <CardTitle>物流账单</CardTitle>
          <Button
            variant="ghost"
            size="sm"
            @click="downloadTemplate('物流账单导入模板（演示）.csv', BILL_FIELDS)"
          >
            <Download class="h-4 w-4" />
            下载模板
          </Button>
        </CardHeader>
        <CardContent>
          <FileDropzone
            id="bill-upload"
            label="拖拽或点击上传物流账单文件"
            hint="支持多份账单，格式与合同费率一致"
            multiple
            :files="billFiles"
            @update:files="billFiles = $event"
            @reject="rejectFile"
          />
        </CardContent>
      </Card>
    </div>

    <Card>
      <CardHeader>
        <CardTitle class="flex items-center gap-2">
          <Info class="h-4 w-4 text-primary" />
          上传前检查
        </CardTitle>
      </CardHeader>
      <CardContent class="space-y-3">
        <ul class="grid gap-2 sm:grid-cols-2">
          <li class="flex items-start gap-2 rounded-lg border border-border/70 bg-muted/20 px-3 py-2">
            <CheckCircle2
              v-if="contractReady"
              class="mt-0.5 h-4 w-4 shrink-0 text-success-text"
            />
            <AlertCircle v-else class="mt-0.5 h-4 w-4 shrink-0 text-warning-text" />
            <div class="min-w-0">
              <p class="text-sm font-medium">合同费率文件</p>
              <p class="text-xs text-muted-foreground">
                {{
                  contractFiles.length > 0
                    ? `已选择 ${contractFiles.length} 份 · ${formatFileSize(contractFiles[0]?.size ?? 0)}`
                    : '待上传，需 1 份合同费率文件'
                }}
              </p>
            </div>
          </li>
          <li class="flex items-start gap-2 rounded-lg border border-border/70 bg-muted/20 px-3 py-2">
            <CheckCircle2 v-if="billsReady" class="mt-0.5 h-4 w-4 shrink-0 text-success-text" />
            <AlertCircle v-else class="mt-0.5 h-4 w-4 shrink-0 text-warning-text" />
            <div class="min-w-0">
              <p class="text-sm font-medium">物流账单文件</p>
              <p class="text-xs text-muted-foreground">
                {{
                  billFiles.length > 0
                    ? `已选择 ${billFiles.length} 份 · ${formatFileSize(totalBillSize)}`
                    : '待上传，至少 1 份账单文件'
                }}
              </p>
            </div>
          </li>
          <li class="flex items-start gap-2 rounded-lg border border-border/70 bg-muted/20 px-3 py-2">
            <CheckCircle2 class="mt-0.5 h-4 w-4 shrink-0 text-success-text" />
            <div class="min-w-0">
              <p class="text-sm font-medium">格式与大小</p>
              <p class="text-xs text-muted-foreground">选择文件时已完成本地预校验</p>
            </div>
          </li>
          <li class="flex items-start gap-2 rounded-lg border border-border/70 bg-muted/20 px-3 py-2">
            <Circle class="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
            <div class="min-w-0">
              <p class="text-sm font-medium">字段完整性</p>
              <p class="text-xs text-muted-foreground">上传后自动识别字段并列出需修正的问题</p>
            </div>
          </li>
        </ul>

        <p v-if="issues.length > 0" role="status" class="text-sm text-warning-text">
          还需补充：{{ issues.join('；') }}。
        </p>
        <p v-else role="status" class="text-sm text-success-text">
          文件已就绪，可开始核验。上传后将展示识别结果与需修正的问题。
        </p>

        <p class="text-xs text-muted-foreground">
          合同费率需 {{ CONTRACT_FIELDS.length }} 个字段，物流账单需 {{ BILL_FIELDS.length }}
          个字段，可在「查看样例与字段」中确认。
        </p>
      </CardContent>
    </Card>

    <div
      v-if="uploading"
      role="status"
      class="flex items-center gap-2 rounded-lg border border-border/60 bg-muted/30 px-4 py-3 text-sm text-muted-foreground"
    >
      <Loader2 class="h-4 w-4 animate-spin text-primary" />
      正在解析文件并创建核验任务，请勿关闭页面…
    </div>

    <div class="flex flex-col-reverse gap-2 sm:flex-row sm:items-center sm:justify-end">
      <p
        v-if="upload.isError.value"
        role="alert"
        class="mr-auto flex items-start gap-1.5 text-sm text-destructive-text"
      >
        <AlertCircle class="mt-0.5 h-4 w-4 shrink-0" />
        {{ resolveErrorMessage(upload.error.value) }}
      </p>
      <Button
        variant="outline"
        class="w-full sm:w-auto"
        :disabled="uploading"
        @click="handleReset"
      >
        重置
      </Button>
      <Button class="w-full sm:w-auto" :disabled="!canSubmit" @click="handleSubmit">
        <Loader2 v-if="uploading" class="h-4 w-4 animate-spin" />
        {{ uploading ? '解析中…' : '开始核验' }}
      </Button>
    </div>

    <Dialog v-model:open="sampleOpen" panel-class="max-w-2xl">
      <div class="space-y-1.5">
        <h2 class="text-lg font-semibold leading-none tracking-tight">样例与字段说明</h2>
        <p class="text-sm text-muted-foreground">
          以下为演示样例，仅用于说明字段格式；实际字段以企业账单与正式解析规则为准。
        </p>
      </div>
      <div class="max-h-[60vh] space-y-5 overflow-y-auto pr-1">
        <section class="space-y-2">
          <h3 class="text-sm font-semibold">合同费率（单一文件）</h3>
          <div class="overflow-x-auto rounded-lg border border-border/60">
            <table class="w-full text-sm">
              <thead class="bg-muted/30">
                <tr class="border-b border-border/60">
                  <th class="h-10 px-4 text-left text-xs font-medium uppercase tracking-wide text-muted-foreground">字段</th>
                  <th class="h-10 px-4 text-left text-xs font-medium uppercase tracking-wide text-muted-foreground">说明</th>
                  <th class="h-10 px-4 text-left text-xs font-medium uppercase tracking-wide text-muted-foreground">示例</th>
                </tr>
              </thead>
              <tbody>
                <tr
                  v-for="field in CONTRACT_FIELDS"
                  :key="field.name"
                  class="border-b border-border/60 last:border-0"
                >
                  <td class="whitespace-nowrap px-4 py-2.5 font-medium">{{ field.name }}</td>
                  <td class="px-4 py-2.5 text-muted-foreground">{{ field.description }}</td>
                  <td class="tabular whitespace-nowrap px-4 py-2.5">{{ field.example }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        <section class="space-y-2">
          <h3 class="text-sm font-semibold">物流账单（可多份）</h3>
          <div class="overflow-x-auto rounded-lg border border-border/60">
            <table class="w-full text-sm">
              <thead class="bg-muted/30">
                <tr class="border-b border-border/60">
                  <th class="h-10 px-4 text-left text-xs font-medium uppercase tracking-wide text-muted-foreground">字段</th>
                  <th class="h-10 px-4 text-left text-xs font-medium uppercase tracking-wide text-muted-foreground">说明</th>
                  <th class="h-10 px-4 text-left text-xs font-medium uppercase tracking-wide text-muted-foreground">示例</th>
                </tr>
              </thead>
              <tbody>
                <tr
                  v-for="field in BILL_FIELDS"
                  :key="field.name"
                  class="border-b border-border/60 last:border-0"
                >
                  <td class="whitespace-nowrap px-4 py-2.5 font-medium">{{ field.name }}</td>
                  <td class="px-4 py-2.5 text-muted-foreground">{{ field.description }}</td>
                  <td class="tabular whitespace-nowrap px-4 py-2.5">{{ field.example }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </Dialog>
  </PageContainer>
</template>
