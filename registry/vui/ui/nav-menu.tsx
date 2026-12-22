'use client'

import { mergeProps } from '@base-ui/react/merge-props'
import { useRender } from '@base-ui/react/use-render'
import { createContext, useContext, useId, type ComponentProps, type ReactNode } from 'react'

import { useVuiLocale } from '@/registry/vui/lib/locale'
import { navText } from '@/registry/vui/lib/messages'
import { cx } from '@/registry/vui/lib/vui'

/** Whether the menu around an item is collapsed. */
const Collapsed = createContext(false)
/** The label as a tooltip while only an icon or a letter shows. */
const tip = (collapsed: boolean, label: ReactNode) => (collapsed && (typeof label === 'string' || typeof label === 'number') ? String(label) : undefined)

export interface NavMenuProps extends ComponentProps<'nav'> {
  /** Screen-reader name of the navigation. Default 'Mục lục' ('Contents' in English). */
  label?: string
  /** Icons only, a narrow rail; the labels stay for screen readers and become the items' `title`. An item without an icon shows its first letter. */
  collapsed?: boolean
}

/** A sidebar of links: NavMenuGroup lists of NavMenuItem and NavMenuSub. Not a dropdown: no role="menu". */
export function NavMenu({ label, collapsed = false, className, ...props }: NavMenuProps) {
  const words = navText[useVuiLocale() ?? 'vi']
  return (
    <Collapsed.Provider value={collapsed}>
      <nav aria-label={label ?? words.contents} data-collapsed={collapsed || undefined} className={cx('vui-nav-menu', className)} {...props} />
    </Collapsed.Provider>
  )
}

export interface NavMenuGroupProps extends Omit<ComponentProps<'ul'>, 'title'> {
  /** A title above the list; it names the list for screen readers. */
  title?: ReactNode
}

/** A list of items, with an optional title. */
export function NavMenuGroup({ title, children, ...props }: NavMenuGroupProps) {
  const id = useId()
  if (title == null) return <ul {...props}>{children}</ul>
  return (
    <div>
      <p className='vui-nav-menu-title' id={id}>
        {title}
      </p>
      <ul aria-labelledby={id} {...props}>
        {children}
      </ul>
    </div>
  )
}

export interface NavMenuItemProps extends useRender.ComponentProps<'a'> {
  /** Decoration before the label; hidden from screen readers. Without one, a collapsed menu shows the first letter of the label. */
  icon?: ReactNode
  /** The page you are on: sets aria-current="page". */
  current?: boolean
}

/** One link, in its own <li>. Your router's link goes in render: <NavMenuItem render={<NextLink href='/' />}>. */
export function NavMenuItem({ render, icon, current = false, className, children, ...props }: NavMenuItemProps) {
  const collapsed = useContext(Collapsed)
  const link = useRender({
    defaultTagName: 'a',
    render,
    props: mergeProps<'a'>(
      {
        className: cx('vui-nav-menu-item', typeof className === 'string' && className),
        'aria-current': current ? 'page' : undefined,
        title: tip(collapsed, children),
        children: (
          <>
            {icon && (
              <span className='vui-nav-menu-icon' aria-hidden='true'>
                {icon}
              </span>
            )}
            <span className='vui-nav-menu-label'>{children}</span>
          </>
        )
      },
      props
    )
  })
  return <li>{link}</li>
}

export interface NavMenuSubProps extends Omit<ComponentProps<'details'>, 'title'> {
  /** The text of the row that opens it. */
  label: ReactNode
  /** Decoration before the label; hidden from screen readers. */
  icon?: ReactNode
}

/** Sub-items that open and close (a native <details>: Enter and Space toggle). Pass open to start it open. */
export function NavMenuSub({ label, icon, className, children, ...props }: NavMenuSubProps) {
  const collapsed = useContext(Collapsed)
  return (
    <li>
      <details className={cx('vui-nav-menu-sub', className)} {...props}>
        <summary className='vui-nav-menu-item' title={tip(collapsed, label)}>
          {icon && (
            <span className='vui-nav-menu-icon' aria-hidden='true'>
              {icon}
            </span>
          )}
          <span className='vui-nav-menu-label'>{label}</span>
        </summary>
        <ul>{children}</ul>
      </details>
    </li>
  )
}
