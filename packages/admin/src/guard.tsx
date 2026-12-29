'use client'

import { useEffect, type CSSProperties, type ReactNode } from 'react'

import { Alert } from '@homielab/vui-react/alert'
import { Avatar } from '@homielab/vui-react/avatar'
import { Button } from '@homielab/vui-react/button'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '@homielab/vui-react/dropdown-menu'
import { EmptyState } from '@homielab/vui-react/empty-state'
import { LogOutIcon } from '@homielab/vui-react/icons'
import { Lotus } from '@homielab/vui-react/lotus'
import { Spinner } from '@homielab/vui-react/spinner'

import { reload } from './browser.js'
import { useWords } from './messages.js'
import { ErrorPage } from './pages.js'
import { useAdmin, useMaybeAdmin } from './provider.js'
import { sessionOf, useSession, type AdminUser } from './session.js'

/** A page of its own, without the frame. */
function Alone({ children }: { children: ReactNode }) {
  return (
    <main
      style={{
        boxSizing: 'border-box',
        display: 'grid',
        alignContent: 'center',
        justifyItems: 'center',
        minBlockSize: '100dvh',
        padding: 'var(--vui-space-5)',
        background: 'var(--vui-color-bg-canvas)'
      }}>
      {children}
    </main>
  )
}

export interface SignInPageProps {
  /** Default: "Sign in". */
  title?: ReactNode
  /** Default: the app's name. */
  description?: ReactNode
  /** The form, or a button that leads to where people sign in. */
  children?: ReactNode
}

/** The page of a login of your own: a card with the logo (or the lotus), a title and what you put in. */
export function SignInPage({ title, description, children }: SignInPageProps) {
  const words = useWords()
  const config = useMaybeAdmin()?.config
  return (
    <Alone>
      <div className='vui-card' style={{ inlineSize: '100%', maxInlineSize: 400 }}>
        <div className='vui-card-body' style={{ display: 'grid', gap: 'var(--vui-space-4)' }}>
          <div style={{ display: 'grid', justifyItems: 'center', gap: 'var(--vui-space-2)', textAlign: 'center' }}>
            {config?.logo ? (
              <span aria-hidden='true' style={{ display: 'inline-flex' }}>
                {config.logo}
              </span>
            ) : (
              <Lotus simple width={56} height={56} style={{ '--vui-lotus-ground': 'var(--vui-color-bg-raised)' } as CSSProperties} />
            )}
            <h1 className='vui-card-title'>{title ?? words.signIn}</h1>
            <p className='vui-card-text'>{description ?? config?.name}</p>
          </div>
          {children}
        </div>
      </div>
    </Alone>
  )
}

export interface AuthGuardProps {
  children?: ReactNode
}

/**
 * Shows its children only to someone signed in, by the `auth` of the config; to everyone when
 * there is none. AdminShell has one around it. It hides the screen: the data is for the server to refuse.
 */
export function AuthGuard({ children }: AuthGuardProps) {
  const { auth } = useAdmin().config
  const words = useWords()
  const { status, error } = useSession(auth)
  useEffect(() => {
    if (auth) void sessionOf(auth).load()
  }, [auth])

  if (status === 'in' || status === 'expired') return children
  if (status === 'out' && auth?.login) {
    const Login = auth.login
    return <Login />
  }
  return (
    <Alone>
      {status === 'loading' ? (
        <Spinner label={words.checking} size='lg' />
      ) : status === 'failed' ? (
        // Its retry loads the page again, which also gets past a sign-in page in front of the app
        <ErrorPage error={error} />
      ) : (
        <EmptyState
          headingLevel={1}
          title={words.signedOutTitle}
          description={words.signedOutText}
          actions={<Button onClick={reload}>{words.signInAgain}</Button>}
        />
      )}
    </Alone>
  )
}

/** Who is signed in; null while that is not known, or without auth in the config. */
export function useUser(): AdminUser | null {
  return useSession(useAdmin().config.auth).user
}

export interface UserMenuProps {
  /** DropdownMenuItems of your own, above "Sign out". */
  children?: ReactNode
}

/** The end of the top bar: name, email, signing out. AdminShell shows it when the config has auth. */
export function UserMenu({ children }: UserMenuProps) {
  const { auth } = useAdmin().config
  const words = useWords()
  const { user } = useSession(auth)
  if (!auth || !user) return null
  const name = user.name ?? user.email ?? words.account
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={<Button variant='quiet' size='sm' icon={<Avatar name={name} src={user.picture} size='sm' decorative />} aria-label={`${words.account}: ${name}`} />}
      />
      <DropdownMenuContent align='end'>
        <DropdownMenuLabel style={{ overflowWrap: 'anywhere' }}>
          {name}
          {user.email && user.email !== name && <div style={{ fontWeight: 'normal' }}>{user.email}</div>}
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        {children}
        <DropdownMenuItem icon={<LogOutIcon size={16} />} onClick={() => void sessionOf(auth).signOut()}>
          {words.signOut}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

/** Over the page, which stays open so nothing typed in it is lost. */
export function SessionNotices() {
  const words = useWords()
  const { status, signOutFailed } = useSession(useAdmin().config.auth)
  return (
    <>
      {status === 'expired' && (
        <Alert tone='accent' live title={words.expiredTitle} actions={<Button size='sm' onClick={reload}>{words.signInAgain}</Button>}>
          {words.expiredText}
        </Alert>
      )}
      {signOutFailed && (
        <Alert tone='danger' live title={words.signOutFailedTitle}>
          {words.signOutFailedText}
        </Alert>
      )}
    </>
  )
}
