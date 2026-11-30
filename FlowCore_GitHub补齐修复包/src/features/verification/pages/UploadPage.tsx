import {
  AlertCircle,
  CheckCircle2,
  Circle,
  Download,
  FileSpreadsheet,
  Info,
  Loader2,
} from 'lucide-react'
import * as React from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { ROUTES } from '@/app/router/routes'
import { resolveErrorMessage } from '@/api/errors'
import { FileDropzone } from '@/components/common/FileDropzone'
import { PageContainer } from '@/components/common/PageContainer'
import { PageHeader } from '@/components/common/PageHeader'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { useUploadVerification } from '@/features/verification/api/useVerification'
import { formatFileSize } from '@/lib/format'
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

interface ChecklistItemProps {
  state: 'done' | 'pending' | 'todo'
  label: string
  value: string
}

function ChecklistItem({ state, label, value }: ChecklistItemProps) {
  return (
    <li className="flex items-start gap-2 rounded-lg border border-border/70 bg-muted/20 px-3 py-2">
      {state === 'done' ? (
        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-success-text" />
      ) : state === 'pending' ? (
        <Circle className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
      ) : (
        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-warning-text" />
      )}
      <div className="min-w-0">
        <p className="text-sm font-medium">{label}</p>
        <p className="text-xs text-muted-foreground">{value}</p>
      </div>
    </li>
  )
}

