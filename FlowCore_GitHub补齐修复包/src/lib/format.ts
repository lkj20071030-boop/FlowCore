import type { AmountBuckets, Currency, MoneyAmount } from '@/api/contracts'

const CURRENCY_SYMBOL: Record<Currency, string> = {
  CNY: '¥',
  USD: '$',
  EUR: '€',
}

/** 多币种展示的固定顺序，避免金额大小影响排序 */
const CURRENCY_ORDER: Record<Currency, number> = {
  USD: 0,
  CNY: 1,
  EUR: 2,
}

const EMPTY = '—'

function pad(value: number): string {
  return value.toString().padStart(2, '0')
}

/** 金额格式化，默认保留两位小数并使用千分位 */
export function formatCurrency(
  value: number | null | undefined,
  currency: Currency = 'CNY',
  fractionDigits = 2,
): string {
  if (value === null || value === undefined || Number.isNaN(value)) return EMPTY
  const symbol = CURRENCY_SYMBOL[currency] ?? ''
  return `${symbol}${value.toLocaleString('zh-CN', {
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  })}`
}

/** 数字格式化（千分位） */
export function formatNumber(value: number | null | undefined, fractionDigits = 0): string {
  if (value === null || value === undefined || Number.isNaN(value)) return EMPTY
  return value.toLocaleString('zh-CN', {
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  })
}

/** 比率格式化，入参为 0~1 */
export function formatPercent(value: number | null | undefined, fractionDigits = 1): string {
  if (value === null || value === undefined || Number.isNaN(value)) return EMPTY
  return `${(value * 100).toFixed(fractionDigits)}%`
}

/** 日期格式化，输入为 ISO8601 字符串 */
export function formatDate(input?: string | null, withTime = false): string {
  if (!input) return EMPTY
  const date = new Date(input)
  if (Number.isNaN(date.getTime())) return EMPTY
  const day = `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
  if (!withTime) return day
  return `${day} ${pad(date.getHours())}:${pad(date.getMinutes())}`
}

/** 将字节数转换为可读体积 */
export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / 1024 / 1024).toFixed(2)} MB`
}

/** 按币种累加金额，禁止跨币种相加 */
export function accumulateAmounts(
  items: { amount: number; currency: Currency }[],
): AmountBuckets {
  const buckets: AmountBuckets = {}
  for (const item of items) {
    buckets[item.currency] = (buckets[item.currency] ?? 0) + item.amount
  }
  return buckets
}

/** 按币种汇总转为有序金额列表（0 金额币种不展示，币种顺序固定） */
export function toMoneyList(buckets: AmountBuckets): MoneyAmount[] {
  return (Object.entries(buckets) as [Currency, number][])
    .filter(([, amount]) => Number.isFinite(amount) && amount !== 0)
    .sort((a, b) => CURRENCY_ORDER[a[0]] - CURRENCY_ORDER[b[0]])
    .map(([currency, amount]) => ({ currency, amount }))
}

/**
 * 多币种金额展示：固定币种顺序，以“；”分隔并携带币种代码。
 * 不使用加号，避免被理解为跨币种求和；不做汇率折算。
 */
export function formatAmountBuckets(buckets: AmountBuckets, fractionDigits = 2): string {
  const list = toMoneyList(buckets)
  if (list.length === 0) return formatNumber(0, fractionDigits)
  return list
    .map((item) => `${item.currency} ${formatNumber(item.amount, fractionDigits)}`)
    .join('、')
}
