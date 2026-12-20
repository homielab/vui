'use client'

import { useState, type ComponentProps, type ReactNode } from 'react'

import { buttonProps } from '@/registry/vui/lib/vui'
import { Drawer, DrawerContent, DrawerTitle, DrawerTrigger } from '@/registry/vui/ui/drawer'
import { NavMenu, NavMenuItem } from '@/registry/vui/ui/nav-menu'
import { Navbar, NavbarBrand, NavbarCenter, NavbarEnd, NavbarLink, NavbarStart, NavbarToggle } from '@/registry/vui/ui/navbar'

import { Cta } from './cta'
import { Features } from './features'
import { Footer } from './footer'
import { Hero } from './hero'
import { Pricing } from './pricing'
import { Testimonials } from './testimonials'

export interface LandingLink {
  href: string
  label: string
}

export interface LandingProps extends ComponentProps<'div'> {
  brand?: ReactNode
  brandHref?: string
  /** Links of the bar; on a phone they open in a Drawer. In-page anchors by default. */
  links?: LandingLink[]
  /** The end of the bar. */
  end?: ReactNode
  /** Names the bar's navigation and the drawer's menu. */
  navLabel?: string
  /** The sections between Hero and Footer. Default: Features, Testimonials, Pricing, Cta. */
  children?: ReactNode
}

const LINKS: LandingLink[] = [
  { href: '#tinh-nang', label: 'Tính năng' },
  { href: '#cam-nhan', label: 'Cảm nhận' },
  { href: '#bang-gia', label: 'Bảng giá' }
]

// Anchored sections stop below the sticky bar.
const anchor = { scrollMarginBlockStart: 'var(--vui-space-8)' }

const band = { boxSizing: 'border-box', inlineSize: '100%', maxInlineSize: '72rem', marginInline: 'auto', paddingInline: 'var(--vui-space-5)' } as const

/**
 * A whole landing page: Navbar, Hero (the one h1 and the one lotus), Features, Testimonials,
 * Pricing, a call to act, Footer. Section titles are h2, their points h3.
 */
export function Landing({
  brand = 'Gia phả họ Vạn',
  brandHref = '/',
  links = LINKS,
  end = (
    <a {...buttonProps({ variant: 'secondary', size: 'sm' })} href='#'>
      Đăng nhập
    </a>
  ),
  navLabel = 'Chính',
  style,
  children,
  ...props
}: LandingProps) {
  const [open, setOpen] = useState(false)
  return (
    <div style={{ display: 'flex', flexDirection: 'column', minBlockSize: '100dvh', background: 'var(--vui-color-bg-canvas)', ...style }} {...props}>
      <Navbar style={{ position: 'sticky', insetBlockStart: 0, zIndex: 'var(--vui-layer-raised)' }}>
        <NavbarStart>
          <Drawer open={open} onOpenChange={setOpen}>
            <DrawerTrigger render={<NavbarToggle />} />
            <DrawerContent side='start'>
              <DrawerTitle>{brand}</DrawerTitle>
              <NavMenu label={navLabel}>
                {links.map((link) => (
                  <NavMenuItem key={link.href} href={link.href} onClick={() => setOpen(false)}>
                    {link.label}
                  </NavMenuItem>
                ))}
              </NavMenu>
            </DrawerContent>
          </Drawer>
          <NavbarBrand href={brandHref}>{brand}</NavbarBrand>
        </NavbarStart>
        <NavbarCenter label={navLabel}>
          {links.map((link) => (
            <NavbarLink key={link.href} href={link.href}>
              {link.label}
            </NavbarLink>
          ))}
        </NavbarCenter>
        <NavbarEnd>{end}</NavbarEnd>
      </Navbar>
      <main style={{ flex: 1, display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 'var(--vui-space-8)', paddingBlock: 'var(--vui-space-6) var(--vui-space-8)' }}>
        <div style={band}>
          <Hero />
        </div>
        {children ?? (
          <>
            <div style={band}>
              <Features id='tinh-nang' style={anchor} />
            </div>
            <div style={band}>
              <Testimonials id='cam-nhan' style={anchor} />
            </div>
            <div style={band}>
              <Pricing id='bang-gia' style={anchor} />
            </div>
            <div style={band}>
              <Cta />
            </div>
          </>
        )}
      </main>
      <div style={band}>
        <Footer />
      </div>
    </div>
  )
}
