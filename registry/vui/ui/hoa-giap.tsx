'use client'

import { useEffect, useId, useRef, useState, type ChangeEventHandler, type ComponentProps, type KeyboardEvent, type ReactNode } from 'react'

import { lunarYearName } from '@/registry/vui/lib/lunar'
import { useVuiLocale } from '@/registry/vui/lib/locale'
import { hoaGiapText } from '@/registry/vui/lib/messages'
import { cx } from '@/registry/vui/lib/vui'
import { ZodiacIcon } from '@/registry/vui/ui/zodiac'

/** The Giáp Tý year that opens the sixty-year cycle a lunar year is in: 1990 → 1984, 1984 → 1984, 1983 → 1924. */
export function hoaGiapStart(year: number) {
  return year - ((((year - 4) % 60) + 60) % 60)
}

/** The sixty lunar years of the cycle that holds `year`, from its Giáp Tý to its Quý Hợi. */
export function hoaGiapYears(year: number) {
  const start = hoaGiapStart(year)
  return Array.from({ length: 60 }, (_, index) => start + index)
}

function Name({ year, numbered, icons }: { year: number; numbered: boolean; icons?: boolean }) {
  const [can, chi] = lunarYearName(year).split(' ')
  return (
    <>
      {icons && (
        <span className='vui-hoa-giap-icon'>
          <ZodiacIcon year={year} decorative />
        </span>
      )}
      <span>{can}</span> <span>{chi}</span>
      {numbered && (
        <>
          {' '}
          <small>{year}</small>
        </>
      )}
    </>
  )
}

export interface HoaGiapProps extends Omit<ComponentProps<'ol'>, 'children'> {
  /** A lunar year: its cycle is shown with the number under each name. Without it, the sixty names alone. */
  year?: number
  /** The lunar year to mark (this year, a birth year): 2026 marks Bính Ngọ. Without `year`, it marks the name. */
  current?: number
  /** The animal's glyph above each name (needs `patterns.css`). */
  icons?: boolean
}

/**
 * The sixty-year cycle as a picture: six columns of ten can chi names, Giáp Tý to Quý Hợi,
 * in an ordered list. Other props go to the <ol>.
 */
export function HoaGiap({ year, current, icons, className, ...props }: HoaGiapProps) {
  const years = hoaGiapYears(year ?? 1984)
  const marked = current === undefined ? undefined : year === undefined ? years[current - hoaGiapStart(current)] : current
  return (
    <ol className={cx('vui-hoa-giap', className)} {...props}>
      {years.map((each) => (
        <li key={each} className='vui-hoa-giap-year' aria-current={each === marked ? 'true' : undefined}>
          <Name year={each} numbered={year !== undefined} icons={icons} />
        </li>
      ))}
    </ol>
  )
}

export interface HoaGiapPickerProps extends Omit<ComponentProps<'fieldset'>, 'children' | 'defaultValue' | 'onChange'> {
  /** The question, shown as the group's legend. */
  legend: ReactNode
  name?: string
  /** The chosen lunar year, null for none. Controlled (with onValueChange); or defaultValue. */
  value?: number | null
  defaultValue?: number
  onValueChange?: (year: number) => void
  /** The native change event of the radio that was picked, as on an <input>. */
  onChange?: ChangeEventHandler<HTMLInputElement>
  /** The earliest and latest lunar year that can be chosen. */
  min?: number
  max?: number
  /** This lunar year (`lunarYearOf(today)`): it is marked, and its cycle opens when nothing is chosen. */
  today?: number
  required?: boolean
  /** The words screen readers hear; Vietnamese unless a VuiProvider says otherwise. */
  labels?: { previous?: string; next?: string; today?: string }
  hint?: ReactNode
  /** Replaces the hint, in danger colour with a warning mark, and is read out when it appears. */
  error?: ReactNode
}

/**
 * A lunar year chosen by its can chi name: the sixty years of one cycle as a radio group,
 * with buttons for the cycle before and after. Up and Down move a year, Left and Right ten
 * years (a column), Page Up and Page Down sixty, Home and End to the ends of the cycle.
 * The form sends the year's number. Other props go to the <fieldset>.
 */
