import type { ComponentProps } from 'react'

import { cx } from '@/registry/vui/lib/vui'

import { VN_ICON_PATHS } from './vn-icon-paths'

export type VnIconName = keyof typeof VN_ICON_PATHS
/** Every icon name, in alphabetical order. */
export const VN_ICONS = Object.keys(VN_ICON_PATHS) as VnIconName[]

export interface VnIconProps extends Omit<ComponentProps<'svg'>, 'children' | 'name'> {
  /** Which icon, by its Vietnamese name without marks: 'non-la', 'den-long', 'bat-pho'. */
  name: VnIconName
  /** Width and height: a number is pixels, a string any CSS length. Default 1.25em. */
  size?: number | string
  /** The accessible name. Without it the icon is decoration, hidden from screen readers. */
  label?: string
}

/**
 * An icon from everyday Vietnamese life, drawn as a line in the text colour on a 24 × 24 grid.
 * On its own it needs a `label`; beside words that say the same, leave it out.
 */
export function VnIcon({ name, size, label, className, style, ...props }: VnIconProps) {
  return (
    <svg
      viewBox='0 0 24 24'
      fill='none'
      stroke='currentColor'
      strokeWidth='1.5'
      strokeLinecap='round'
      strokeLinejoin='round'
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      focusable='false'
      className={cx('vui-vn-icon', className)}
      style={size === undefined ? style : { inlineSize: size, blockSize: size, ...style }}
      {...props}>
      <path d={VN_ICON_PATHS[name]} />
    </svg>
  )
}
