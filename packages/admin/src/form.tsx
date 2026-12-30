'use client'

import { useEffect, useRef, type ReactNode } from 'react'

import { Button } from '@homielab/vui-react/button'
import { keepToastsAbove } from '@homielab/vui-react/vui'

import { useWords } from './messages.js'

const GAP = 'var(--vui-space-4)'

export interface FieldGridProps {
  /** Fields. One that needs the whole width: style={{ gridColumn: '1 / -1' }} on its wrapper. */
  children?: ReactNode
  className?: string
}

/** The fields of a form in two columns, one where there is no room for two. */
export function FieldGrid({ children, className }: FieldGridProps) {
  // A column is never under 16rem, nor under half the grid: two columns at most
  const column = `minmax(min(100%, max(16rem, (100% - ${GAP}) / 2)), 1fr)`
  return (
    <div
      className={className}
      style={{
        display: 'grid',
        gridTemplateColumns: `repeat(auto-fit, ${column})`,
        alignItems: 'start',
        gap: GAP
      }}>
      {children}
    </div>
  )
}

export interface SaveBarProps {
  /** Something is changed and not saved: the bar says so, and the browser asks before the page is closed. */
  dirty: boolean
  /** The form is on its way. */
  saving?: boolean
  /** Puts the saved values back. Without it, there is no such button. */
  onDiscard?: () => void
  /** Default: "Save". */
  saveLabel?: string
  /** The id of the form, when the bar is outside it. */
  form?: string
  /** More buttons, before the others: "Preview". */
  children?: ReactNode
}

/**
 * The end of a long form, always in view: what is not saved yet, "Discard" and "Save". Put it last
 * inside the <form>. Toasts and the field in focus stay clear of it.
 */
export function SaveBar({
  dirty,
  saving,
  onDiscard,
  saveLabel,
  form,
  children
}: SaveBarProps) {
  const words = useWords()
  const bar = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const root = document.documentElement.style
    const letGo = keepToastsAbove(bar.current)
    const place = () => {
      const { height } = bar.current!.getBoundingClientRect()
      // A field reached with Tab scrolls to above the bar, not behind it
      root.setProperty('scroll-padding-block-end', `${height}px`)
    }
    const observer = new ResizeObserver(place)
    observer.observe(bar.current!)
    return () => {
      letGo?.()
      observer.disconnect()
      root.removeProperty('scroll-padding-block-end')
    }
  }, [])

  useEffect(() => {
    if (!dirty) return
    const ask = (event: BeforeUnloadEvent) => event.preventDefault()
    window.addEventListener('beforeunload', ask)
    return () => window.removeEventListener('beforeunload', ask)
  }, [dirty])

  return (
    <div
      ref={bar}
      style={{
        position: 'sticky',
        insetBlockEnd: 0,
        zIndex: 'var(--vui-layer-raised)',
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        justifyContent: 'end',
        gap: 'var(--vui-space-2)',
        paddingBlock: 'var(--vui-space-3)',
        borderBlockStart: '1px solid var(--vui-color-border-default)',
        background: 'var(--vui-color-bg-canvas)'
      }}>
      <span
        role='status'
        style={{ flex: '1 1 auto', color: 'var(--vui-color-text-muted)' }}>
        {dirty ? words.unsaved : ''}
      </span>
      {children}
      {onDiscard && dirty && (
        <Button
          variant='secondary'
          aria-disabled={saving || undefined}
          onClick={() => !saving && onDiscard()}>
          {words.discard}
        </Button>
      )}
      <Button type='submit' form={form} loading={saving}>
        {saveLabel ?? words.save}
      </Button>
    </div>
  )
}
