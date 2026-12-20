import type { ComponentProps } from 'react'

import { cx } from '@/registry/vui/lib/vui'

export type DividerProps =
  | ({ variant?: 'line' } & Omit<ComponentProps<'hr'>, 'children'>)
  /** inlay: two gold rules around a centre piece, e.g. a Seal and a heading */
  | ({ variant: 'inlay' } & ComponentProps<'div'>)

export function Divider({ variant, className, ...rest }: DividerProps) {
  if (variant === 'inlay') return <div className={cx('vui-divider', className)} data-variant='inlay' {...(rest as ComponentProps<'div'>)} />
  return <hr className={cx('vui-divider', className)} {...(rest as ComponentProps<'hr'>)} />
}
