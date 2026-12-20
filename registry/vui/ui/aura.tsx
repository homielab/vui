import type { ComponentProps, CSSProperties } from 'react'

import { cx } from '@/registry/vui/lib/vui'

export interface AuraProps extends ComponentProps<'div'> {
  /** Colour of the ring and glow, any CSS colour. Default: vàng thếp (`--vui-color-gold`). */
  color?: string
}

/**
 * A gold-leaf ring and a soft glow around one block: the single accent of a screen.
 * A glint runs along the ring when it appears and on hover or focus; still with reduced motion.
 */
export function Aura({ color, className, style, ...props }: AuraProps) {
  return (
    <div
      className={cx('vui-aura', className)}
      style={color ? ({ '--vui-aura-color': color, ...style } as CSSProperties) : style}
      {...props}
    />
  )
}
