'use client'

import { useState, type ReactNode, type SubmitEvent } from 'react'

import { Alert } from '@homielab/vui-react/alert'
import { Button } from '@homielab/vui-react/button'
import { Checkbox } from '@homielab/vui-react/checkbox'
import { Input } from '@homielab/vui-react/input'
import { Link } from '@homielab/vui-react/link'

import { ApiError, createApi, userFrom, type UserOptions } from './api.js'
import { reload } from './browser.js'
import { SignInPage } from './guard.js'
import { useWords } from './messages.js'
import type { AdminAuth } from './session.js'

export interface PasswordAuthOptions extends UserOptions {
  /** Gets POST { username, password } and sets the session cookie; 401 when they are wrong. */
  login: string
  /** Gets POST and clears the session cookie. */
  logout: string
  /** Asks "Keep me signed in on this device" and sends `remember`, true or false. */
  remember?: boolean
  /** Under the title of the page. Default: the app's name. */
  description?: ReactNode
  /** Where "Forgot your password?" leads. Without it, the link is not there. */
  forgotHref?: string
}

interface Credentials {
  username: string
  password: string
  remember?: boolean
}

type Problem = 'wrongPassword' | 'tooManyTries' | 'signInFailed'

function problemOf(error: unknown): Problem {
  const status = error instanceof ApiError ? error.status : 0
  if (status === 401) return 'wrongPassword'
  return status === 429 ? 'tooManyTries' : 'signInFailed'
}

function PasswordForm({ signIn, remember, forgotHref }: { signIn: (credentials: Credentials) => Promise<void> } & Pick<PasswordAuthOptions, 'remember' | 'forgotHref'>) {
  const words = useWords()
  const [busy, setBusy] = useState(false)
  const [problem, setProblem] = useState<Problem | null>(null)

  async function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy) return
    const data = new FormData(event.currentTarget)
    setBusy(true)
    setProblem(null)
    try {
      await signIn({
        username: String(data.get('username')),
        password: String(data.get('password')),
        ...(remember && { remember: data.has('remember') })
      })
    } catch (error) {
      setProblem(problemOf(error))
      setBusy(false)
    }
  }

  return (
    // post: were the script to fail, the password must not end up in the address
    <form method='post' onSubmit={submit} style={{ display: 'grid', gap: 'var(--vui-space-4)' }}>
      {problem && (
        <Alert tone='danger' live>
          {words[problem]}
        </Alert>
      )}
      <Input label={words.username} name='username' type='text' size='lg' autoComplete='username' autoCapitalize='none' spellCheck={false} required />
      <Input label={words.password} name='password' type='password' size='lg' autoComplete='current-password' required />
      {remember && <Checkbox label={words.remember} name='remember' />}
      <Button type='submit' size='lg' loading={busy} style={{ inlineSize: '100%' }}>
        {words.signIn}
      </Button>
      {forgotHref && (
        <p className='vui-card-text' style={{ textAlign: 'center' }}>
          <Link href={forgotHref}>{words.forgot}</Link>
        </p>
      )}
    </form>
  )
}

/** A name and a password, checked by your server, which keeps the session in an HttpOnly cookie. */
export function passwordAuth({ user, toUser, login, logout, remember, description, forgotHref, ...options }: PasswordAuthOptions): AdminAuth {
  const api = createApi(options)
  // Loading the page again drops what it kept of whoever was here before
  const signIn = async (credentials: Credentials) => {
    await api.post(login, credentials)
    reload()
  }
  return {
    getUser: userFrom(api, { user, toUser }),
    login: function PasswordSignIn() {
      return (
        <SignInPage description={description}>
          <PasswordForm signIn={signIn} remember={remember} forgotHref={forgotHref} />
        </SignInPage>
      )
    },
    logout: async () => {
      try {
        await api.post(logout)
      } catch (error) {
        // 401: the session was over already
        if (!(error instanceof ApiError && error.status === 401)) throw error
      }
      reload()
    }
  }
}
