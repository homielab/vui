import type { ComponentProps, ComponentType } from 'react'

export interface AdminLinkProps extends ComponentProps<'a'> {
  /** A path of the app, with its query and hash if any: '/orders?status=new'. */
  href: string
}

/**
 * All the frame knows about your router. Define it once, outside any component: `usePathname`
 * and `useNavigate` are hooks, called on every render.
 */
export interface AdminRouter {
  /** Your router's link. It passes its other props (ref included) to the <a>. */
  Link: ComponentType<AdminLinkProps>
  /** The path you are on, without the query, the hash or the base path. */
  usePathname: () => string
  /** A function that goes to a path. */
  useNavigate: () => (href: string) => void
}

/** Whether a link leaves the app, so the router has no part in it. */
export const isExternal = (href: string) => /^([a-z][a-z\d+.-]*:|\/\/)/i.test(href)
