import type { ComponentProps, CSSProperties, ReactNode } from 'react'
import { useId } from 'react'

import { cx } from '@/registry/vui/lib/vui'

export interface MeterLevel {
  /** The level holds from this value up. */
  from: number
  tone: 'success' | 'info' | 'accent' | 'danger'
  /** The level in words, shown after the number: 'Sắp đầy'. Colour alone does not say it. */
  label: string
}

export interface MeterProps extends Omit<ComponentProps<'div'>, 'children'> {
  label: ReactNode
  value: number
  min?: number
  max?: number
  /** How the value reads, e.g. (v) => `${v} / 50 GB`. Default: a percentage. */
  format?: (value: number) => string
  /** What the value means, lowest first: [{ from: 0, tone: 'success', label: 'Còn rộng' }, { from: 90, tone: 'danger', label: 'Gần hết' }]. */
  levels?: MeterLevel[]
}

/** How full something is: storage, a quota, the strength of a password. For work that moves towards its end, use Progress. */
export function Meter({
  label,
  value,
  min = 0,
  max = 100,
  format,
  levels = [],
  className,
  style,
  ...props
}: MeterProps) {
  const labelId = useId()
  const now = Math.min(max, Math.max(min, value))
  const share = max > min ? ((now - min) / (max - min)) * 100 : 0
  const level = levels.filter((one) => value >= one.from).at(-1)
  const text = format ? format(value) : `${Math.round(share)}%`
  return (
    <div
      className={cx('vui-meter', className)}
      data-tone={level?.tone}
      style={{ ...style, '--vui-meter-fill': `${share}%` } as CSSProperties}
      {...props}>
      <div className='vui-meter-head'>
        <span className='vui-label' id={labelId}>
          {label}
        </span>
        <span className='vui-meter-value' aria-hidden='true'>
          {text}
          {level && <strong> · {level.label}</strong>}
        </span>
      </div>
      <div
        className='vui-meter-track'
        role='meter'
        aria-labelledby={labelId}
        aria-valuenow={now}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuetext={level ? `${text}, ${level.label}` : text}
      />
    </div>
  )
}
