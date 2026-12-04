import { FileSpreadsheet, UploadCloud, X } from 'lucide-react'
import * as React from 'react'
import { Button } from '@/components/ui/button'
import { ACCEPTED_UPLOAD_EXTENSIONS, MAX_UPLOAD_SIZE_MB } from '@/lib/constants'
import { formatFileSize } from '@/lib/format'
import { cn } from '@/lib/utils'

export interface FileDropzoneProps {
  id: string
  label: string
  hint?: string
  multiple?: boolean
  maxSizeMB?: number
  files: File[]
  onFilesChange: (files: File[]) => void
  /** 校验失败回调，供上层弹出提示 */
  onReject?: (message: string) => void
  className?: string
}

/** 校验文件扩展名与体积（前端预校验，最终以后端为准） */
function validateFile(file: File, maxSizeMB: number): string | null {
  const name = file.name.toLowerCase()
  const allowed = ACCEPTED_UPLOAD_EXTENSIONS.some((ext) => name.endsWith(ext))
  if (!allowed) {
    return `${file.name}：仅支持 ${ACCEPTED_UPLOAD_EXTENSIONS.join(' / ')} 格式`
  }
  if (file.size > maxSizeMB * 1024 * 1024) {
    return `${file.name}：超过 ${maxSizeMB}MB 上限`
  }
  return null
}

export function FileDropzone({
  id,
  label,
  hint,
  multiple = false,
  maxSizeMB = MAX_UPLOAD_SIZE_MB,
  files,
  onFilesChange,
  onReject,
  className,
}: FileDropzoneProps) {
  const inputRef = React.useRef<HTMLInputElement>(null)
  const [dragging, setDragging] = React.useState(false)

  const acceptFiles = React.useCallback(
    (incoming: FileList | null) => {
      if (!incoming || incoming.length === 0) return
      const accepted: File[] = []
      for (const file of Array.from(incoming)) {
        const error = validateFile(file, maxSizeMB)
        if (error) {
          onReject?.(error)
          continue
        }
        accepted.push(file)
      }
      if (accepted.length === 0) return
      onFilesChange(multiple ? [...files, ...accepted] : accepted.slice(0, 1))
    },
    [files, maxSizeMB, multiple, onFilesChange, onReject],
  )

  return (
    <div className={cn('space-y-3', className)}>
      <div
        role="button"
        tabIndex={0}
        aria-label={label}
        onClick={() => inputRef.current?.click()}
        onKeyDown={(event) => {
          if (event.key === 'Enter' || event.key === ' ') inputRef.current?.click()
        }}
        onDragOver={(event) => {
          event.preventDefault()
          setDragging(true)
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(event) => {
          event.preventDefault()
          setDragging(false)
          acceptFiles(event.dataTransfer.files)
        }}
        className={cn(
          'flex cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border border-dashed px-6 py-8 text-center transition-colors',
          dragging
            ? 'border-primary bg-primary/5'
            : 'border-border/70 hover:border-primary/60 hover:bg-primary/5',
        )}
      >
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-primary">
          <UploadCloud className="h-5 w-5" />
        </div>
        <p className="text-sm font-medium">{label}</p>
        <p className="text-xs text-muted-foreground">
          {hint ?? `支持 ${ACCEPTED_UPLOAD_EXTENSIONS.join(' / ')}，单文件不超过 ${maxSizeMB}MB`}
        </p>
        <input
          id={id}
          ref={inputRef}
          type="file"
          className="hidden"
          multiple={multiple}
          accept={ACCEPTED_UPLOAD_EXTENSIONS.join(',')}
          onChange={(event) => {
            acceptFiles(event.target.files)
            event.target.value = ''
          }}
        />
      </div>

      {files.length > 0 ? (
        <ul className="space-y-2">
          {files.map((file) => (
            <li
              key={`${file.name}-${file.size}`}
              className="flex items-center justify-between gap-3 rounded-md border border-border/60 bg-muted/25 px-3 py-2"
            >
              <span className="flex min-w-0 items-center gap-2 text-sm">
                <FileSpreadsheet className="h-4 w-4 shrink-0 text-primary" />
                <span className="truncate">{file.name}</span>
                <span className="shrink-0 text-xs text-muted-foreground">
                  {formatFileSize(file.size)}
                </span>
              </span>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label={`移除 ${file.name}`}
                onClick={(event) => {
                  event.stopPropagation()
                  onFilesChange(files.filter((item) => item !== file))
                }}
              >
                <X className="h-4 w-4" />
              </Button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  )
}
