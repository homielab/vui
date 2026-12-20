import type { ComponentProps } from 'react'

import { cx } from '@/registry/vui/lib/vui'

export type KbdProps = ComponentProps<'kbd'>

/** A key on the keyboard: <Kbd>Ctrl</Kbd> + <Kbd>K</Kbd> */
export function Kbd({ className, ...props }: KbdProps) {
  return <kbd className={cx('vui-kbd', className)} {...props} />
}
