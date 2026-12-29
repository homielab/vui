'use client'

import { Link, useLocation, useRouter, type ErrorComponentProps, type LinkProps } from '@tanstack/react-router'

import { ErrorPage } from './pages.js'
import type { AdminLinkProps, AdminRouter } from './router.js'

/** TanStack Router for the frame. Put AdminProvider in the component of the root route. */
export const tanstackRouter: AdminRouter = {
  Link: function AdminLink({ href, ...props }: AdminLinkProps) {
    // The router reads `href` with its query and hash; its types only know `to`, for the routes of
    // one app. exact: by default a link to '/' says aria-current="page" on every page.
    const target = { href } as unknown as LinkProps
    return <Link {...target} activeOptions={{ exact: true }} activeProps={{}} {...props} />
  },
  usePathname: () => useLocation({ select: (location) => location.pathname }),
  useNavigate: () => {
    const router = useRouter()
    return (href) => void router.navigate({ href })
  }
}

/** For defaultErrorComponent: ErrorPage, whose retry also runs the route's loader again. */
export function RouteErrorPage({ error }: Pick<ErrorComponentProps, 'error'>) {
  const router = useRouter()
  return <ErrorPage error={error} reset={() => void router.invalidate()} />
}
