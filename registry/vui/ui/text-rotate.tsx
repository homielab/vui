'use client'

import { useState, type ComponentProps, type CSSProperties } from 'react'

import { useVuiLocale } from '@/registry/vui/lib/locale'
import { textRotateText } from '@/registry/vui/lib/messages'
import { cx } from '@/registry/vui/lib/vui'

export interface TextRotateProps extends Omit<ComponentProps<'span'>, 'children'> {
  /** Two to six words or short phrases, shown in turn; the first one is left on show. */
  words: string[]
  /** What screen readers hear, once, in place of the moving words: 'giỗ, cưới hay Tết'. Default: the words joined by ', '. */
  label?: string
  /** Seconds each word stays. Default 2.5. */
  interval?: number
  /** Rounds before the words rest on the first. Default 2. 'infinite' never rests. */
  loops?: number | 'infinite'
  /** Stops the words on the first one. Given, the stop button follows it (call onPausedChange to change it); left out, the button keeps its own state. */
  paused?: boolean
  /** Called with the new state when the stop button is pressed. */
  onPausedChange?: (paused: boolean) => void
  /** The stop button after the words, shown when they move for more than 5 seconds (WCAG 2.2.2). false: the page gives its own. Default true. */
  pauseButton?: boolean
  labels?: {
    /** Name of the stop button; aria-pressed tells its state. Default 'Dừng chữ chạy' ('Stop the moving words' in English). */
    pause?: string
  }
}

const icon = (paused: boolean) => (
  <svg width='16' height='16' viewBox='0 0 24 24' fill='currentColor' aria-hidden='true'>
    <path d={paused ? 'M8 5v14l11-7z' : 'M7 5h4v14H7zM13 5h4v14h-4z'} />
  </svg>
)

/**
 * One spot in a sentence that shows its words in turn. Screen readers hear all the words once,
 * never a live region; with reduced motion every word shows, split by a slash. When the words
 * move for more than 5 seconds a small stop button follows them.
 */
export function TextRotate({ words, label, interval, loops, paused, onPausedChange, pauseButton = true, labels = {}, className, style, ...props }: TextRotateProps) {
  const messages = textRotateText[useVuiLocale() ?? 'vi']
  const shown = words.slice(0, 6)
  const [own, setOwn] = useState(false)
  const stopped = paused ?? own
  const vars: Record<string, string | number> = {}
  if (interval) vars['--vui-text-rotate-step'] = `${interval}s`
  if (typeof loops === 'number') vars['--vui-text-rotate-loops'] = loops
  const runs = loops === 'infinite' ? Infinity : (loops ?? 2) * shown.length * (interval || 2.5)
  const toggle = () => {
    if (paused === undefined) setOwn(!stopped)
    onPausedChange?.(!stopped)
  }
  return (
    <span
      className={cx('vui-text-rotate', className)}
      data-loops={loops === 'infinite' ? 'infinite' : undefined}
      data-paused={stopped ? '' : undefined}
      style={{ ...(vars as CSSProperties), ...style }}
      {...props}>
      <span className='vui-sr-only'>{label ?? shown.join(', ')}</span>
      <span className='vui-text-rotate-words' aria-hidden='true'>
        {shown.map((word, index) => (
          <span key={index}>{word}</span>
        ))}
      </span>
      {pauseButton && shown.length > 1 && runs > 5 && (
        <button
          type='button'
          className='vui-btn vui-text-rotate-pause'
          data-variant='quiet'
          data-size='sm'
          data-icon
          aria-pressed={stopped}
          aria-label={labels.pause ?? messages.pause}
          onClick={toggle}>
          {icon(stopped)}
        </button>
      )}
    </span>
  )
}
