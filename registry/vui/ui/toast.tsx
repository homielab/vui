'use client'

import { Toast } from '@base-ui/react/toast'
import { useSyncExternalStore, type ReactNode } from 'react'

import { useVuiLocale } from '@/registry/vui/lib/locale'
import { toastText } from '@/registry/vui/lib/messages'
import { cx } from '@/registry/vui/lib/vui'

export interface ToastOptions {
  /** A name of your own: a toast with the same id takes the place of the one on screen, so the same news never shows twice. */
  id?: string
  title: ReactNode
  description?: ReactNode
  tone?: 'info' | 'success' | 'accent' | 'danger'
  /** One action, e.g. Undo. altText tells screen readers how to do it another way. */
  action?: { label: string; altText: string; onClick: () => void }
  /** Milliseconds; default 5000. Toasts with an action stay 10000. Infinity: until the user closes it. */
  duration?: number
  /**
   * Once it is on its way out: 'action' when its action was pressed, 'closed' for the rest (time is up,
   * the close button, a swipe). For Undo: do the thing on 'closed'. Leaving the page does not call it.
   */
  onClose?: (how: 'action' | 'closed') => void
}

type ToastData = Pick<ToastOptions, 'tone' | 'action'>

/** Toasts whose action was pressed, until they are gone. */
const acted = new Set<string>()

// One manager for the page, so toast() can be called from anywhere in the browser.
// Only the browser adds toasts, so nothing is shared between server requests.
const manager = Toast.createToastManager<ToastData>()

function show({ id: own, title, description, tone, action, duration = action ? 10000 : 5000, onClose }: ToastOptions) {
  const id: string = manager.add({
    id: own,
    title,
    description,
    // 0: no timer
    timeout: Number.isFinite(duration) ? duration : 0,
    // Errors are read out at once; the rest wait for the screen reader to finish
    priority: tone === 'danger' ? 'high' : 'low',
    data: { tone, action },
    onClose: () => onClose?.(acted.delete(id) ? 'action' : 'closed')
  })
  return () => manager.close(id)
}

const short = (tone: ToastOptions['tone']) => (title: ReactNode, options?: Omit<ToastOptions, 'title' | 'tone'>) => show({ ...options, title, tone })

/**
 * Shows a toast. Returns a function that closes it. In short: toast.success('Saved'),
 * toast.error('Not saved', { description }), toast.info('Syncing').
 */
export const toast = Object.assign(show, { success: short('success'), error: short('danger'), info: short('info') })

export interface ToasterProps {
  /** Screen-reader name of the close button. Default 'Đóng' ('Close' in English). */
  closeLabel?: string
  /** Screen-reader name of the region; F6 moves focus into it and back. Default 'Vùng thông báo (F6)' ('Notifications (F6)' in English). */
  label?: string
  /** Toasts are swiped towards the end of the line. Default: the direction of the page (<html dir>). */
  dir?: 'ltr' | 'rtl'
  /** How many show at once; the rest wait. Default 3. */
  limit?: number
  className?: string
}

// The page's direction, kept in step with <html dir>
function watchDir(onChange: () => void) {
  const observer = new MutationObserver(onChange)
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['dir'] })
  return () => observer.disconnect()
}
const pageDir = () => (getComputedStyle(document.documentElement).direction === 'rtl' ? 'rtl' : 'ltr')
const serverDir = () => 'ltr' as const

/** Render once, near the root of the app. */
export function Toaster({ closeLabel, label, dir, limit = 3, className }: ToasterProps) {
  const words = toastText[useVuiLocale() ?? 'vi']
  const page = useSyncExternalStore(watchDir, pageDir, serverDir)
  const swipe = (dir ?? page) === 'rtl' ? 'left' : 'right'
  return (
    <Toast.Provider toastManager={manager} limit={limit}>
      <Toast.Portal>
        <Toast.Viewport className={cx('vui-toaster', className)} aria-label={label ?? words.label}>
          <Toasts closeLabel={closeLabel ?? words.close} swipe={swipe} />
        </Toast.Viewport>
      </Toast.Portal>
    </Toast.Provider>
  )
}

function Toasts({ closeLabel, swipe }: { closeLabel: string; swipe: 'left' | 'right' }) {
  const { toasts } = Toast.useToastManager<ToastData>()
  return toasts.map((t) => {
    // The root names only one description; list the text and the action's altText together
    // An id of the app may hold spaces, which would split aria-describedby
    const id = t.id.replace(/\s+/g, '-')
    const textId = t.description ? `${id}-text` : undefined
    const altId = t.data?.action ? `${id}-alt` : undefined
    const describedBy = [textId, altId].filter(Boolean).join(' ') || undefined
    return (
      <Toast.Root
        key={t.id}
        toast={t}
        swipeDirection={swipe}
        data-tone={t.data?.tone ?? 'info'}
        className='vui-toast'
        aria-describedby={describedBy}
        // Base UI hides an error from screen readers until focus is in the region, buttons included.
        // Its words are read out from a copy; the toast itself stays reachable.
        aria-hidden={undefined}
        // Not an alertdialog, which is a question waiting for its answer
        role='dialog'
      >
        <Toast.Title className='vui-toast-title' />
        {textId && <Toast.Description id={textId} className='vui-toast-text' />}
        {t.data?.action && (
          <>
            <Toast.Action
              className='vui-btn vui-toast-action' data-variant='secondary' data-size='sm'
              onClick={() => {
                acted.add(t.id)
                t.data?.action?.onClick()
                manager.close(t.id)
              }}
            >
              {t.data.action.label}
            </Toast.Action>
            <span id={altId} className='vui-sr-only'>
              {t.data.action.altText}
            </span>
          </>
        )}
        <Toast.Close className='vui-btn vui-toast-close' data-variant='quiet' data-size='sm' data-icon aria-label={closeLabel} aria-hidden={undefined}>
          <svg width='14' height='14' viewBox='0 0 16 16' aria-hidden='true'>
            <path d='M4 4l8 8M12 4l-8 8' stroke='currentColor' strokeWidth='1.8' strokeLinecap='round' />
          </svg>
        </Toast.Close>
      </Toast.Root>
    )
  })
}
