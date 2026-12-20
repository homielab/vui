'use client'

import { mergeProps } from '@base-ui/react/merge-props'
import { useRender } from '@base-ui/react/use-render'
import { createContext, useContext, useId, useRef, useState, type ComponentProps, type ReactNode } from 'react'

import { cx } from '@/registry/vui/lib/vui'

const CloseContext = createContext<() => void>(() => {})

export interface MegamenuProps extends Omit<ComponentProps<'div'>, 'title'> {
  /** The words on the button in the Navbar. */
  title: ReactNode
  open?: boolean
  onOpenChange?: (open: boolean) => void
  /** For the button; className goes to the panel. */
  triggerClassName?: string
  /** Other props of the button: data-*, aria-label, onClick, ref… It keeps its own type, popoverTarget, aria-expanded and aria-controls. */
  triggerProps?: Omit<ComponentProps<'button'>, 'type' | 'popoverTarget' | 'aria-expanded' | 'aria-controls' | 'children'>
}

/**
 * One item of NavbarCenter that opens a wide panel of links in columns (MegamenuGroup).
 * A disclosure, not a menu: Enter / Space opens, Tab walks the links, Esc closes and gives
 * focus back to the button. Following a link closes it.
 */
export function Megamenu({ title, open, onOpenChange, triggerClassName, triggerProps, className, children, ...props }: MegamenuProps) {
  const id = useId()
  const panel = useRef<HTMLDivElement>(null)
  const [shown, setShown] = useState(false)
  // open (controlled) is applied to the native popover after render
  const sync = (node: HTMLDivElement | null) => {
    panel.current = node
    if (!node || open === undefined || !node.isConnected) return
    try {
      if (open !== node.matches(':popover-open')) node.togglePopover(open)
    } catch {
      // no popover support: the panel stays as the attribute leaves it
    }
  }
  return (
    <li>
      <button
        {...triggerProps}
        type='button'
        popoverTarget={id}
        aria-expanded={open ?? shown}
        aria-controls={id}
        className={cx('vui-navbar-link vui-megamenu-trigger', triggerClassName, triggerProps?.className)}>
        {title}
        <svg className='vui-megamenu-chevron' viewBox='0 0 12 12' aria-hidden='true'>
          <path d='m2.5 4.5 3.5 3.5 3.5-3.5' fill='none' stroke='currentColor' strokeWidth='1.6' strokeLinecap='round' strokeLinejoin='round' />
        </svg>
      </button>
      <div
        ref={sync}
        id={id}
        popover='auto'
        className={cx('vui-megamenu', className)}
        {...props}
        onToggle={(event) => {
          props.onToggle?.(event)
          const next = (event as unknown as { newState: string }).newState === 'open'
          setShown(next)
          onOpenChange?.(next)
        }}>
        <CloseContext.Provider value={() => panel.current?.hidePopover?.()}>{children}</CloseContext.Provider>
      </div>
    </li>
  )
}

export interface MegamenuGroupProps extends Omit<ComponentProps<'div'>, 'title'> {
  /** Names the column and its list. */
  title: ReactNode
}

/** One column: a title and its list of MegamenuLink. */
export function MegamenuGroup({ title, className, children, ...props }: MegamenuGroupProps) {
  const id = useId()
  return (
    <div className={cx('vui-megamenu-group', className)} {...props}>
      <p className='vui-megamenu-title' id={id}>
        {title}
      </p>
      <ul aria-labelledby={id}>{children}</ul>
    </div>
  )
}

export interface MegamenuLinkProps extends useRender.ComponentProps<'a'> {
  /** A line under the name: what is behind the link. */
  description?: ReactNode
  /** The page you are on: aria-current="page". */
  current?: boolean
}

/** One link, in its own <li>; children are its name. Your router's link goes in render. */
export function MegamenuLink({ description, current = false, render, className, children, ...props }: MegamenuLinkProps) {
  const close = useContext(CloseContext)
  const link = useRender({
    defaultTagName: 'a',
    render,
    props: mergeProps<'a'>(
      {
        className: cx('vui-megamenu-link', typeof className === 'string' && className),
        'aria-current': current ? 'page' : undefined,
        onClick: close
      },
      props,
      {
        children: (
          <>
            <span className='vui-megamenu-label'>{children}</span>
            {description != null && <span className='vui-megamenu-text'>{description}</span>}
          </>
        )
      }
    )
  })
  return <li>{link}</li>
}
