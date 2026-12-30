'use client'

import { useState, type ReactNode } from 'react'

import { Alert } from '@homielab/vui-react/alert'
import { Badge } from '@homielab/vui-react/badge'
import { Breadcrumb } from '@homielab/vui-react/breadcrumb'
import { Button } from '@homielab/vui-react/button'
import { ContextMenu, ContextMenuContent, ContextMenuTrigger } from '@homielab/vui-react/context-menu'
import { Drawer, DrawerContent, DrawerTitle, DrawerTrigger } from '@homielab/vui-react/drawer'
import { PanelLeftIcon } from '@homielab/vui-react/icons'
import { NavMenu, NavMenuGroup, NavMenuItem } from '@homielab/vui-react/nav-menu'
import { Navbar, NavbarBrand, NavbarEnd, NavbarStart, NavbarToggle } from '@homielab/vui-react/navbar'
import { SkipLink } from '@homielab/vui-react/skip-link'

import { useCollapsed, useOnline } from './browser.js'
import { AuthGuard, SessionNotices, UserMenu } from './guard.js'
import { matchMenu, type AdminMenuItem, type MenuMatch } from './menu.js'
import { useWords } from './messages.js'
import { AdminErrorBoundary } from './pages.js'
import { AppLink, useAdmin, useCrumbs } from './provider.js'
import { QuickSearch } from './quick-search.js'
import { ThemeMenu } from './theme-menu.js'

/** The height of a Navbar: the sidebar sticks under it. */
const BAR = '56px'
/** The id of <main>, where the skip link leads. */
const CONTENT = 'vui-admin-content'

function MenuItem({ item, match, collapsed, onSelect }: { item: AdminMenuItem; match: MenuMatch | null; collapsed: boolean; onSelect?: () => void }) {
  const { label, icon, badge, contextMenu } = item
  const current = match?.item === item
  const count = badge && badge.count > 0 ? badge : null
  const link = <AppLink href={item.href} />
  const entry = (
    <NavMenuItem
      render={contextMenu ? <ContextMenuTrigger render={link} /> : link}
      current={current && match.exact}
      // On a page under the item: marked, but it is not the page itself
      {...(current && !match.exact && { 'aria-current': 'true' as const })}
      title={collapsed ? label : undefined}
      icon={collapsed && count && icon ? <Badge dot label=''>{icon}</Badge> : icon}
      onClick={onSelect}>
      {!count ? (
        label
      ) : collapsed ? (
        <>
          {label}
          <span className='vui-sr-only'>, {count.label}</span>
        </>
      ) : (
        <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 'var(--vui-space-2)' }}>
          {label}
          <Badge count={count.count} label={count.label} />
        </span>
      )}
    </NavMenuItem>
  )
  if (!contextMenu) return entry
  return (
    <ContextMenu>
      {entry}
      <ContextMenuContent>{contextMenu}</ContextMenuContent>
    </ContextMenu>
  )
}

function Menu({ match, collapsed = false, onSelect }: { match: MenuMatch | null; collapsed?: boolean; onSelect?: () => void }) {
  const { config } = useAdmin()
  const words = useWords()
  return (
    <NavMenu label={words.menu} collapsed={collapsed}>
      {config.menu.map((group, i) => (
        <NavMenuGroup key={i} title={group.label}>
          {group.items.map((item) => (
            <MenuItem key={item.href} item={item} match={match} collapsed={collapsed} onSelect={onSelect} />
          ))}
        </NavMenuGroup>
      ))}
    </NavMenu>
  )
}

/** Group / menu item / what the page adds. The page itself alone would only repeat its title. */
function Trail({ match }: { match: MenuMatch | null }) {
  const crumbs = useCrumbs()
  const items = [
    // A group of the same name as its item would only say it twice
    ...(match?.group.label && match.group.label !== match.item.label ? [{ label: match.group.label }] : []),
    ...(match ? [{ label: match.item.label, href: match.item.href, current: match.exact }] : []),
    ...crumbs
  ]
  // On a page under the item that adds nothing, the item is the way back to the list
  const way = match && !match.exact
  if (items.length < (way ? 1 : 2)) return null
  return <Breadcrumb items={items} render={(props) => <AppLink {...props} />} />
}

export interface AdminShellProps {
  /** The end of the top bar. Default: UserMenu, when the config has auth. */
  userMenu?: ReactNode
  /** Before the quick search and the theme and user menus: a link to the help. */
  actions?: ReactNode
  /** The page: your router's outlet. Each page has its own <h1>. */
  children?: ReactNode
}

