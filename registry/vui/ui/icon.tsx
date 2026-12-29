import type { ComponentProps } from 'react'

import { cx } from '@/registry/vui/lib/vui'

export interface IconProps extends Omit<ComponentProps<'svg'>, 'children'> {
  /** Width and height: a number is pixels, a string any CSS length. Default 1.25em. */
  size?: number | string
  /** The accessible name. Without it the icon is decoration, hidden from screen readers. */
  label?: string
}

export interface IconBaseProps extends IconProps {
  /** The drawing: one path on a 24 × 24 grid. */
  d: string
}

/** The frame every interface icon shares. Use it for a drawing of your own that should match them. */
export function Icon({ d, size, label, className, style, ...props }: IconBaseProps) {
  return (
    <svg
      viewBox='0 0 24 24'
      fill='none'
      stroke='currentColor'
      // Small icons get a heavier line, so it does not fade: 1.75 at 16px, 2 at 14px
      strokeWidth={typeof size === 'number' ? Math.max(1.5, 28 / size) : 1.5}
      strokeLinecap='round'
      strokeLinejoin='round'
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      focusable='false'
      className={cx('vui-icon', className)}
      style={size === undefined ? style : { inlineSize: size, blockSize: size, ...style }}
      {...props}>
      <path d={d} />
    </svg>
  )
}

/** Makes an icon component from a drawing, as the ones in `icons` are made. */
export function createIcon(name: string, d: string) {
  const NamedIcon = (props: IconProps) => <Icon d={d} {...props} />
  NamedIcon.displayName = name
  return NamedIcon
}
