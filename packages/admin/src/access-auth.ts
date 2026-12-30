import { createApi, userFrom, type UserOptions } from './api.js'
import type { AdminAuth } from './session.js'

export interface AccessAuthOptions extends UserOptions {
  /**
   * Where Access goes after signing out: a full address on a domain of the same Access account.
   * Default: the page of Access itself.
   */
  returnTo?: string
}

/**
 * Cloudflare Access in front of the app: it shows its own sign-in page before the app loads, so
 * there is no login here. Signing out ends the session in every app behind the same Access.
 */
export function accessAuth({ user, toUser, returnTo, headers: more, ...options }: AccessAuthOptions): AdminAuth {
  // Whatever X-Requested-With your API wants, Access must see this one here to answer 401
  const headers = () => {
    const all = new Headers(more?.())
    all.set('X-Requested-With', 'XMLHttpRequest')
    return all
  }
  return {
    getUser: userFrom(createApi({ ...options, headers }), { user, toUser }),
    logout: () => location.assign(`/cdn-cgi/access/logout${returnTo ? `?returnTo=${encodeURIComponent(returnTo)}` : ''}`)
  }
}
