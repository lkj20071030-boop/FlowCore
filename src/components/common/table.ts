/** 数据表列定义：单元格渲染通过具名插槽 `cell-<key>` 完成 */
export interface DataTableColumn<T = Record<string, unknown>> {
  key: string
  header: string
  class?: string
  align?: 'left' | 'center' | 'right'
  minWidth?: string
  /** 可选的无插槽渲染函数 */
  render?: (row: T) => string
}
