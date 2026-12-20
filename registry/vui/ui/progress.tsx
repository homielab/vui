import { useId, type ComponentProps, type ReactNode } from 'react'

import { cx } from '@/registry/vui/lib/vui'

export interface ProgressProps extends Omit<ComponentProps<'progress'>, 'value' | 'max' | 'children'> {
  label: ReactNode
  /** Leave out while the amount of work is unknown. */
  value?: number
  max?: number
  /** How the value reads, e.g. (v, max) => `${v} / ${max} ảnh`. Default: a percentage. */
  format?: (value: number, max: number) => string
  tone?: 'primary' | 'success' | 'info' | 'accent' | 'danger'
  /** Props of the wrapper around the label and the bar. */
  wrapProps?: ComponentProps<'div'>
}

/** How far along a task is: an upload, an import, a step in a long form. */
export function Progress({ label, value, max = 100, format, tone = 'primary', className, id, wrapProps, ...props }: ProgressProps) {
  const autoId = useId()
  const barId = id ?? autoId
  const text = value === undefined ? undefined : format ? format(value, max) : `${Math.round((value / max) * 100)}%`
  return (
    <div {...wrapProps}>
      <div className='vui-progress-head'>
        <label htmlFor={barId}>{label}</label>
        {text && <span className='vui-progress-value'>{text}</span>}
      </div>
      <progress
        id={barId}
        className={cx('vui-progress', className)}
        value={value}
        max={max}
        data-tone={tone === 'primary' ? undefined : tone}
        aria-valuetext={text}
        {...props}
      />
    </div>
  )
}
