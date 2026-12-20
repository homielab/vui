'use client'

import { useState, type ComponentProps, type CSSProperties, type ReactNode } from 'react'

import { cx } from '@/registry/vui/lib/vui'

export interface DiffProps extends Omit<ComponentProps<'div'>, 'children'> {
  /** Shows on the start side: an <img> or any block. */
  before: ReactNode
  /** Shows on the end side. Give both the same size. */
  after: ReactNode
  /** The name of the bar: 'Kéo để so ảnh màu với ảnh đen trắng'. */
  label: string
  /** Optional names in the top corners: 'Ảnh màu', 'Đen trắng'. */
  beforeLabel?: ReactNode
  afterLabel?: ReactNode
  /** Where the bar is, 0–100: how much of `before` shows. */
  value?: number
  defaultValue?: number
  onValueChange?: (value: number) => void
}

/** Two pictures or blocks, one over the other, with a bar to drag between them. The bar is a real range input. */
export function Diff({ before, after, label, beforeLabel, afterLabel, value, defaultValue = 50, onValueChange, className, style, ...props }: DiffProps) {
  const [inner, setInner] = useState(defaultValue)
  const current = Math.min(Math.max(value ?? inner, 0), 100)
  return (
    <div className={cx('vui-diff', className)} style={{ '--vui-diff': current, ...style } as CSSProperties} {...props}>
      <div className='vui-diff-before'>
        {before}
        {beforeLabel ? <span className='vui-diff-label'>{beforeLabel}</span> : null}
      </div>
      <div className='vui-diff-after'>
        {after}
        {afterLabel ? <span className='vui-diff-label'>{afterLabel}</span> : null}
      </div>
      <input
        className='vui-diff-range'
        type='range'
        min={0}
        max={100}
        value={current}
        aria-label={label}
        onChange={(event) => {
          const next = Number(event.target.value)
          if (value === undefined) setInner(next)
          onValueChange?.(next)
        }}
      />
      <span className='vui-diff-handle' aria-hidden='true' />
    </div>
  )
}
