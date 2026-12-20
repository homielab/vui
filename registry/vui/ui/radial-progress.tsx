import type { ComponentProps, CSSProperties, ReactNode } from 'react'

import { cx } from '@/registry/vui/lib/vui'

export interface RadialProgressProps extends Omit<ComponentProps<'div'>, 'children'> {
  value: number
  max?: number
  /** Screen-reader name, e.g. 'Chép gia phả'. Or use aria-labelledby. */
  label?: string
  size?: 'sm' | 'md' | 'lg'
  tone?: 'primary' | 'success'
  /** In the middle; defaults to the percentage. */
  children?: ReactNode
  /** Read instead of the number, e.g. '7 trên 10 chi'. */
  valueText?: string
}

/** A ring that fills with progress and shows the value in the middle. It does not turn: for waiting, use Spinner. */
export function RadialProgress({
  value,
  max = 100,
  label,
  size = 'md',
  tone = 'primary',
  valueText,
  className,
  style,
  children,
  ...props
}: RadialProgressProps) {
  const clamped = Math.min(Math.max(value, 0), max)
  const percent = max > 0 ? (clamped / max) * 100 : 0
  return (
    <div
      role='progressbar'
      aria-label={label}
      aria-valuenow={clamped}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuetext={valueText}
      className={cx('vui-radial-progress', className)}
      data-size={size === 'md' ? undefined : size}
      data-tone={tone === 'success' ? 'success' : undefined}
      style={{ '--vui-value': percent, ...style } as CSSProperties}
      {...props}>
      {children ?? `${Math.round(percent)}%`}
    </div>
  )
}
