'use client'

import { useLayoutEffect, useRef, type ComponentProps } from 'react'

import { cx } from '@/registry/vui/lib/vui'

export interface AnimatedNumberProps extends Omit<
  ComponentProps<'span'>,
  'children'
> {
  value: number
  /** How the number is written at every step: tien, or (n) => `${Math.round(n)}%`. Default: whole numbers with dots, 1.234. */
  format?: (value: number) => string
  /** Milliseconds from the old value to the new one. */
  duration?: number
}

const whole = (value: number) => Math.round(value).toLocaleString('vi-VN')

/**
 * A number that counts from its old value to the new one when it changes, so the eye catches that it did. It does not
 * count up on load. Screen readers get the new value only, and so does a person who asked for less motion.
 */
export function AnimatedNumber({
  value,
  format = whole,
  duration = 400,
  className,
  ...props
}: AnimatedNumberProps) {
  const shown = useRef<HTMLSpanElement>(null)
  // The number on screen now, also half-way through a count
  const current = useRef(value)
  const write = useRef(format)
  useLayoutEffect(() => {
    write.current = format
  })
  useLayoutEffect(() => {
    const text = shown.current?.firstChild
    const from = current.current
    if (!text || from === value) return
    if (
      !Number.isFinite(from) ||
      !Number.isFinite(value) ||
      duration <= 0 ||
      matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      current.current = value
      // A count that was under way may have left its last step here
      text.nodeValue = write.current(value)
      return
    }
    let start: number | undefined
    let frame = 0
    const step = (now: number) => {
      start ??= now
      const part = Math.min(1, (now - start) / duration)
      // Fast, then settling, as --vui-ease-out
      current.current =
        part === 1 ? value : from + (value - from) * (1 - (1 - part) ** 3)
      text.nodeValue = write.current(current.current)
      if (part < 1) frame = requestAnimationFrame(step)
    }
    // React has already written the new value: go back to the old one before it is painted
    text.nodeValue = write.current(from)
    frame = requestAnimationFrame(step)
    return () => cancelAnimationFrame(frame)
  }, [value, duration])

  return (
    <span className={cx('vui-animated-number', className)} {...props}>
      <span ref={shown} aria-hidden='true'>
        {format(value)}
      </span>
      <span className='vui-sr-only'>{format(value)}</span>
    </span>
  )
}
