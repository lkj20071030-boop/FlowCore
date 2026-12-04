import type {
  BillRecord,
  ContractRate,
  DashboardOverview,
  ExceptionItem,
  ExceptionTypeStat,
  VerificationReport,
  VerificationTask,
} from '@/api/contracts'
import { accumulateAmounts } from '@/lib/format'
import {
  DEMO_TASK_ID,
  seedBillRecords,
  seedContractRates,
  seedExceptions,
  seedTasks,
} from './data/seed'

/** 近 6 个月风险金额趋势（模拟，USD 口径） */
const seedTrend = [
  { period: '2025-10', amount: 1820 },
  { period: '2025-11', amount: 2340 },
  { period: '2025-12', amount: 1980 },
  { period: '2026-01', amount: 2760 },
  { period: '2026-02', amount: 3120 },
  { period: '2026-03', amount: 2715 },
]

/** 按异常类型汇总数量与分币种金额 */
function groupByType(exceptions: ExceptionItem[]): ExceptionTypeStat[] {
  const map = new Map<ExceptionItem['type'], ExceptionTypeStat>()
  for (const item of exceptions) {
    const stat = map.get(item.type) ?? { type: item.type, count: 0, amounts: {} }
    stat.count += 1
    stat.amounts[item.currency] = (stat.amounts[item.currency] ?? 0) + item.diffAmount
    map.set(item.type, stat)
  }
  return [...map.values()]
}

/** 异常差额按币种汇总 */
function riskAmountsOf(exceptions: ExceptionItem[]) {
  return accumulateAmounts(
    exceptions.map((item) => ({ amount: item.diffAmount, currency: item.currency })),
  )
}

/** 已确认可追回金额按币种汇总 */
function recoveredAmountsOf(exceptions: ExceptionItem[]) {
  return accumulateAmounts(
    exceptions
      .filter((item) => item.status === 'confirmed')
      .map((item) => ({ amount: item.recoverableAmount ?? 0, currency: item.currency })),
  )
}

/**
 * 内存态 Mock 数据库：支持异常人工确认后的状态变更
 * 数据在页面刷新后重置，仅用于演示
 */
class MockDb {
  tasks: VerificationTask[] = structuredClone(seedTasks)
  contractRates: ContractRate[] = structuredClone(seedContractRates)
  billRecords: BillRecord[] = structuredClone(seedBillRecords)
  exceptions: ExceptionItem[] = structuredClone(seedExceptions)

  /** 模拟任务进度推进；每次轮询推进一步 */
  advanceTask(taskId: string): VerificationTask | undefined {
    const task = this.tasks.find((item) => item.id === taskId)
    if (!task) return undefined
    if (task.status === 'pending') {
      task.status = 'parsing'
      task.progress = 20
    } else if (task.status === 'parsing') {
      task.status = 'verifying'
      task.progress = 70
    } else if (task.status === 'verifying') {
      task.status = 'completed'
      task.progress = 100
      task.finishedAt = new Date().toISOString()
      this.ensureTaskResult(task.id)
    }
    return task
  }

  /**
   * 演示：任务核验完成后，基于种子异常生成该任务的核验结果。
   * 新增任务的异常全部为「待确认」，需人工确认后才计入已确认可追回金额。
   */
  ensureTaskResult(taskId: string): void {
    const task = this.tasks.find((item) => item.id === taskId)
    if (!task) return
    if (this.exceptions.some((item) => item.taskId === taskId)) return

    const generated: ExceptionItem[] = seedExceptions.map((item) => ({
      ...structuredClone(item),
      id: `${taskId}-${item.id}`,
      taskId,
      status: 'open',
      reviewer: undefined,
      reviewComment: undefined,
      reviewedAt: undefined,
      recoverableAmount: undefined,
    }))
    this.exceptions.push(...generated)

    task.summary = {
      totalChecked: this.billRecords.length,
      passedCount: 0,
      exceptionCount: generated.length,
      riskAmounts: riskAmountsOf(generated),
    }
  }

  findException(exceptionId: string): ExceptionItem | undefined {
    return this.exceptions.find((item) => item.id === exceptionId)
  }

  /** 批量人工确认（演示） */
  reviewExceptions(
    ids: string[],
    status: 'confirmed' | 'dismissed',
    comment?: string,
  ): number {
    let updated = 0
    for (const exceptionId of ids) {
      const item = this.findException(exceptionId)
      if (!item) continue
      item.status = status
      item.reviewComment = comment
      item.reviewedAt = new Date().toISOString()
      item.reviewer = '演示审核员'
      item.recoverableAmount = status === 'confirmed' ? item.diffAmount : 0
      updated += 1
    }
    return updated
  }

  listExceptions(params: {
    taskId?: string
    status?: string
    type?: string
    severity?: string
    currency?: string
    keyword?: string
    sort?: 'diff_desc' | 'diff_asc'
  }): ExceptionItem[] {
    const keyword = params.keyword?.trim().toLowerCase()
    const filtered = this.exceptions.filter((item) => {
      if (params.taskId && item.taskId !== params.taskId) return false
      if (params.status && item.status !== params.status) return false
      if (params.type && item.type !== params.type) return false
      if (params.severity && item.severity !== params.severity) return false
      if (params.currency && item.currency !== params.currency) return false
      if (keyword) {
        const haystack = `${item.title}\n${item.description}\n${item.id}`.toLowerCase()
        if (!haystack.includes(keyword)) return false
      }
      return true
    })

    // 仅在指定币种且有排序参数时按差额排序，禁止跨币种比较金额数值
    if (params.currency && params.sort) {
      const direction = params.sort === 'diff_asc' ? 1 : -1
      filtered.sort((a, b) => (a.diffAmount - b.diffAmount) * direction)
    }

    return filtered
  }

  buildReport(taskId: string): VerificationReport | undefined {
    const task = this.tasks.find((item) => item.id === taskId)
    if (!task) return undefined
    const exceptions = this.exceptions.filter((item) => item.taskId === taskId)

    return {
      taskId: task.id,
      taskName: task.name,
      generatedAt: task.finishedAt ?? task.createdAt,
      totalChecked: task.summary?.totalChecked ?? this.billRecords.length,
      passedCount: task.summary?.passedCount ?? 0,
      exceptionCount: exceptions.length,
      riskAmounts: riskAmountsOf(exceptions),
      recoveredAmounts: recoveredAmountsOf(exceptions),
      typeDistribution: groupByType(exceptions),
      handlingResult: {
        confirmed: exceptions.filter((item) => item.status === 'confirmed').length,
        dismissed: exceptions.filter((item) => item.status === 'dismissed').length,
        pending: exceptions.filter((item) => item.status === 'open').length,
      },
      evidence: exceptions.flatMap((item) => item.evidence),
    }
  }

  buildOverview(): DashboardOverview {
    const completed = this.tasks.filter((task) => task.status === 'completed')
    const totalChecked = this.tasks.reduce(
      (sum, task) => sum + (task.summary?.totalChecked ?? 0),
      0,
    )

    return {
      totalTasks: this.tasks.length,
      completedTasks: completed.length,
      totalChecked,
      exceptionCount: this.exceptions.length,
      riskAmounts: riskAmountsOf(this.exceptions),
      recoveredAmounts: recoveredAmountsOf(this.exceptions),
      typeDistribution: groupByType(this.exceptions),
      trend: seedTrend,
      trendCurrency: 'USD',
    }
  }
}

export const db = new MockDb()
export { DEMO_TASK_ID }
