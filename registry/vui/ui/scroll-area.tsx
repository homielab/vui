'use client'

import { ScrollArea as BaseScrollArea } from '@base-ui/react/scroll-area'
import type { ComponentProps, CSSProperties } from 'react'

import { cx, type WithClassName } from '@/registry/vui/lib/vui'

export interface ScrollAreaProps extends WithClassName<ComponentProps<typeof BaseScrollArea.Root>> {
  /**
   * Name of the region, read when keyboard focus lands on it to scroll with the arrow keys
   * ("Danh sách con cháu"). Leave it out only when nothing inside can overflow.
   */
  label?: string
  /** Largest height before it scrolls (any CSS length). Default: as tall as its parent lets it. */
  maxHeight?: string
  /** Which bars to draw. Default 'vertical'. */
  orientation?: 'vertical' | 'horizontal' | 'both'
}

/**
 * A box that scrolls with thin bars drawn from the tokens. It still scrolls the usual ways:
 * wheel, touch, and the arrow keys once it has focus (it takes focus only when it overflows).
 */
export function ScrollArea({ label, maxHeight, orientation = 'vertical', className, style, children, ...props }: ScrollAreaProps) {
  const bars = orientation === 'both' ? (['vertical', 'horizontal'] as const) : [orientation]
  return (
    <BaseScrollArea.Root
      className={cx('vui-scroll-area', className)}
      style={(state) => ({ ...(maxHeight ? ({ '--vui-scroll-area-max': maxHeight } as CSSProperties) : null), ...(typeof style === 'function' ? style(state) : style) })}
      {...props}>
      <BaseScrollArea.Viewport className='vui-scroll-area-viewport' role={label ? 'region' : undefined} aria-label={label}>
        <BaseScrollArea.Content className='vui-scroll-area-content'>{children}</BaseScrollArea.Content>
      </BaseScrollArea.Viewport>
      {bars.map((bar) => (
        <BaseScrollArea.Scrollbar key={bar} orientation={bar} className='vui-scroll-area-bar'>
          <BaseScrollArea.Thumb className='vui-scroll-area-thumb' />
        </BaseScrollArea.Scrollbar>
      ))}
      {orientation === 'both' && <BaseScrollArea.Corner className='vui-scroll-area-corner' />}
    </BaseScrollArea.Root>
  )
}
