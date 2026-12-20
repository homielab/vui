'use client'

import { ContextMenu as BaseContextMenu } from '@base-ui/react/context-menu'
import type { ComponentProps } from 'react'

import { cx, type WithClassName } from '@/registry/vui/lib/vui'

export {
  DropdownMenuCheckboxItem as ContextMenuCheckboxItem,
  DropdownMenuGroup as ContextMenuGroup,
  DropdownMenuItem as ContextMenuItem,
  DropdownMenuLabel as ContextMenuLabel,
  DropdownMenuRadioGroup as ContextMenuRadioGroup,
  DropdownMenuRadioItem as ContextMenuRadioItem,
  DropdownMenuSeparator as ContextMenuSeparator
} from '@/registry/vui/ui/dropdown-menu'

export const ContextMenu = BaseContextMenu.Root
export type ContextMenuProps = ComponentProps<typeof ContextMenu>

export type ContextMenuTriggerProps = WithClassName<ComponentProps<typeof BaseContextMenu.Trigger>>

/**
 * The area that opens the menu: right click, a long press on touch screens, or the menu key /
 * Shift+F10 when it has focus. Renders a <div>; render={<article />} for your own element.
 */
export function ContextMenuTrigger({ className, ...props }: ContextMenuTriggerProps) {
  return <BaseContextMenu.Trigger className={cx('vui-context-area', className)} {...props} />
}

export type ContextMenuContentProps = WithClassName<ComponentProps<typeof BaseContextMenu.Popup>>

/** The menu, at the pointer. Arrow keys move, typing jumps to an item, Esc closes. */
export function ContextMenuContent({ className, ...props }: ContextMenuContentProps) {
  return (
    <BaseContextMenu.Portal>
      <BaseContextMenu.Positioner className='vui-positioner'>
        <BaseContextMenu.Popup className={cx('vui-menu', className)} {...props} />
      </BaseContextMenu.Positioner>
    </BaseContextMenu.Portal>
  )
}