export function HoaGiapPicker({
  legend,
  name,
  value,
  defaultValue,
  onValueChange,
  onChange,
  min = -Infinity,
  max = Infinity,
  today,
  required,
  disabled,
  labels,
  hint,
  error,
  className,
  'aria-describedby': describedBy,
  ...props
}: HoaGiapPickerProps) {
  const words = hoaGiapText[useVuiLocale() ?? 'vi']
  const autoId = useId()
  const legendId = `${autoId}-legend`
  const rangeId = `${autoId}-range`
  const noteId = error || hint ? `${autoId}-note` : undefined
  const [inner, setInner] = useState(defaultValue)
  const chosen = value !== undefined ? (value ?? undefined) : inner
  const [start, setStart] = useState(() => hoaGiapStart(chosen ?? today ?? 1984))
  // A value set from outside opens its own cycle
  const [seen, setSeen] = useState(value)
  if (value !== seen) {
    setSeen(value)
    if (value !== undefined && value !== null) setStart(hoaGiapStart(value))
  }
  const group = useRef<HTMLDivElement>(null)
  const focusNext = useRef<number | null>(null)
  useEffect(() => {
    if (focusNext.current === null) return
    group.current?.querySelector<HTMLInputElement>(`input[value="${focusNext.current}"]`)?.focus()
    focusNext.current = null
  })

  const choose = (year: number) => {
    setInner(year)
    setStart(hoaGiapStart(year))
    if (year !== chosen) onValueChange?.(year)
  }

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const from = Number((event.target as HTMLInputElement).value)
    if (!from || event.altKey || event.ctrlKey || event.metaKey) return
    const side = getComputedStyle(event.currentTarget).direction === 'rtl' ? -1 : 1
    const to = {
      ArrowDown: from + 1,
      ArrowUp: from - 1,
      ArrowRight: from + 10 * side,
      ArrowLeft: from - 10 * side,
      PageDown: from + 60,
      PageUp: from - 60,
      Home: start,
      End: start + 59,
    }[event.key]
    if (to === undefined) return
    event.preventDefault()
    const year = Math.min(Math.max(to, min), max)
    if (year === from) return
    focusNext.current = year
    choose(year)
  }

  // A chosen year outside the cycle on screen still goes with the form
  const offScreen = chosen !== undefined && (chosen < start || chosen > start + 59)

  // aria-disabled, not disabled: the button pressed up to min or max keeps focus
  const jump = (label: string, glyph: string, by: number) => {
    const off = by < 0 ? start - 1 < min : start + 60 > max
    return (
      <button
        type='button'
        className='vui-btn'
        data-variant='quiet'
        data-size='sm'
        data-icon=''
        aria-label={label}
        aria-disabled={off || undefined}
        onClick={() => {
          if (!off) setStart(start + by)
        }}>
        <span aria-hidden='true'>{glyph}</span>
      </button>
    )
  }

  return (
    <fieldset
      className={cx('vui-fieldset', className)}
      data-invalid={error ? '' : undefined}
      disabled={disabled}
      {...props}
      aria-describedby={cx(describedBy, noteId) || undefined}>
      <legend id={legendId} className='vui-legend'>
        {legend}
        {required && (
          <span className='vui-required' aria-hidden='true'>
            {' '}*
          </span>
        )}
      </legend>
      <div className='vui-hoa-giap-header'>
        {jump(labels?.previous ?? words.previous, '‹', -60)}
        <div className='vui-hoa-giap-range' id={rangeId} aria-live='polite'>
          {start} – {start + 59}
        </div>
        {jump(labels?.next ?? words.next, '›', 60)}
      </div>
      <div
        ref={group}
        className='vui-hoa-giap'
        role='radiogroup'
        aria-labelledby={`${legendId} ${rangeId}`}
        aria-required={required || undefined}
        aria-invalid={error ? true : undefined}
        onKeyDown={onKeyDown}>
        {hoaGiapYears(start).map((year) => (
          <label key={year} className='vui-hoa-giap-year' aria-current={year === today ? 'true' : undefined}>
            <input
              type='radio'
              name={name ?? autoId}
              value={year}
              checked={chosen === year}
              disabled={disabled || year < min || year > max}
              required={required && !offScreen}
              onChange={(event) => {
                onChange?.(event)
                choose(year)
              }}
            />
            <Name year={year} numbered />
            {year === today && <span className='vui-sr-only'>, {labels?.today ?? words.today}</span>}
          </label>
        ))}
      </div>
      {/* Disabled like the radios: a disabled group sends nothing with the form */}
      {offScreen && <input type='hidden' name={name ?? autoId} value={chosen} disabled={disabled} />}
      {error ? (
        <div key='error' id={noteId} className='vui-hint' role='alert'>
          {error}
        </div>
      ) : (
        hint && (
          <div key='hint' id={noteId} className='vui-hint'>
            {hint}
          </div>
        )
      )}
    </fieldset>
  )
}
