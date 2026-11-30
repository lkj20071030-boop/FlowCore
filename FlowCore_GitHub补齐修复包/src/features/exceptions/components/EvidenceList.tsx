import { FileText } from 'lucide-react'
import type { Evidence } from '@/api/contracts'
import { cn } from '@/lib/utils'

export interface EvidenceListProps {
  evidence: Evidence[]
  className?: string
}

/** 证据溯源列表：展示原始记录行号、片段与合同依据 */
export function EvidenceList({ evidence, className }: EvidenceListProps) {
  if (evidence.length === 0) {
    return <p className="text-xs text-muted-foreground">该异常暂无关联证据。</p>
  }

  return (
    <ul className={cn('space-y-3', className)}>
      {evidence.map((item, index) => (
        <li
          key={`${item.billRecordId}-${item.sourceRow}-${index}`}
          className="rounded-lg border border-border/60 bg-muted/20 p-3"
        >
          <div className="flex items-center gap-2 pb-2 text-sm text-muted-foreground">
            <FileText className="h-4 w-4 text-primary" />
            <span className="truncate">{item.billFileName}</span>
            <span className="shrink-0">· 第 {item.sourceRow} 行</span>
          </div>
          <pre className="whitespace-pre-wrap break-all rounded-md bg-background/60 p-2 font-mono text-sm">
            {item.snippet}
          </pre>
          {item.contractSnippet ? (
            <div className="pt-2">
              <p className="pb-1 text-xs font-medium text-muted-foreground">合同依据</p>
              <pre className="whitespace-pre-wrap break-all rounded-md bg-primary/5 p-2 font-mono text-sm text-primary">
                {item.contractSnippet}
              </pre>
            </div>
          ) : null}
        </li>
      ))}
    </ul>
  )
}