/**
 * The frame of the admin app: a top bar, a sidebar that folds to icons, the breadcrumb and the
 * page in <main>. Narrower than 36rem, the sidebar gives way to a drawer. With auth in the
 * config, nothing of it shows until someone is signed in.
 */
export function AdminShell(props: AdminShellProps) {
  return (
    <AuthGuard>
      <SkipLink href={`#${CONTENT}`} />
      <Frame {...props} />
    </AuthGuard>
  )
}

function Frame({ userMenu = <UserMenu />, actions, children }: AdminShellProps) {
  const { config } = useAdmin()
  const words = useWords()
  const pathname = config.router.usePathname()
  const online = useOnline()
  const [collapsed, setCollapsed] = useCollapsed()
  const [drawerOpen, setDrawerOpen] = useState(false)
  const match = matchMenu(config.menu, pathname)
  return (
    // The frame is a `vui-navbar` container, so the sidebar hides at the bar's own breakpoint
    <div
      style={{
        container: 'vui-navbar / inline-size',
        display: 'flex',
        flexDirection: 'column',
        minBlockSize: '100dvh',
        background: 'var(--vui-color-bg-canvas)'
      }}>
      <Navbar style={{ position: 'sticky', insetBlockStart: 0, zIndex: 'var(--vui-layer-raised)' }}>
        <NavbarStart>
          <Drawer open={drawerOpen} onOpenChange={setDrawerOpen}>
            <DrawerTrigger render={<NavbarToggle label={words.openMenu} />} />
            <DrawerContent side='start'>
              <DrawerTitle>{config.name}</DrawerTitle>
              <Menu match={match} onSelect={() => setDrawerOpen(false)} />
            </DrawerContent>
          </Drawer>
          <NavbarBrand render={<AppLink href={config.homeHref ?? '/'} />}>
            {config.logo && (
              <span aria-hidden='true' style={{ display: 'inline-flex' }}>
                {config.logo}
              </span>
            )}
            <span>{config.name}</span>
          </NavbarBrand>
        </NavbarStart>
        {/* No centre here: a long name gets the room the end leaves */}
        <NavbarEnd style={{ flex: 'none' }}>
          {actions}
          <QuickSearch />
          <ThemeMenu />
          {userMenu}
        </NavbarEnd>
      </Navbar>
      <div style={{ display: 'flex', flex: 1, minBlockSize: 0 }}>
        {/* .vui-navbar-collapse hides it on narrow frames; its own display stays on the inner div */}
        <div
          className='vui-navbar-collapse'
          style={{ flex: 'none', background: 'var(--vui-color-bg-raised)', borderInlineEnd: '1px solid var(--vui-color-border-default)' }}>
          <div
            style={{
              position: 'sticky',
              insetBlockStart: BAR,
              boxSizing: 'border-box',
              display: 'flex',
              flexDirection: 'column',
              blockSize: `calc(100dvh - ${BAR})`,
              minInlineSize: collapsed ? undefined : '15rem'
            }}>
            <div style={{ flex: 1, minBlockSize: 0, overflowY: 'auto', padding: 'var(--vui-space-3)' }}>
              <Menu match={match} collapsed={collapsed} />
            </div>
            <div style={{ padding: 'var(--vui-space-3)', borderBlockStart: '1px solid var(--vui-color-border-default)' }}>
              <Button
                variant='quiet'
                size='sm'
                icon={<PanelLeftIcon size={16} />}
                aria-label={words.collapse}
                aria-pressed={collapsed}
                title={words.collapse}
                onClick={() => setCollapsed(!collapsed)}
              />
            </div>
          </div>
        </div>
        <div
          style={{
            flex: 1,
            minInlineSize: 0,
            display: 'flex',
            flexDirection: 'column',
            gap: 'var(--vui-space-4)',
            padding: 'var(--vui-space-5)'
          }}>
          {!online && (
            <Alert tone='accent' live title={words.offlineTitle}>
              {words.offlineNotice}
            </Alert>
          )}
          <SessionNotices />
          <Trail match={match} />
          <main
            id={CONTENT}
            tabIndex={-1}
            aria-label={words.content}
            // Scrolled to, it stops under the sticky bar
            style={{ flex: 1, minInlineSize: 0, scrollMarginBlockStart: `calc(${BAR} + var(--vui-space-5))` }}>
            <AdminErrorBoundary resetKey={pathname}>{children}</AdminErrorBoundary>
          </main>
        </div>
      </div>
    </div>
  )
}