function FieldTable({ fields }: { fields: SampleField[] }) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>字段</TableHead>
          <TableHead>说明</TableHead>
          <TableHead>示例</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {fields.map((field) => (
          <TableRow key={field.name}>
            <TableCell className="whitespace-nowrap font-medium">{field.name}</TableCell>
            <TableCell className="text-muted-foreground">{field.description}</TableCell>
            <TableCell className="tabular whitespace-nowrap">{field.example}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}

export function UploadPage() {
  const navigate = useNavigate()
  const upload = useUploadVerification()
  const [contractFiles, setContractFiles] = React.useState<File[]>([])
  const [billFiles, setBillFiles] = React.useState<File[]>([])

  const contractReady = contractFiles.length === 1
  const billsReady = billFiles.length > 0
  const ready = contractReady && billsReady
  const canSubmit = ready && !upload.isPending

  // 当前所处步骤：准备(0) → 上传(1) → 校验(2) → 开始核验(3)
  const currentStep = upload.isPending ? 3 : ready ? 3 : contractReady || billsReady ? 2 : 1

  const issues = [
    contractReady ? null : '合同费率文件需上传 1 份',
    billsReady ? null : '物流账单至少上传 1 份',
  ].filter((item): item is string => Boolean(item))

  const totalBillSize = billFiles.reduce((sum, file) => sum + file.size, 0)

  const handleSubmit = () => {
    const contractFile = contractFiles[0]
    if (!contractFile) return
    upload.mutate(
      { contractFile, billFiles },
      {
        onSuccess: (result) => {
          toast.success('已创建核验任务', { description: `任务编号：${result.taskId}` })
          navigate(ROUTES.verification.taskDetail(result.taskId))
        },
        onError: (error) => {
          toast.error('上传失败', { description: resolveErrorMessage(error) })
        },
      },
    )
  }

  return (
    <PageContainer>
      <PageHeader
        title="文件导入"
        description="按「准备文件 → 上传 → 校验 → 开始核验」完成导入，系统将自动解析并执行费用核验"
        actions={
          <Dialog>
            <DialogTrigger asChild>
              <Button variant="outline">
                <FileSpreadsheet className="h-4 w-4" />
                查看样例与字段
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>样例与字段说明</DialogTitle>
                <DialogDescription>
                  以下为演示样例，仅用于说明字段格式；实际字段以企业账单与正式解析规则为准。
                </DialogDescription>
              </DialogHeader>
              <div className="max-h-[60vh] space-y-5 overflow-y-auto pr-1">
                <section className="space-y-2">
                  <h3 className="text-sm font-semibold">合同费率（单一文件）</h3>
                  <FieldTable fields={CONTRACT_FIELDS} />
                </section>
                <section className="space-y-2">
                  <h3 className="text-sm font-semibold">物流账单（可多份）</h3>
                  <FieldTable fields={BILL_FIELDS} />
                </section>
              </div>
            </DialogContent>
          </Dialog>
        }
      />

      <ol className="grid gap-3 rounded-xl border border-border bg-card p-4 sm:grid-cols-2 lg:grid-cols-4">
        {STEPS.map((step, index) => {
          const done = index < currentStep
          const active = index === currentStep
          return (
            <li key={step.title} className="flex items-start gap-2.5">
              <span
                className={cn(
                  'flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-xs font-medium',
                  done && 'border-success/40 bg-success/10 text-success-text',
                  active && 'border-primary bg-primary/10 text-primary',
                  !done && !active && 'border-border text-muted-foreground',
                )}
              >
                {done ? <CheckCircle2 className="h-3.5 w-3.5" /> : index + 1}
              </span>
              <div className="min-w-0">
                <p
                  className={cn(
                    'text-sm font-medium',
                    !done && !active && 'text-muted-foreground',
                  )}
                >
                  {step.title}
                </p>
                <p className="text-xs text-muted-foreground">{step.description}</p>
              </div>
            </li>
          )
        })}
      </ol>

      <div
        className={cn('grid gap-4 lg:grid-cols-2', upload.isPending && 'pointer-events-none opacity-60')}
        aria-busy={upload.isPending}
      >
        <Card>
          <CardHeader className="flex-row items-center justify-between space-y-0">
            <CardTitle>合同费率</CardTitle>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => downloadTemplate('合同费率导入模板（演示）.csv', CONTRACT_FIELDS)}
            >
              <Download className="h-4 w-4" />
              下载模板
            </Button>
          </CardHeader>
          <CardContent>
            <FileDropzone
              id="contract-upload"
              label="拖拽或点击上传合同费率文件"
              hint="单一文件，支持 .xlsx / .xls / .csv，不超过 20MB"
              files={contractFiles}
              onFilesChange={setContractFiles}
              onReject={(message) => toast.error('文件不符合要求', { description: message })}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex-row items-center justify-between space-y-0">
            <CardTitle>物流账单</CardTitle>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => downloadTemplate('物流账单导入模板（演示）.csv', BILL_FIELDS)}
            >
              <Download className="h-4 w-4" />
              下载模板
            </Button>
          </CardHeader>
          <CardContent>
            <FileDropzone
              id="bill-upload"
              label="拖拽或点击上传物流账单文件"
              hint="支持多份账单，格式与合同费率一致"
              multiple
              files={billFiles}
              onFilesChange={setBillFiles}
              onReject={(message) => toast.error('文件不符合要求', { description: message })}
            />
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Info className="h-4 w-4 text-primary" />
            上传前检查
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <ul className="grid gap-2 sm:grid-cols-2">
            <ChecklistItem
              state={contractReady ? 'done' : 'todo'}
              label="合同费率文件"
              value={
                contractFiles.length > 0
                  ? `已选择 ${contractFiles.length} 份 · ${formatFileSize(contractFiles[0]?.size ?? 0)}`
                  : '待上传，需 1 份合同费率文件'
              }
            />
            <ChecklistItem
              state={billsReady ? 'done' : 'todo'}
              label="物流账单文件"
              value={
                billFiles.length > 0
                  ? `已选择 ${billFiles.length} 份 · ${formatFileSize(totalBillSize)}`
                  : '待上传，至少 1 份账单文件'
              }
            />
            <ChecklistItem
              state="done"
              label="格式与大小"
              value="选择文件时已完成本地预校验"
            />
            <ChecklistItem
              state="pending"
              label="字段完整性"
              value="上传后自动识别字段并列出需修正的问题"
            />
          </ul>

          {issues.length > 0 ? (
            <p role="status" className="text-sm text-warning-text">
              还需补充：{issues.join('；')}。
            </p>
          ) : (
            <p role="status" className="text-sm text-success-text">
              文件已就绪，可开始核验。上传后将展示识别结果与需修正的问题。
            </p>
          )}

          <p className="text-xs text-muted-foreground">
            合同费率需 {CONTRACT_FIELDS.length} 个字段，物流账单需 {BILL_FIELDS.length} 个字段，可在「查看样例与字段」中确认。
          </p>
        </CardContent>
      </Card>

      {upload.isPending ? (
        <div
          role="status"
          className="flex items-center gap-2 rounded-lg border border-border/60 bg-muted/30 px-4 py-3 text-sm text-muted-foreground"
        >
          <Loader2 className="h-4 w-4 animate-spin text-primary" />
          正在解析文件并创建核验任务，请勿关闭页面…
        </div>
      ) : null}

      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:items-center sm:justify-end">
        {upload.isError ? (
          <p role="alert" className="mr-auto flex items-start gap-1.5 text-sm text-destructive-text">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            {resolveErrorMessage(upload.error)}
          </p>
        ) : null}
        <Button
          variant="outline"
          className="w-full sm:w-auto"
          onClick={() => {
            setContractFiles([])
            setBillFiles([])
            upload.reset()
          }}
          disabled={upload.isPending}
        >
          重置
        </Button>
        <Button className="w-full sm:w-auto" onClick={handleSubmit} disabled={!canSubmit}>
          {upload.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
          {upload.isPending ? '解析中…' : '开始核验'}
        </Button>
      </div>
    </PageContainer>
  )
}
