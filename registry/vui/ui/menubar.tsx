'use client'

import { Menu } from '@base-ui/react/menu'
import { Menubar as BaseMenubar } from '@base-ui/react/menubar'
import type { ComponentProps, ReactNode } from 'react'

import { cx, type WithClassName } from '@/registry/vui/lib/vui'
import { DropdownMenuContent, type DropdownMenuContentProps } from '@/registry/vui/ui/dropdown-menu'
import { Kbd } from '@/registry/vui/ui/kbd'

export {
  DropdownMenuCheckboxItem as MenubarCheckboxItem,
  DropdownMenuGroup as MenubarGroup,
  DropdownMenuLabel as MenubarLabel,
  DropdownMenuRadioGroup as MenubarRadioGroup,
  DropdownMenuRadioItem as MenubarRadioItem,
  DropdownMenuSeparator as MenubarSeparator
} from '@/registry/vui/ui/dropdown-menu'

export type MenubarProps = WithClassName<ComponentProps<typeof BaseMenubar>>

/**
 * The bar of an application's menus (Tệp, Sửa, Xem…). One Tab stop: Left and Right move between
 * the menus, Down opens one; while a menu is open, Left and Right open its neighbour.
 * Name it with aria-label.
 */
export function Menubar({ className, ...props }: MenubarProps) {
  return <BaseMenubar className={cx('vui-menubar', className)} {...props} />
}

/** One menu of the bar: a MenubarTrigger and its MenubarContent. */
export const MenubarMenu = Menu.Root
export type MenubarMenuProps = ComponentProps<typeof MenubarMenu>

export type MenubarTriggerProps = WithClassName<ComponentProps<typeof Menu.Trigger>>

/** The name of a menu on the bar; wears the roof line while its menu is open. */
export function MenubarTrigger({ className, ...props }: MenubarTriggerProps) {
  return <Menu.Trigger className={cx('vui-menubar-trigger', className)} {...props} />
}

export type MenubarContentProps = DropdownMenuContentProps

/** The list of a menu. Arrow keys move, typing jumps to an item, Esc closes and focus returns to the bar. */
export function MenubarContent(props: MenubarContentProps) {
  return <DropdownMenuContent {...props} />
}

export interface MenubarItemProps extends WithClassName<ComponentProps<typeof Menu.Item>> {
  /** Decoration before the text; hidden from screen readers. */
  icon?: ReactNode
  /** The keys of its shortcut, shown at the end as Kbd: "⌘S" or ['Ctrl', 'S']. The menu only shows it; listen for the keys yourself. */
  shortcut?: string | string[]
  /** The same shortcut for screen readers, in aria-keyshortcuts form, e.g. "Control+S". Defaults to the keys joined with "+". */
  keyshortcuts?: string
  /** danger: for deleting. Put it last, after a separator. */
  tone?: 'danger'
}

/** One action: onClick runs it (by pointer, Enter or Space) and the menu closes. */
export function MenubarItem({ icon, shortcut, keyshortcuts, tone, className, children, ...props }: MenubarItemProps) {
  const keys = shortcut === undefined ? [] : Array.isArray(shortcut) ? shortcut : [shortcut]
  return (
    <Menu.Item
      data-tone={tone}
      className={cx('vui-menu-item', className)}
      aria-keyshortcuts={keyshortcuts ?? (keys.length ? keys.join('+') : undefined)}
      {...props}>
      {icon && (
        <span className='vui-menu-icon' aria-hidden='true'>
          {icon}
        </span>
      )}
      {children}
      {keys.length > 0 && (
        <span className='vui-menu-shortcut' aria-hidden='true'>
          {keys.map((key) => (
            <Kbd key={key}>{key}</Kbd>
          ))}
        </span>
      )}
    </Menu.Item>
  )
}

/** A menu inside a menu: a MenubarSubTrigger and its MenubarSubContent. */
export const MenubarSub = Menu.SubmenuRoot
export type MenubarSubProps = ComponentProps<typeof MenubarSub>

export interface MenubarSubTriggerProps extends WithClassName<ComponentProps<typeof Menu.SubmenuTrigger>> {
  /** Decoration before the text; hidden from screen readers. */
  icon?: ReactNode
}

/** The item that opens a submenu: by hover, Enter, or the arrow key pointing at it. */
export function MenubarSubTrigger({ icon, className, children, ...props }: MenubarSubTriggerProps) {
  return (
    <Menu.SubmenuTrigger className={cx('vui-menu-item', className)} {...props}>
      {icon && (
        <span className='vui-menu-icon' aria-hidden='true'>
          {icon}
        </span>
      )}
      {children}
      <svg className='vui-menu-chevron' width='16' height='16' viewBox='0 0 16 16' aria-hidden='true'>
        <path d='M6 3.5 10.5 8 6 12.5' fill='none' stroke='currentColor' strokeWidth='1.6' strokeLinecap='round' strokeLinejoin='round' />
      </svg>
    </Menu.SubmenuTrigger>
  )
}

export type MenubarSubContentProps = DropdownMenuContentProps

/** The list of a submenu, beside its trigger. The arrow key pointing back, or Esc, closes it. */
export function MenubarSubContent({ sideOffset = 2, alignOffset = -5, ...props }: MenubarSubContentProps) {
  return <DropdownMenuContent sideOffset={sideOffset} alignOffset={alignOffset} {...props} />
}
