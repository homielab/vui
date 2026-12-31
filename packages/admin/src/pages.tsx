'use client'

import { Component, useEffect, type ReactNode } from 'react'

import { Button } from '@homielab/vui-react/button'
import { Collapsible, CollapsiblePanel, CollapsibleTrigger } from '@homielab/vui-react/collapsible'
import { EmptyState } from '@homielab/vui-react/empty-state'
import { TriangleAlertIcon, WifiOffIcon } from '@homielab/vui-react/icons'
import { buttonProps } from '@homielab/vui-react/vui'

import { ApiError } from './api.js'
import { reload, useOnline } from './browser.js'
import { useWords } from './messages.js'
import { AppLink, useMaybeAdmin } from './provider.js'

function HomeLink({ variant }: { variant: 'primary' | 'secondary' }) {
  const words = useWords()
  return (
    <AppLink href={useMaybeAdmin()?.config.homeHref ?? '/'} {...buttonProps({ variant })}>
      {words.home}
    </AppLink>
  )
}

export interface NotFoundPageProps {
  title?: ReactNode
  description?: ReactNode
  /** Default: a link to the first page. */
  actions?: ReactNode
}

/** No page at this address. Also for a record that is gone, with words of your own. */
export function NotFoundPage({ title, description, actions }: NotFoundPageProps) {
  const words = useWords()
  return (
    <EmptyState
      headingLevel={1}
      title={title ?? words.notFoundTitle}
      description={description ?? words.notFoundText}
      actions={actions ?? <HomeLink variant='primary' />}
    />
  )
}

export interface OfflinePageProps {
  /** Default: reload the page. */
  onRetry?: () => void
}

/** The page could not load because there is no connection. */
export function OfflinePage({ onRetry = reload }: OfflinePageProps) {
  const words = useWords()
  return (
    <EmptyState
      headingLevel={1}
      art={<WifiOffIcon size={48} />}
      title={words.offlineTitle}
      description={words.offlineText}
      actions={<Button onClick={onRetry}>{words.retry}</Button>}
    />
  )
}

/** What an error says, or nothing when it is not one. */
export const messageOf = (error: unknown) => (error instanceof Error ? error.message : typeof error === 'string' ? error : '')

/** The request id of a failed call, which finds it in the server's log. */
export function RequestId({ error }: { error: unknown }) {
  const words = useWords()
  if (!(error instanceof ApiError) || !error.requestId) return null
  return (
    <>
      {words.requestId}: <code style={{ fontFamily: 'var(--vui-font-family-mono)', overflowWrap: 'anywhere' }}>{error.requestId}</code>
    </>
  )
}

export interface ErrorPageProps {
  /** Its message shows under "Error details", closed at first. */
  error?: unknown
  /** Tries again; called by the button, and by itself when the connection comes back. Default: reload the page. */
  reset?: () => void
}

/** The page broke. Without a connection it says so instead. */
export function ErrorPage({ error, reset = reload }: ErrorPageProps) {
  const words = useWords()
  const online = useOnline()
  useEffect(() => {
    window.addEventListener('online', reset)
    return () => window.removeEventListener('online', reset)
  }, [reset])
  if (!online) return <OfflinePage onRetry={reset} />
  const message = messageOf(error)
  return (
    <>
      <EmptyState
        role='alert'
        headingLevel={1}
        art={<TriangleAlertIcon size={48} />}
        title={words.errorTitle}
        description={words.errorText}
        actions={
          <>
            <Button onClick={reset}>{words.retry}</Button>
            <HomeLink variant='secondary' />
          </>
        }
      />
      {message && (
        <Collapsible style={{ maxInlineSize: '40rem', marginInline: 'auto', textAlign: 'center' }}>
          <CollapsibleTrigger>{words.errorDetails}</CollapsibleTrigger>
          <CollapsiblePanel>
            <code style={{ fontFamily: 'var(--vui-font-family-mono)', overflowWrap: 'anywhere' }}>{message}</code>
            <div>
              <RequestId error={error} />
            </div>
          </CollapsiblePanel>
        </Collapsible>
      )}
    </>
  )
}

export interface AdminErrorBoundaryProps {
  /** The error goes away when this changes; the frame passes the path. */
  resetKey?: string
  children?: ReactNode
}

interface Caught {
  error: unknown
  failed: boolean
}

/** Shows ErrorPage in place of children that throw while rendering. AdminShell has one around the page. */
export class AdminErrorBoundary extends Component<AdminErrorBoundaryProps, Caught> {
  state: Caught = { error: null, failed: false }

  static getDerivedStateFromError(error: unknown): Partial<Caught> {
    return { error, failed: true }
  }

  componentDidUpdate(before: AdminErrorBoundaryProps, { failed }: Caught) {
    if (failed && this.state.failed && before.resetKey !== this.props.resetKey) this.reset()
  }

  reset = () => this.setState({ error: null, failed: false })

  render() {
    return this.state.failed ? <ErrorPage error={this.state.error} reset={this.reset} /> : this.props.children
  }
}
