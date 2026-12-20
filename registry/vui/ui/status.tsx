import type { ComponentProps } from 'react'

import { cx } from '@/registry/vui/lib/vui'

export interface StatusProps extends ComponentProps<'span'> {
  /** neutral (default, a hollow tile), info, success, accent (warning), danger. */
  tone?: 'neutral' | 'info' | 'success' | 'accent' | 'danger'
  size?: 'md' | 'lg'
  /** Show only the tile; the words stay for screen readers. */
  hideLabel?: boolean
}

/** The state of something in words, with a coloured tile: <Status tone='success'>Đang mở cửa</Status>. */
export function Status({ tone = 'neutral', size = 'md', hideLabel = false, className, children, ...props }: StatusProps) {
  return (
    <span
      className={cx('vui-status', className)}
      data-tone={tone === 'neutral' ? undefined : tone}
      data-size={size === 'lg' ? 'lg' : undefined}
      {...props}>
      <span className='vui-status-dot' aria-hidden='true' />
      {hideLabel ? <span className='vui-sr-only'>{children}</span> : children}
    </span>
  )
}
