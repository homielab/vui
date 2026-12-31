'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'

import { useVuiLocale } from '@/registry/vui/lib/locale'
import { copyButtonText } from '@/registry/vui/lib/messages'
import { Button, type ButtonProps } from '@/registry/vui/ui/button'
import { CheckIcon, CopyIcon, XIcon } from '@/registry/vui/ui/icons'

export type CopyButtonProps = Omit<
  ButtonProps,
  'children' | 'icon' | 'value' | 'loading' | 'pressed'
> & {
  /** The text to copy, or a function that makes it when pressed. */
  value: string | (() => string | Promise<string>)
  /** The words on the button. Default 'Sao chép'. */
  children?: ReactNode
  /** Only the icon; `aria-label` (default 'Sao chép') names it. Say what it copies when there are several. */
  iconOnly?: boolean
  onCopied?: (text: string) => void
  /** What screen readers hear after a press. */
  labels?: { copied?: string; failed?: string }
}

/** Copies a text. For two seconds a tick, or a cross when the browser refused, takes the place of the icon and is read out. */
export function CopyButton({
  value,
  children,
  iconOnly = false,
  onCopied,
  labels,
  variant = 'secondary',
  onClick,
  'aria-label': label,
  ...props
}: CopyButtonProps) {
  const words = copyButtonText[useVuiLocale() ?? 'vi']
  const [state, setState] = useState<'idle' | 'copied' | 'failed'>('idle')
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])

  async function copy() {
    let next: 'copied' | 'failed' = 'copied'
    try {
      const text = typeof value === 'function' ? await value() : value
      await navigator.clipboard.writeText(text)
      onCopied?.(text)
    } catch {
      // No permission, or a page without https
      next = 'failed'
    }
    setState(next)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setState('idle'), 2000)
  }

  const shared = {
    variant,
    icon:
      state === 'copied' ? (
        <CheckIcon className='vui-copy-done' />
      ) : state === 'failed' ? (
        <XIcon className='vui-copy-failed' />
      ) : (
        <CopyIcon />
      ),
    ...props,
    onClick: (event: Parameters<NonNullable<ButtonProps['onClick']>>[0]) => {
      onClick?.(event)
      if (!event.defaultPrevented) void copy()
    }
  }
  return (
    <>
      {iconOnly ? (
        <Button {...shared} aria-label={label ?? words.copy} />
      ) : (
        <Button {...shared} aria-label={label}>
          {children ?? words.copy}
        </Button>
      )}
      <span className='vui-sr-only' role='status'>
        {state === 'copied'
          ? (labels?.copied ?? words.copied)
          : state === 'failed'
            ? (labels?.failed ?? words.failed)
            : ''}
      </span>
    </>
  )
}
