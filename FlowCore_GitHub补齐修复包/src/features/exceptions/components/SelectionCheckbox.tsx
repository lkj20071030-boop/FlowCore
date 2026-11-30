import * as React from 'react'

const CHECKBOX_CLASS =
  'h-4 w-4 cursor-pointer rounded border-input accent-primary disabled:cursor-not-allowed disabled:opacity-50'

export interface SelectionCheckboxProps {
  checked: boolean
  /** 表头全选时展示半选态 */
  indeterminate?: boolean
  disabled?: boolean
  ariaLabel: string
  onChange: (checked: boolean) => void
}

/** 数据表选择复选框：点击不冒泡，避免触发行点击跳转 */
export function SelectionCheckbox({
  checked,
  indeterminate = false,
  disabled = false,
  ariaLabel,
  onChange,
}: SelectionCheckboxProps) {
  const ref = React.useRef<HTMLInputElement>(null)

  React.useEffect(() => {
    if (ref.current) ref.current.indeterminate = indeterminate
  }, [indeterminate])

  return (
    <input
      ref={ref}
      type="checkbox"
      checked={checked}
      disabled={disabled}
      aria-label={ariaLabel}
      className={CHECKBOX_CLASS}
      onClick={(event) => event.stopPropagation()}
      onChange={(event) => onChange(event.target.checked)}
    />
  )
}
