'use client'

import {
  createContext,
  useContext,
  useId,
  useState,
  type ComponentProps
} from 'react'

import { useVuiLocale } from '@/registry/vui/lib/locale'
import { sidebarText } from '@/registry/vui/lib/messages'
import { cx } from '@/registry/vui/lib/vui'
import { Button, type ButtonProps } from '@/registry/vui/ui/button'
import { PanelLeftIcon } from '@/registry/vui/ui/icons'
import { NavMenu, type NavMenuProps } from '@/registry/vui/ui/nav-menu'

const Context = createContext<{
  id?: string
  collapsed: boolean
  toggle: () => void
}>({ collapsed: false, toggle: () => {} })

/** Inside a Sidebar: whether it is a rail now, and a function that folds or opens it. */
export function useSidebar() {
  const { collapsed, toggle } = useContext(Context)
  return { collapsed, toggle }
}

export interface SidebarProps extends ComponentProps<'aside'> {
  /** A narrow rail of icons. Give it with onCollapsedChange to keep the state yourself, for example to remember it. */
  collapsed?: boolean
  /** The rail from the start, when the Sidebar keeps the state. */
  defaultCollapsed?: boolean
  onCollapsedChange?: (collapsed: boolean) => void
  /** end: a panel after the page, with its line on the other side. */
  side?: 'start' | 'end'
  /** Screen-reader name. Default 'Thanh bên' ('Sidebar' in English). */
  label?: string
}

/**
 * The panel beside the page: SidebarHeader, SidebarBody (it scrolls) and SidebarFooter. SidebarTrigger folds it to
 * a rail of icons. It takes the height of its parent; on a narrow screen put the same menu in a Drawer instead.
 */
export function Sidebar({
  collapsed,
  defaultCollapsed = false,
  onCollapsedChange,
  side = 'start',
  label,
  id,
  className,
  ...props
}: SidebarProps) {
  const words = sidebarText[useVuiLocale() ?? 'vi']
  const ownId = useId()
  const [own, setOwn] = useState(defaultCollapsed)
  const now = collapsed ?? own
  const toggle = () => {
    setOwn(!now)
    onCollapsedChange?.(!now)
  }
  return (
    <Context.Provider value={{ id: id ?? ownId, collapsed: now, toggle }}>
      <aside
        id={id ?? ownId}
        aria-label={label ?? words.sidebar}
        data-collapsed={now || undefined}
        data-side={side === 'end' ? 'end' : undefined}
        className={cx('vui-sidebar', className)}
        {...props}
      />
    </Context.Provider>
  )
}

/** The head: a logo, a SidebarTitle, the SidebarTrigger. */
export function SidebarHeader({ className, ...props }: ComponentProps<'div'>) {
  return <div className={cx('vui-sidebar-header', className)} {...props} />
}

/** The name of the app or the section. On a rail it stays for screen readers only. */
export function SidebarTitle({ className, ...props }: ComponentProps<'span'>) {
  return <span className={cx('vui-sidebar-title', className)} {...props} />
}

/** The middle, which scrolls when the menu is longer than the screen. */
export function SidebarBody({ className, ...props }: ComponentProps<'div'>) {
  return <div className={cx('vui-sidebar-body', className)} {...props} />
}

/** The foot, under a line: the account, the SidebarTrigger. */
export function SidebarFooter({ className, ...props }: ComponentProps<'div'>) {
  return <div className={cx('vui-sidebar-footer', className)} {...props} />
}

/** A NavMenu that folds with the Sidebar around it. */
export function SidebarNav(props: NavMenuProps) {
  return <NavMenu collapsed={useContext(Context).collapsed} {...props} />
}

export type SidebarTriggerProps = Omit<
  ButtonProps,
  'children' | 'aria-label'
> & {
  /** Screen-reader name. Default 'Thanh bên' ('Sidebar' in English); aria-expanded says whether it is open. */
  'aria-label'?: string
}

/** The button that folds the Sidebar to a rail and opens it again. It must be inside the Sidebar. */
export function SidebarTrigger({ onClick, ...props }: SidebarTriggerProps) {
  const words = sidebarText[useVuiLocale() ?? 'vi']
  const { id, collapsed, toggle } = useContext(Context)
  return (
    <Button
      variant='quiet'
      size='sm'
      icon={<PanelLeftIcon size={16} />}
      aria-label={words.sidebar}
      title={words.sidebar}
      aria-expanded={!collapsed}
      aria-controls={id}
      {...props}
      onClick={(event) => {
        onClick?.(event)
        if (!event.defaultPrevented) toggle()
      }}
    />
  )
}
