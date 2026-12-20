'use client'

import { useState, type ComponentProps, type ReactNode } from 'react'

import { Avatar } from '@/registry/vui/ui/avatar'
import { Button } from '@/registry/vui/ui/button'
import { Drawer, DrawerContent, DrawerTitle, DrawerTrigger } from '@/registry/vui/ui/drawer'
import { NavMenu, NavMenuItem } from '@/registry/vui/ui/nav-menu'
import { Navbar, NavbarBrand, NavbarEnd, NavbarStart, NavbarToggle } from '@/registry/vui/ui/navbar'

export interface AppShellLink {
  href: string
  label: string
  /** Decoration before the label, shown alone while the menu is collapsed. */
  icon?: ReactNode
  /** The page you are on. */
  current?: boolean
}

const icon = (d: string) => (
  <svg width='16' height='16' viewBox='0 0 16 16' aria-hidden='true'>
    <path d={d} fill='none' stroke='currentColor' strokeWidth='1.5' strokeLinecap='round' strokeLinejoin='round' />
  </svg>
)

const LINKS: AppShellLink[] = [
  { href: '#tong-quan', label: 'Tổng quan', icon: icon('M2.5 7.5 8 3l5.5 4.5V13h-3.5v-3h-4v3H2.5z'), current: true },
  { href: '#khoan-thu', label: 'Khoản thu', icon: icon('M3 3h10v10H3zM5.5 6h5M5.5 8.5h5M5.5 11h3') },
  { href: '#hoi-vien', label: 'Hội viên', icon: icon('M8 2.5v4M4 11V8.5h8V11M8 6.5v4.5M4 11v2.5M8 11v2.5M12 11v2.5') },
  { href: '#lich-le', label: 'Lịch lễ', icon: icon('M2.5 4h11v9.5h-11zM2.5 7h11M5.5 2.5v3M10.5 2.5v3') }
]

export interface AppShellProps extends ComponentProps<'div'> {
  /** The app's name, a link home in the bar and the title of the narrow-screen drawer. */
  brand?: string
  brandHref?: string
  links?: AppShellLink[]
  /** Screen-reader name of the side navigation. */
  navLabel?: string
  /** The end of the top bar: account, theme toggle. */
  end?: ReactNode
  /** Start with the side menu as icons only. */
  defaultCollapsed?: boolean
  /** The page: put its one <h1> here. */
  children?: ReactNode
}

/**
 * An app frame: a Navbar on top, a side NavMenu that folds to icons, the page in <main>.
 * Narrower than 36rem, the side menu hides and the bar's menu button opens it in a Drawer
 * (the frame is a `vui-navbar` container, so the side menu follows the bar's breakpoint).
 */
export function AppShell({
  brand = 'Đình Phú Mỹ',
  brandHref = '#',
  links = LINKS,
  navLabel = 'Mục lục',
  end = <Avatar name='Nguyễn Văn Bình' size='sm' />,
  defaultCollapsed = false,
  children,
  style,
  ...props
}: AppShellProps) {
  const [collapsed, setCollapsed] = useState(defaultCollapsed)
  const items = links.map((link) => (
    <NavMenuItem key={link.href} href={link.href} icon={link.icon} current={link.current}>
      {link.label}
    </NavMenuItem>
  ))
  return (
    <div
      style={{
        container: 'vui-navbar / inline-size',
        display: 'flex',
        flexDirection: 'column',
        minBlockSize: '100dvh',
        background: 'var(--vui-color-bg-canvas)',
        ...style
      }}
      {...props}>
      <Navbar>
        <NavbarStart>
          <Drawer>
            <DrawerTrigger render={<NavbarToggle label={navLabel} />} />
            <DrawerContent side='start'>
              <DrawerTitle>{brand}</DrawerTitle>
              <NavMenu label={navLabel}>
                <ul>{items}</ul>
              </NavMenu>
            </DrawerContent>
          </Drawer>
          <NavbarBrand href={brandHref}>{brand}</NavbarBrand>
        </NavbarStart>
        <NavbarEnd>{end}</NavbarEnd>
      </Navbar>
      <div style={{ display: 'flex', flex: 1, minBlockSize: 0 }}>
        {/* .vui-navbar-collapse hides it on narrow frames; its own display stays on the inner div */}
        <div className='vui-navbar-collapse' style={{ flex: 'none', borderInlineEnd: '1px solid var(--vui-color-border-default)' }}>
          <div style={{ position: 'sticky', insetBlockStart: 0, display: 'grid', gap: 'var(--vui-space-3)', padding: 'var(--vui-space-3)' }}>
            <NavMenu label={navLabel} collapsed={collapsed}>
              <ul>{items}</ul>
            </NavMenu>
            <Button
              variant='quiet'
              size='sm'
              icon={icon('M2.5 3h11v10h-11zM6.5 3v10')}
              aria-label='Thu gọn mục lục'
              aria-pressed={collapsed}
              onClick={() => setCollapsed(!collapsed)}
              style={{ justifySelf: 'start' }}
            />
          </div>
        </div>
        <main style={{ flex: 1, minInlineSize: 0, padding: 'var(--vui-space-5)' }}>
          {children ?? (
            <>
              <h1 style={{ margin: 0, fontFamily: 'var(--vui-font-family-display)', fontSize: 'var(--vui-font-size-heading)' }}>Tổng quan</h1>
              <p style={{ color: 'var(--vui-color-text-muted)' }}>Nội dung của trang đặt ở đây.</p>
            </>
          )}
        </main>
      </div>
    </div>
  )
}
