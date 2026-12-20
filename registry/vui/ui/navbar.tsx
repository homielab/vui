'use client'

import { mergeProps } from '@base-ui/react/merge-props'
import { useRender } from '@base-ui/react/use-render'
import type { ComponentProps } from 'react'

import { cx } from '@/registry/vui/lib/vui'

export type NavbarProps = ComponentProps<'header'>

/**
 * The bar across the top of the page, a <header>. Put NavbarStart, NavbarCenter and
 * NavbarEnd inside. Below 36rem of its own width, NavbarCenter (and anything with
 * .vui-navbar-collapse) hides and NavbarToggle shows: let it open a Drawer with the links.
 */
export function Navbar({ className, ...props }: NavbarProps) {
  return <header className={cx('vui-navbar', className)} {...props} />
}

export type NavbarStartProps = ComponentProps<'div'>

/** The start: NavbarToggle, then the brand. */
export function NavbarStart({ className, ...props }: NavbarStartProps) {
  return <div className={cx('vui-navbar-start', className)} {...props} />
}

export interface NavbarCenterProps extends ComponentProps<'nav'> {
  /** Screen-reader name of the navigation. */
  label?: string
}

/** The main links, a <nav> holding a list of NavbarLink. Hidden on narrow bars. */
export function NavbarCenter({ label = 'Chính', className, children, ...props }: NavbarCenterProps) {
  return (
    <nav aria-label={label} className={cx('vui-navbar-center vui-navbar-collapse', className)} {...props}>
      <ul className='vui-navbar-links'>{children}</ul>
    </nav>
  )
}

export type NavbarEndProps = ComponentProps<'div'>

/** The end: search, account, theme toggle. */
export function NavbarEnd({ className, ...props }: NavbarEndProps) {
  return <div className={cx('vui-navbar-end', className)} {...props} />
}

export interface NavbarBrandProps extends useRender.ComponentProps<'a'> {}

/** The name or logo, a link home. Your router's link goes in render. */
export function NavbarBrand({ render, className, ...props }: NavbarBrandProps) {
  return useRender({
    defaultTagName: 'a',
    render,
    props: mergeProps<'a'>({ className: cx('vui-navbar-brand', typeof className === 'string' && className) }, props)
  })
}

export interface NavbarLinkProps extends useRender.ComponentProps<'a'> {
  /** The page you are on: sets aria-current="page" and draws the roof line. */
  current?: boolean
}

/** One link in NavbarCenter, in its own <li>. Your router's link goes in render. */
export function NavbarLink({ render, current = false, className, ...props }: NavbarLinkProps) {
  const link = useRender({
    defaultTagName: 'a',
    render,
    props: mergeProps<'a'>(
      { className: cx('vui-navbar-link', typeof className === 'string' && className), 'aria-current': current ? 'page' : undefined },
      props
    )
  })
  return <li>{link}</li>
}

export interface NavbarToggleProps extends ComponentProps<'button'> {
  /** Screen-reader name. */
  label?: string
}

/**
 * The menu button, shown only on narrow bars. Open a Drawer with it:
 * <Drawer><DrawerTrigger render={<NavbarToggle />} /><DrawerContent side='start'>…</DrawerContent></Drawer>.
 */
export function NavbarToggle({ label = 'Mở menu', className, children, ...props }: NavbarToggleProps) {
  return (
    <button
      type='button'
      aria-label={label}
      className={cx('vui-btn vui-navbar-toggle', className)}
      data-variant='quiet'
      data-icon
      {...props}>
      {children ?? (
        <svg width='18' height='18' viewBox='0 0 18 18' aria-hidden='true'>
          <path d='M3 5h12M3 9h12M3 13h12' stroke='currentColor' strokeWidth='1.8' strokeLinecap='round' />
        </svg>
      )}
    </button>
  )
}
