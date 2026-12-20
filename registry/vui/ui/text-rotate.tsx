import type { ComponentProps, CSSProperties } from 'react'

import { cx } from '@/registry/vui/lib/vui'

export interface TextRotateProps extends Omit<ComponentProps<'span'>, 'children'> {
  /** Two to six words or short phrases, shown in turn; the first one is left on show. */
  words: string[]
  /** What screen readers hear, once, in place of the moving words: 'giỗ, cưới hay Tết'. Default: the words joined by ', '. */
  label?: string
  /** Seconds each word stays. Default 2.5. */
  interval?: number
  /** Rounds before the words rest on the first. Default 2. 'infinite' never rests: then give the page a way to stop it (`paused`). */
  loops?: number | 'infinite'
  /** Stops the words on the first one. */
  paused?: boolean
}

/**
 * One spot in a sentence that shows its words in turn. Screen readers hear all the words once,
 * never a live region; with reduced motion every word shows, split by a slash.
 */
export function TextRotate({ words, label, interval, loops, paused, className, style, ...props }: TextRotateProps) {
  const shown = words.slice(0, 6)
  const vars: Record<string, string | number> = {}
  if (interval) vars['--vui-text-rotate-step'] = `${interval}s`
  if (typeof loops === 'number') vars['--vui-text-rotate-loops'] = loops
  return (
    <span
      className={cx('vui-text-rotate', className)}
      data-loops={loops === 'infinite' ? 'infinite' : undefined}
      data-paused={paused ? '' : undefined}
      style={{ ...(vars as CSSProperties), ...style }}
      {...props}>
      <span className='vui-sr-only'>{label ?? shown.join(', ')}</span>
      <span className='vui-text-rotate-words' aria-hidden='true'>
        {shown.map((word, index) => (
          <span key={index}>{word}</span>
        ))}
      </span>
    </span>
  )
}
