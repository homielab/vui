'use client'

import { createContext, useCallback, useContext, useId, useState, type ReactNode, type SubmitEvent } from 'react'

import { Button } from '@homielab/vui-react/button'
import { AlertDialog, AlertDialogActions, AlertDialogContent, AlertDialogDescription, AlertDialogTitle } from '@homielab/vui-react/dialog'
import { Textarea } from '@homielab/vui-react/textarea'

import { useWords } from './messages.js'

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
}

export interface ConfirmDialogProps extends ConfirmOptions {
  open: boolean
  /** The reason is '' when none was asked for or given. */
  onConfirm: (reason: string) => void
  onCancel: () => void
}

/** A question before a step that matters. Esc is the safe answer. useConfirm() is the shorter way. */
export function ConfirmDialog({ open, onConfirm, onCancel, title, description, confirmLabel, cancelLabel, tone, reason, reasonLabel }: ConfirmDialogProps) {
  const words = useWords()
  const form = useId()
  function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    // The dialog is a child of the page to React: its form must not submit one around it
    event.stopPropagation()
    const field = event.currentTarget.elements.namedItem('reason') as HTMLTextAreaElement | null
    const given = field?.value.trim() ?? ''
    if (field && reason === 'required' && !given) {
      // The browser lets spaces alone pass as an answer
      field.value = ''
      field.reportValidity()
      return
    }
    onConfirm(given)
  }
  return (
    <AlertDialog open={open} onOpenChange={(next) => !next && onCancel()}>
      <AlertDialogContent>
        <AlertDialogTitle>{title}</AlertDialogTitle>
        <AlertDialogDescription>{description}</AlertDialogDescription>
        <form id={form} onSubmit={submit} style={{ marginBlockStart: reason && 'var(--vui-space-3)' }}>
          {reason && (
            <Textarea label={reasonLabel ?? words.reason} hint={words.reasonHint} name='reason' rows={3} required={reason === 'required'} />
          )}
        </form>
        <AlertDialogActions>
          <Button variant='secondary' onClick={onCancel}>
            {cancelLabel ?? words.cancel}
          </Button>
          <Button type='submit' form={form} variant={tone === 'danger' ? 'danger' : 'primary'}>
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
  const ask = useCallback<Ask>(
    (options) =>
      new Promise((answer) => {
        setQuestion((before) => {
          // A new question takes the place of one still open: that one was not agreed to
          before?.answer(null)
          return { id: (before?.id ?? 0) + 1, options, answer }
        })
        setOpen(true)
      }),
    []
  )
  const close = (answer: ConfirmAnswer) => {
    question?.answer(answer)
    setOpen(false)
  }
  return (
    <AskContext.Provider value={ask}>
      {children}
      {question && (
        <ConfirmDialog key={question.id} {...question.options} open={open} onConfirm={(reason) => close({ reason })} onCancel={() => close(null)} />
      )}
    </AskContext.Provider>
  )
}

/**
 * Asks and waits: const answer = await confirm({ title, description, reason: 'required' }).
 * Needs AdminProvider above.
 */
export function useConfirm(): Ask {
  const ask = useContext(AskContext)
  if (!ask) throw new Error('@homielab/vui-admin: useConfirm() needs <AdminProvider> around the app')
  return ask
}
