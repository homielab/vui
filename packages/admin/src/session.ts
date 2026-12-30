// Who is signed in: one store per auth adapter, read by the frame and told by createApi().
import { useSyncExternalStore, type ComponentType } from 'react'

export interface AdminUser {
  name?: string
  email?: string
  /** The address of a photo; without one, the initials show. */
  picture?: string
}

/** How the app knows who is signed in. Create it once, outside any component. */
export interface AdminAuth {
  /** Null when nobody is signed in. Throws when it cannot tell: no connection, a server error. */
  getUser: () => Promise<AdminUser | null>
  /** The screen shown while nobody is signed in. Without one, the frame offers to reload the page. */
  login?: ComponentType
  /** Ends the session, then leaves the page or reloads it. Throws when the session is still open. */
  logout: () => void | Promise<void>
  /**
   * Called once, when the API answers 401 while someone is signed in: forget what you keep of them.
   * The frame itself says that the session has ended and offers to reload.
   */
  onExpired?: () => void
}

export interface SessionState {
  /** expired: the page is still open, but the server no longer accepts the session. */
  status: 'loading' | 'in' | 'out' | 'expired' | 'failed'
  user: AdminUser | null
  /** Why getUser() failed. */
  error?: unknown
  signOutFailed?: boolean
}

const LOADING: SessionState = { status: 'loading', user: null }

function createSession(auth: AdminAuth) {
  let state = LOADING
  let asked = false
  let checking = false
  const listeners = new Set<() => void>()
  const set = (next: SessionState) => {
    state = next
    for (const listener of listeners) listener()
  }
  /** Several requests may fail together: only the first counts. */
  const expire = () => {
    if (state.status !== 'in') return
    set({ status: 'expired', user: state.user })
    auth.onExpired?.()
  }
  return {
    get: () => state,
    subscribe: (listener: () => void) => {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
    /** Asks once per page load: signing in and out both load the page again. */
    load: async () => {
      if (asked) return
      asked = true
      try {
        const user = await auth.getUser()
        set({ status: user ? 'in' : 'out', user })
      } catch (error) {
        set({ status: 'failed', user: null, error })
      }
    },
    expire,
    /** Asks again who is there, for a failure that does not say; one question at a time. */
    check: async () => {
      if (checking || state.status !== 'in') return
      checking = true
      try {
        if (!(await auth.getUser())) expire()
      } catch {
        // Still not known: the session stays as it is
      } finally {
        checking = false
      }
    },
    signOut: async () => {
      set({ ...state, signOutFailed: false })
      try {
        await auth.logout()
      } catch {
        set({ ...state, signOutFailed: true })
      }
    }
  }
}

export type Session = ReturnType<typeof createSession>

const sessions = new WeakMap<AdminAuth, Session>()

export function sessionOf(auth: AdminAuth): Session {
  const known = sessions.get(auth)
  if (known) return known
  const session = createSession(auth)
  sessions.set(auth, session)
  return session
}

/**
 * Tells the frame that the session has ended, from an API client of your own: call it on a 401.
 * createApi() does it by itself.
 */
export const expireSession = (auth: AdminAuth) => sessionOf(auth).expire()

/**
 * Asks getUser() again and ends the session when nobody is signed in: for an API client of your
 * own, on a failure without an answer. Cloudflare Access may redirect a request to its sign-in
 * page, which the browser reports as a network error. createApi() does it by itself.
 */
export const checkSession = (auth: AdminAuth) => sessionOf(auth).check()

const OPEN: SessionState = { status: 'in', user: null }
const never = () => () => {}

/** The state of the session; without auth in the config, open to everyone. */
export const useSession = (auth: AdminAuth | undefined) => {
  const session = auth && sessionOf(auth)
  return useSyncExternalStore(session?.subscribe ?? never, session?.get ?? (() => OPEN), () => (auth ? LOADING : OPEN))
}
