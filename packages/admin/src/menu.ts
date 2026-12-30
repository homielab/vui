import type { ReactNode } from 'react'

import { isExternal } from './router.js'

export interface AdminMenuBadge {
  /** Nothing shows at 0. */
  count: number
  /** Read by screen readers in place of the number: '3 orders to confirm'. */
  label: string
}

export interface AdminMenuItem {
  /** A path of the app, or a full address elsewhere. */
  href: string
  label: string
  /** Shown alone while the sidebar is collapsed; without one, the first letter of the label is. */
  icon?: ReactNode
  badge?: AdminMenuBadge
  /**
   * What a right click, a long press or Shift+F10 on the item opens: ContextMenuItem and its kin from
   * `@homielab/vui-react/context-menu`. It takes the place of the browser's own menu ("Open in a new tab"),
   * and few people find it: everything in it needs another way too.
   */
  contextMenu?: ReactNode
}

export interface AdminMenuGroup {
  /** The title above the items. Leave it out for the first few, always at hand. */
  label?: string
  items: AdminMenuItem[]
}

/** A path to compare: no query or hash, no slash at the end, letters decoded. */
function plain(href: string) {
  const path = href.replace(/[?#].*$/, '').replace(/\/+$/, '') || '/'
  try {
    return decodeURI(path)
  } catch {
    return path
  }
}

export interface MenuMatch {
  group: AdminMenuGroup
  item: AdminMenuItem
  /** The page of the item itself, not one under it. */
  exact: boolean
}

/** The item a path belongs to: its own page, else the nearest one above it. '/' has only its own. */
export function matchMenu(menu: AdminMenuGroup[], pathname: string): MenuMatch | null {
  const path = plain(pathname)
  let best: MenuMatch | null = null
  let length = -1
  for (const group of menu) {
    for (const item of group.items) {
      if (isExternal(item.href)) continue
      const own = plain(item.href)
      const exact = own === path
      if (!exact && (own === '/' || !path.startsWith(`${own}/`))) continue
      if (own.length <= length) continue
      best = { group, item, exact }
      length = own.length
    }
  }
  return best
}
