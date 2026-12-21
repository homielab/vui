import type { ComponentProps } from 'react'

import { cx } from '@/registry/vui/lib/vui'

export type KbdProps = ComponentProps<'kbd'> & {
  /** `moc-ban`: the key cut like one character of a woodblock (mộc bản), a pale raised glyph on inked wood */
  variant?: 'default' | 'moc-ban'
}

/** A key on the keyboard: <Kbd>Ctrl</Kbd> + <Kbd>K</Kbd> */
export function Kbd({ className, variant = 'default', ...props }: KbdProps) {
  return (
    <kbd
      className={cx('vui-kbd', className)}
      data-variant={variant === 'default' ? undefined : variant}
      {...props}
    />
  )
}
