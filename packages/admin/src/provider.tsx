'use client'

import { createContext, useContext, useEffect, useLayoutEffect, useState, useSyncExternalStore, type ReactNode } from 'react'

import { VuiProvider, type VuiLocale } from '@homielab/vui-react/locale'
import { Toaster } from '@homielab/vui-react/toast'
import { followSystemTheme } from '@homielab/vui-react/vui'

import { ConfirmHost } from './confirm.js'
import type { AdminMenuGroup } from './menu.js'
import type { AdminCommand } from './quick-search.js'
import { isExternal, type AdminLinkProps, type AdminRouter } from './router.js'
import type { AdminAuth } from './session.js'

export interface AdminConfig {
  /** The app's name, in the top bar. */
  name: string
  /** A picture before the name; decoration, hidden from screen readers. */
  logo?: ReactNode
  /** Where the name leads. Default '/'. */
  homeHref?: string
  menu: AdminMenuGroup[]
  /** What the quick search (Ctrl+K, ⌘K) offers after the menu: places to go and things to do. */
  commands?: AdminCommand[]
  /** The language of the frame and of every Vietnam UI component inside. Default 'vi'. */
  locale?: VuiLocale
  /** The time zone useFormat() and DataTable write dates in: 'Asia/Ho_Chi_Minh'. Default: that of the device. */
  timeZone?: string
  /** Your router: `tanstackRouter` from '@homielab/vui-admin/tanstack-router', or your own. */
  router: AdminRouter
  /** Who may come in: `accessAuth()`, `passwordAuth()`, or your own. Without it, the frame shows to everyone. */
  auth?: AdminAuth
}

export interface AdminCrumb {
  label: string
  /** Leave out on the page you are on. */
  href?: string
}

const NO_CRUMBS: AdminCrumb[] = []

/** The crumbs of the page on screen: the page sets them, the frame above it draws them. */
function createTrail() {
  let crumbs = NO_CRUMBS
  const listeners = new Set<() => void>()
  const set = (next: AdminCrumb[]) => {
    crumbs = next
    for (const listener of listeners) listener()
  }
  return {
    get: () => crumbs,
    subscribe: (listener: () => void) => {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
    /** Returns a cleanup, which leaves alone the crumbs a later page has set. */
    show: (own: AdminCrumb[]) => {
      set(own)
      return () => {
        if (crumbs === own) set(NO_CRUMBS)
      }
    }
  }
}

interface Admin {
  config: AdminConfig
  trail: ReturnType<typeof createTrail>
}

const AdminContext = createContext<Admin | null>(null)

/** Null outside the provider: the error page may stand in for the whole app. */
export const useMaybeAdmin = () => useContext(AdminContext)

export function useAdmin() {
  const admin = useMaybeAdmin()
  if (!admin) throw new Error('@homielab/vui-admin: put <AdminProvider> around the app, inside the router')
  return admin
}

export interface AdminProviderProps {
  /** May change while the app runs, e.g. a badge in the menu. */
  config: AdminConfig
  children?: ReactNode
}

/** Holds the config of the admin app, its toasts and useConfirm(). Put it once around the app, inside your router. */
export function AdminProvider({ config, children }: AdminProviderProps) {
  const [trail] = useState(createTrail)
  // Before the first paint, for a page without the theme script in its <head>
  useLayoutEffect(() => followSystemTheme(), [])
  return (
    <AdminContext.Provider value={{ config, trail }}>
      <VuiProvider locale={config.locale ?? 'vi'}>
        <ConfirmHost>{children}</ConfirmHost>
        <Toaster />
      </VuiProvider>
    </AdminContext.Provider>
  )
}

/**
 * What comes after the menu item in the breadcrumb while this page is open:
 * useBreadcrumb([{ label: 'Order 1042' }]).
 */
export function useBreadcrumb(crumbs: AdminCrumb[]) {
  const { trail } = useAdmin()
  // By value: a page writes the list anew on every render
  const value = JSON.stringify(crumbs)
  useEffect(() => trail.show(JSON.parse(value) as AdminCrumb[]), [trail, value])
}

export function useCrumbs() {
  const { trail } = useAdmin()
  return useSyncExternalStore(trail.subscribe, trail.get, () => NO_CRUMBS)
}

/** A link through the app's router; a plain one for other sites and outside the provider. */
export function AppLink(props: AdminLinkProps) {
  const Link = useMaybeAdmin()?.config.router.Link
  return Link && !isExternal(props.href) ? <Link {...props} /> : <a {...props} />
}
