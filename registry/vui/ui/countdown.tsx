'use client'

import { useEffect, useRef, useState, useSyncExternalStore, type ComponentProps } from 'react'

import { useVuiLocale } from '@/registry/vui/lib/locale'
import { countdownText } from '@/registry/vui/lib/messages'
import { cx } from '@/registry/vui/lib/vui'

export interface CountdownParts {
  days: number
  hours: number
  minutes: number
  seconds: number
  /** Milliseconds left, 0 once it is reached. */
  total: number
  done: boolean
}

function partsUntil(target: number, now: number): CountdownParts {
  const total = Math.max(0, target - now)
  const s = Math.floor(total / 1000)
  return {
    days: Math.floor(s / 86400),
    hours: Math.floor(s / 3600) % 24,
    minutes: Math.floor(s / 60) % 60,
    seconds: s % 60,
    total,
    done: total === 0
  }
}

/** Time left until `to`, updated each time the shown second changes; stops at zero. */
export function useCountdown(to: Date | number): CountdownParts {
  const target = typeof to === 'number' ? to : to.getTime()
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>
    const tick = () => {
      const t = Date.now()
      setNow(t)
      // Wake just after the shown second changes, which follows the target, not the clock: so
      // the last tick lands on the target and onDone is not up to a second late
      if (t < target) timer = setTimeout(tick, ((target - t) % 1000 || 1000) + 1)
    }
    tick()
    return () => clearTimeout(timer)
  }, [target])
  return partsUntil(target, now)
}

export type CountdownUnit = 'days' | 'hours' | 'minutes' | 'seconds'

const subscribe = () => () => {}

export interface CountdownProps extends Omit<ComponentProps<'div'>, 'children'> {
  to: Date | number
  /** Screen-reader name: what it counts down to, e.g. 'Còn tới Giao thừa'. */
  label: string
  units?: CountdownUnit[]
  labels?: Partial<Record<CountdownUnit, string>>
  /** 'inline' sets it in running text, without sheets. */
  variant?: 'sheets' | 'inline'
  onDone?: () => void
}

/**
 * Days, hours, minutes and seconds left until `to`. role="timer" is not announced as it changes;
 * tell people yourself at the moments that matter (onDone, a toast).
 */
export function Countdown({
  to,
  label,
  units = ['days', 'hours', 'minutes', 'seconds'],
  labels,
  variant = 'sheets',
  onDone,
  className,
  ...props
}: CountdownProps) {
  const words = countdownText[useVuiLocale() ?? 'vi']
  const parts = useCountdown(to)
  // false while hydrating, then true: React keeps the server's text on hydration (the numbers were
  // computed when the page was built), so the values get new keys once and show the time now
  const hydrated = useSyncExternalStore(subscribe, () => true, () => false)
  const done = useRef(parts.done)
  useEffect(() => {
    if (parts.done && !done.current) onDone?.()
    done.current = parts.done
  }, [parts.done, onDone])
  return (
    <div
      role='timer'
      aria-label={label}
      className={cx('vui-countdown', className)}
      data-variant={variant === 'inline' ? 'inline' : undefined}
      {...props}>
      {units.map((unit, i) => {
        // The largest unit shown holds everything above it (no days → hours can pass 24)
        const value =
          i === 0
            ? Math.floor(parts.total / { days: 86400000, hours: 3600000, minutes: 60000, seconds: 1000 }[unit])
            : parts[unit]
        const text = i === 0 ? String(value) : String(value).padStart(2, '0')
        return (
          <span className='vui-countdown-unit' key={unit}>
            {/* A new key per value replays the turn of the sheet (none with reduced motion) */}
            <span className='vui-countdown-value' key={hydrated ? text : `server-${text}`} suppressHydrationWarning>
              {text}
            </span>
            <span className='vui-countdown-label'>{labels?.[unit] ?? words[unit]}</span>
          </span>
        )
      })}
    </div>
  )
}
