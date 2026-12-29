// What the browser keeps, as hooks: the collapsed sidebar, the chosen theme, the connection.
import { useSyncExternalStore } from 'react'

import { THEME_STORAGE_KEY, type Theme } from '@homielab/vui-react/vui'

export const reload = () => location.reload()

const SIDEBAR_KEY = 'vui-admin-sidebar'
const sidebarListeners = new Set<() => void>()
/** Holds the choice for this page only, when storage is off (private mode). */
let unsaved: boolean | null = null

function saved(key: string) {
  try {
    return localStorage.getItem(key)
  } catch {
    return null
  }
}

function setCollapsed(collapsed: boolean) {
  try {
    localStorage.setItem(SIDEBAR_KEY, collapsed ? 'collapsed' : 'open')
    unsaved = null
  } catch {
    unsaved = collapsed
  }
  for (const listener of sidebarListeners) listener()
}

function onSidebar(listener: () => void) {
  sidebarListeners.add(listener)
  return () => sidebarListeners.delete(listener)
}

export function useCollapsed() {
  const collapsed = useSyncExternalStore(onSidebar, () => unsaved ?? saved(SIDEBAR_KEY) === 'collapsed', () => false)
  return [collapsed, setCollapsed] as const
}

// setTheme() saves the choice, then writes <html data-theme>, also when the theme stays the same
function onTheme(listener: () => void) {
  const observer = new MutationObserver(listener)
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
  return () => observer.disconnect()
}

function themeChoice(): Theme | 'system' {
  const theme = saved(THEME_STORAGE_KEY)
  if (theme === 'light' || theme === 'dark') return theme
  return 'system'
}

/** What the user chose, not the theme in use: 'system' until they choose. */
export const useThemeChoice = () => useSyncExternalStore(onTheme, themeChoice, () => 'system' as const)

function onConnection(listener: () => void) {
  window.addEventListener('online', listener)
  window.addEventListener('offline', listener)
  return () => {
    window.removeEventListener('online', listener)
    window.removeEventListener('offline', listener)
  }
}

export const useOnline = () => useSyncExternalStore(onConnection, () => navigator.onLine, () => true)
