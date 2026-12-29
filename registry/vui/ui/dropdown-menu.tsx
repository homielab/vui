'use client'

import { Menu } from '@base-ui/react/menu'
import { createContext, useContext, type ComponentProps, type ReactNode } from 'react'

import { cx, type WithClassName } from '@/registry/vui/lib/vui'

export const DropdownMenu = Menu.Root
export type DropdownMenuProps = ComponentProps<typeof DropdownMenu>
/** Renders a <button>; to use your own, pass it as render: <DropdownMenuTrigger render={<Button>Open</Button>} />. */
export const DropdownMenuTrigger = Menu.Trigger
export type DropdownMenuTriggerProps = ComponentProps<typeof DropdownMenuTrigger>

type Placement = Pick<ComponentProps<typeof Menu.Positioner>, 'side' | 'align' | 'sideOffset' | 'alignOffset'>

export interface DropdownMenuContentProps extends WithClassName<ComponentProps<typeof Menu.Popup>>, Placement {}

/** The list. Arrow keys move, typing jumps to an item, Esc closes. */
export function DropdownMenuContent({ className, side, align = 'start', sideOffset = 6, alignOffset, ...props }: DropdownMenuContentProps) {
  return (
    <Menu.Portal>
      <Menu.Positioner
        side={side}
        align={align}
        sideOffset={sideOffset}
        alignOffset={alignOffset}
        className='vui-positioner'>
        <Menu.Popup className={cx('vui-menu', className)} {...props} />
      </Menu.Positioner>
    </Menu.Portal>
  )
}

// Base UI's group label only works inside a group; outside one the label is a plain heading
const InGroup = createContext(false)

export type DropdownMenuGroupProps = ComponentProps<typeof Menu.Group>

/** Items that belong together; name it with a DropdownMenuLabel inside, or aria-label. */
export function DropdownMenuGroup(props: DropdownMenuGroupProps) {
  return (
    <InGroup.Provider value={true}>
      <Menu.Group {...props} />
    </InGroup.Provider>
  )
}

export interface DropdownMenuItemProps extends WithClassName<ComponentProps<typeof Menu.Item>> {
  /** Decoration before the text; hidden from screen readers. */
  icon?: ReactNode
  /** Shown at the end, e.g. "⌘D". */
  shortcut?: string
  /** The same shortcut for screen readers, in aria-keyshortcuts form, e.g. "Meta+D". Defaults to shortcut. */
  keyshortcuts?: string
  /** danger: for deleting. Put it last, after a separator. */
  tone?: 'danger'
}

/** One action: onClick runs it (by pointer, Enter or Space) and the menu closes. */
export function DropdownMenuItem({ icon, shortcut, keyshortcuts, tone, className, children, ...props }: DropdownMenuItemProps) {
  return (
    <Menu.Item
      data-tone={tone}
      className={cx('vui-menu-item', className)}
      aria-keyshortcuts={keyshortcuts ?? shortcut}
      {...props}>
      {icon && (
        <span className='vui-menu-icon' aria-hidden='true'>
          {icon}
        </span>
      )}
      {children}
      {shortcut && (
        <span className='vui-menu-shortcut' aria-hidden='true'>
          {shortcut}
        </span>
      )}
    </Menu.Item>
  )
}

export type DropdownMenuCheckboxItemProps = WithClassName<ComponentProps<typeof Menu.CheckboxItem>>

/** A setting turned on or off; the menu stays open (closeOnClick to close it). */
export function DropdownMenuCheckboxItem({ className, children, ...props }: DropdownMenuCheckboxItemProps) {
  return (
    <Menu.CheckboxItem className={cx('vui-menu-item', className)} {...props}>
      <span className='vui-menu-check' aria-hidden='true'>
        <Menu.CheckboxItemIndicator>
          <svg width='16' height='16' viewBox='0 0 16 16'>
            <path d='M3 8.2 6.4 11.5 13 4.5' fill='none' stroke='currentColor' strokeWidth='1.8' strokeLinecap='round' strokeLinejoin='round' />
          </svg>
        </Menu.CheckboxItemIndicator>
      </span>
      {children}
    </Menu.CheckboxItem>
  )
}

export type DropdownMenuRadioGroupProps = ComponentProps<typeof Menu.RadioGroup>

/** One choice out of several inside the menu; holds DropdownMenuRadioItems. */
export function DropdownMenuRadioGroup(props: DropdownMenuRadioGroupProps) {
  return (
    <InGroup.Provider value={true}>
      <Menu.RadioGroup {...props} />
    </InGroup.Provider>
  )
}

export type DropdownMenuRadioItemProps = WithClassName<ComponentProps<typeof Menu.RadioItem>>

/** A choice in a DropdownMenuRadioGroup; the menu stays open (closeOnClick to close it). */
export function DropdownMenuRadioItem({ className, children, ...props }: DropdownMenuRadioItemProps) {
  return (
    <Menu.RadioItem className={cx('vui-menu-item', className)} {...props}>
      <span className='vui-menu-check' aria-hidden='true'>
        <Menu.RadioItemIndicator>
          <svg width='16' height='16' viewBox='0 0 16 16'>
            <circle cx='8' cy='8' r='3.5' fill='currentColor' />
          </svg>
        </Menu.RadioItemIndicator>
      </span>
      {children}
    </Menu.RadioItem>
  )
}

export type DropdownMenuLabelProps = ComponentProps<'div'>

/** A heading inside the menu (not focusable). Inside a DropdownMenuGroup or RadioGroup it names the group. */
export function DropdownMenuLabel({ className, ...props }: DropdownMenuLabelProps) {
  const inGroup = useContext(InGroup)
  if (inGroup) return <Menu.GroupLabel className={cx('vui-menu-label', className)} {...props} />
  return <div className={cx('vui-menu-label', className)} {...props} />
}

export type DropdownMenuSeparatorProps = WithClassName<ComponentProps<typeof Menu.Separator>>

export function DropdownMenuSeparator({ className, ...props }: DropdownMenuSeparatorProps) {
  return <Menu.Separator className={cx('vui-menu-separator', className)} {...props} />
}
