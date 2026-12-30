'use client'

import { createContext, useCallback, useContext, useEffect, useId, useRef, useState, type ReactNode, type SubmitEvent } from 'react'

import { Alert } from '@homielab/vui-react/alert'
import { Button } from '@homielab/vui-react/button'
import { AlertDialog, AlertDialogActions, AlertDialogContent, AlertDialogDescription, AlertDialogTitle } from '@homielab/vui-react/dialog'
import { Textarea } from '@homielab/vui-react/textarea'

import { useWords } from './messages.js'
import { messageOf, RequestId } from './pages.js'

export interface ConfirmOptions {
  /** The question: "Cancel order 1042?". */
  title: ReactNode
  /** What happens, and whether it can be undone. */
  description: ReactNode
  /** The action itself, a verb: "Cancel the order". */
  confirmLabel?: string
  /** The safe answer: "Keep it". */
  cancelLabel?: string
  /** danger: for deleting and what cannot be undone. */
  tone?: 'danger'
  /** Asks why. 'required': no answer without a reason. */
  reason?: 'optional' | 'required'
  reasonLabel?: string
  /** Under the box. Default: "Kept with this action." */
  reasonHint?: ReactNode
  /** What the box holds at first. */
  defaultReason?: string
  /** The longest reason the server takes; the box counts the characters and stops there. */
  maxReason?: number
  /**
   * Does the thing while the question is still open: the button waits, and when it throws, the
   * dialog says why and keeps the reason, to try again or give up.
   */
  onConfirm?: (reason: string) => unknown
}

export interface ConfirmDialogProps extends ConfirmOptions {
  open: boolean
  /** The reason is '' when none was asked for or given. */
  onConfirm: (reason: string) => unknown
  onCancel: () => void
}

/** A question before a step that matters. Esc is the safe answer. useConfirm() is the shorter way. */
export function ConfirmDialog({ open, onConfirm, onCancel, title, description, confirmLabel, cancelLabel, tone, reason, reasonLabel, reasonHint, defaultReason, maxReason }: ConfirmDialogProps) {
  const words = useWords()
  const form = useId()
  const [busy, setBusy] = useState(false)
  const [failure, setFailure] = useState<{ error: unknown } | null>(null)
  async function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    // The dialog is a child of the page to React: its form must not submit one around it
    event.stopPropagation()
    // Not again while the dialog fades out
    if (busy || !open) return
    const field = event.currentTarget.elements.namedItem('reason') as HTMLTextAreaElement | null
    const given = field?.value.trim() ?? ''
    if (field && reason === 'required' && !given) {
      // The browser lets spaces alone pass as an answer
      // As if deleted by hand, so the count follows
      Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value')!.set!.call(field, '')
      field.dispatchEvent(new Event('input', { bubbles: true }))
      field.reportValidity()
      return
    }
    setFailure(null)
    try {
      const doing = onConfirm(given)
      if (!(doing instanceof Promise)) return
      setBusy(true)
      await doing
    } catch (error) {
      setFailure({ error })
    }
    setBusy(false)
  }
  // Under way, it can no longer be called off
  const cancel = () => {
    if (busy) return
    setFailure(null)
    onCancel()
  }
  return (
    <AlertDialog open={open} onOpenChange={(next) => !next && cancel()}>
      <AlertDialogContent>
        <AlertDialogTitle>{title}</AlertDialogTitle>
        <AlertDialogDescription render={<div />}>{description}</AlertDialogDescription>
        <form id={form} onSubmit={submit} style={{ marginBlockStart: reason && 'var(--vui-space-3)' }}>
          {reason && (
            <Textarea label={reasonLabel ?? words.reason} hint={reasonHint ?? words.reasonHint} name='reason' rows={3} required={reason === 'required'} defaultValue={defaultReason} maxLength={maxReason} showCount={maxReason !== undefined} />
          )}
        </form>
        {failure && (
          <Alert tone='danger' live title={words.notDone} style={{ marginBlockStart: 'var(--vui-space-3)' }}>
            {messageOf(failure.error)}
            <div>
              <RequestId error={failure.error} />
            </div>
          </Alert>
        )}
        <AlertDialogActions>
          <Button variant='secondary' onClick={cancel} aria-disabled={busy || undefined}>
            {cancelLabel ?? words.cancel}
          </Button>
          <Button type='submit' form={form} variant={tone === 'danger' ? 'danger' : 'primary'} loading={busy}>
            {confirmLabel ?? words.confirm}
          </Button>
        </AlertDialogActions>
      </AlertDialogContent>
    </AlertDialog>
  )
}

/** Null: they said no. Otherwise yes, with the reason they gave ('' when none). */
export type ConfirmAnswer = { reason: string } | null

type Ask = (options: ConfirmOptions) => Promise<ConfirmAnswer>
const AskContext = createContext<Ask | null>(null)

interface Question {
  id: number
  options: ConfirmOptions
  answer: (answer: ConfirmAnswer) => void
}

/** One dialog for the whole app, so a question outlives the menu or row that asked it. */
export function ConfirmHost({ children }: { children?: ReactNode }) {
  const [question, setQuestion] = useState<Question | null>(null)
  const [open, setOpen] = useState(false)
  const running = useRef(new Set<number>())
  const ask = useCallback<Ask>(
    (options) =>
      new Promise((answer) => {
        setQuestion((before) => {
          // A new question takes the place of one still open: that one was not agreed to, unless it
          // is under way, which answers it later
          if (before && !running.current.has(before.id)) before.answer(null)
          return { id: (before?.id ?? 0) + 1, options, answer }
        })
        setOpen(true)
      }),
    []
  )
  const latest = useRef(question)
  useEffect(() => {
    latest.current = question
  })
  const close = (asked: Question, answer: ConfirmAnswer) => {
    asked.answer(answer)
    // Another question may have taken its place while it was under way
    if (latest.current === asked) setOpen(false)
  }
  async function agree(asked: Question, reason: string) {
    running.current.add(asked.id)
    try {
      await asked.options.onConfirm?.(reason)
    } catch (error) {
      // Its dialog is gone: nobody is left to try again
      if (latest.current !== asked) asked.answer(null)
      throw error
    } finally {
      running.current.delete(asked.id)
    }
    close(asked, { reason })
  }
  return (
    <AskContext.Provider value={ask}>
      {children}
      {question && (
        <ConfirmDialog key={question.id} {...question.options} open={open} onConfirm={(reason) => (question.options.onConfirm ? agree(question, reason) : close(question, { reason }))} onCancel={() => close(question, null)} />
      )}
    </AskContext.Provider>
  )
}

/**
 * Asks and waits: const answer = await confirm({ title, description, reason: 'required' }).
 * With onConfirm in the options, it answers once that is done.
 * Needs AdminProvider above.
 */
export function useConfirm(): Ask {
  const ask = useContext(AskContext)
  if (!ask) throw new Error('@homielab/vui-admin: useConfirm() needs <AdminProvider> around the app')
  return ask
}
