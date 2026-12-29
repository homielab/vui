'use client'

import { Popover as BasePopover } from '@base-ui/react/popover'
import type { ComponentProps } from 'react'

import { cx, type WithClassName } from '@/registry/vui/lib/vui'

export const Popover = BasePopover.Root
export type PopoverProps = ComponentProps<typeof Popover>
/** Renders a <button>; to use your own, pass it as render: <PopoverTrigger render={<Button>Open</Button>} />. */
export const PopoverTrigger = BasePopover.Trigger
export type PopoverTriggerProps = ComponentProps<typeof PopoverTrigger>
export const PopoverClose = BasePopover.Close
export type PopoverCloseProps = ComponentProps<typeof PopoverClose>

type Placement = Pick<ComponentProps<typeof BasePopover.Positioner>, 'side' | 'align' | 'sideOffset' | 'alignOffset' | 'anchor' | 'collisionPadding' | 'sticky'
>

export interface PopoverContentProps extends WithClassName<ComponentProps<typeof BasePopover.Popup>>, Placement {}

/**
 * Extra information or a small form next to what opened it (or next to `anchor`).
 * Closes on Esc or a click outside. It is a dialog to screen readers, so it needs a name:
 * a PopoverTitle inside, or aria-label.
 */
export function PopoverContent({
  className,
  side,
  align,
  sideOffset = 8,
  alignOffset,
  anchor,
  collisionPadding,
  sticky,
  ...props
}: PopoverContentProps) {
  return (
    <BasePopover.Portal>
      <BasePopover.Positioner
        side={side}
        align={align}
        sideOffset={sideOffset}
        alignOffset={alignOffset}
        anchor={anchor}
        collisionPadding={collisionPadding}
        sticky={sticky}
        className='vui-positioner'>
        <BasePopover.Popup className={cx('vui-popover', className)} {...props} />
      </BasePopover.Positioner>
    </BasePopover.Portal>
  )
}

export type PopoverTitleProps = WithClassName<ComponentProps<typeof BasePopover.Title>>

/** The popover's heading, and its name for screen readers. */
export function PopoverTitle({ className, ...props }: PopoverTitleProps) {
  return <BasePopover.Title render={<p />} className={cx('vui-popover-title', className)} {...props} />
}

export type PopoverDescriptionProps = WithClassName<ComponentProps<typeof BasePopover.Description>>

/** Text that screen readers read after the name when the popover opens (aria-describedby). */
export function PopoverDescription({ className, ...props }: PopoverDescriptionProps) {
  return <BasePopover.Description className={cx('vui-popover-text', className)} {...props} />
}
