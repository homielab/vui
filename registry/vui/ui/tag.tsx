import type { ComponentProps } from 'react'

import { cx } from '@/registry/vui/lib/vui'

export interface TagProps extends ComponentProps<'span'> {
  /** The tone carries meaning: success = done/on, accent = needs attention or premium, info, danger, highlight = special occasion. */
  tone?: 'neutral' | 'primary' | 'accent' | 'success' | 'info' | 'highlight' | 'danger'
}

export function Tag({ tone = 'neutral', className, ...props }: TagProps) {
  return (
    <span
      className={cx('vui-tag', className)}
      data-tone={tone === 'neutral' ? undefined : tone}
      {...props}
    />
  )
}
