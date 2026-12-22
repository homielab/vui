'use client'

import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'

import { useVuiLocale } from '@/registry/vui/lib/locale'
import { cx, onFormReset } from '@/registry/vui/lib/vui'
import { Calendar, type CalendarLabels, type DateRange } from '@/registry/vui/ui/calendar'
import { Popover, PopoverContent, PopoverTrigger } from '@/registry/vui/ui/popover'

type Part = 'day' | 'month' | 'year'

/** The order of day, month and year and the mark between them in a locale: vi → day/month/year, en → month/day/year. */
function dateShape(locale: string) {
  const parts = new Intl.DateTimeFormat(locale, { day: '2-digit', month: '2-digit', year: 'numeric' }).formatToParts(new Date(2026, 10, 22))
  const order = parts.map((p) => p.type).filter((type): type is Part => type === 'day' || type === 'month' || type === 'year')
  const separator = parts.find((p) => p.type === 'literal')?.value.trim() || '/'
  return { order: order.length === 3 ? order : (['day', 'month', 'year'] as Part[]), separator }
}

const pad = (n: number, width: number) => String(n).padStart(width, '0')

/** The value a form sends: 'yyyy-mm-dd' in local time, '' for no date. */
export function toISODate(date: Date | null | undefined) {
  return date ? `${pad(date.getFullYear(), 4)}-${pad(date.getMonth() + 1, 2)}-${pad(date.getDate(), 2)}` : ''
}

/** A date as it is typed: '17/02/2026' in vi, '02/17/2026' in en. */
export function formatDate(date: Date | null | undefined, locale = 'vi') {
  if (!date) return ''
  const { order, separator } = dateShape(locale)
  const text = { day: pad(date.getDate(), 2), month: pad(date.getMonth() + 1, 2), year: pad(date.getFullYear(), 4) }
  return order.map((part) => text[part]).join(separator)
}

/** The pattern to show as a placeholder or in a hint: 'dd/mm/yyyy' in vi. */
export function datePattern(locale = 'vi') {
  const { order, separator } = dateShape(locale)
  const text = { day: 'dd', month: 'mm', year: 'yyyy' }
  return order.map((part) => text[part]).join(separator)
}

/**
 * Reads a typed date in the locale's order. Any of / . - or a space may sit between the numbers,
 * day and month may have one digit, eight digits in a row work too (17022026), and so does a
 * pasted yyyy-mm-dd. Returns null for anything else, and for days that don't exist (31/02).
 */
export function parseDate(text: string, locale = 'vi'): Date | null {
  const typed = text.trim()
  if (!/^\d[\d\s./-]*$/.test(typed)) return null
  const { order } = dateShape(locale)
  let found: Partial<Record<Part, string>> = {}
  const iso = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(typed)
  if (iso) found = { year: iso[1], month: iso[2], day: iso[3] }
  else if (/^\d{8}$/.test(typed)) {
    let at = 0
    for (const part of order) {
      const width = part === 'year' ? 4 : 2
      found[part] = typed.slice(at, at + width)
      at += width
    }
  } else {
    const numbers = typed.split(/[\s./-]+/).filter(Boolean)
    if (numbers.length !== 3) return null
    order.forEach((part, i) => (found[part] = numbers[i]))
  }
  if (found.year?.length !== 4 || !found.month || found.month.length > 2 || !found.day || found.day.length > 2) return null
  const [year, month, day] = [Number(found.year), Number(found.month), Number(found.day)]
  const date = new Date(year, month - 1, day)
  // 31/02 rolls over to March, and years under 100 land in the 1900s: neither is what was typed
  if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) return null
  return date
}

export interface DatePickerLabels {
  /** Name of the button that opens the calendar. */
  open?: string
  /** Name of the button that empties the field. */
  clear?: string
  /** Name of the popover that holds the calendar. */
  calendar?: string
  /** Names of the two inputs of a range. */
  start?: string
  end?: string
  /** What was typed is not a date: (pattern 'dd/mm/yyyy', example '17/02/2026') => message. */
  invalid?: (pattern: string, example: string) => ReactNode
  /** Before `min`: (the first day allowed, as typed) => message. */
  tooEarly?: (min: string) => ReactNode
  /** After `max`. */
  tooLate?: (max: string) => ReactNode
  /** A day `isDateDisabled` refuses. */
  unavailable?: ReactNode
  /** A range with an end but no start. */
  startMissing?: ReactNode
}

const WORDS: Record<'vi' | 'en', Required<DatePickerLabels>> = {
  vi: {
    open: 'Mở lịch',
    clear: 'Xoá ngày',
    calendar: 'Chọn ngày',
    start: 'Từ ngày',
    end: 'Đến ngày',
    invalid: (pattern, example) => `Nhập ngày theo dạng ${pattern}, ví dụ ${example}.`,
    tooEarly: (min) => `Chọn ngày từ ${min} trở đi.`,
    tooLate: (max) => `Chọn ngày từ ${max} trở về trước.`,
    unavailable: 'Ngày này không chọn được, hãy chọn ngày khác.',
    startMissing: 'Nhập ngày bắt đầu.'
  },
  en: {
    open: 'Open the calendar',
    clear: 'Clear the date',
    calendar: 'Choose a date',
    start: 'From',
    end: 'To',
    invalid: (pattern, example) => `Enter the date as ${pattern}, for example ${example}.`,
    tooEarly: (min) => `Choose ${min} or a later day.`,
    tooLate: (max) => `Choose ${max} or an earlier day.`,
    unavailable: 'This day can’t be chosen; pick another one.',
    startMissing: 'Enter the first day.'
  }
}

type SingleProps = {
  mode?: 'single'
  value?: Date | null
  defaultValue?: Date | null
  /** null when the field is emptied. */
  onValueChange?: (value: Date | null) => void
  /** The form gets this field as yyyy-mm-dd. */
  name?: string
}
type RangeProps = {
  mode: 'range'
  value?: DateRange | null
  defaultValue?: DateRange | null
  onValueChange?: (value: DateRange | null) => void
  /** The form gets the two ends as yyyy-mm-dd under these names. */
  startName?: string
  endName?: string
}

export type DatePickerProps = (SingleProps | RangeProps) & {
  /** Always shown. */
  label: ReactNode
  hint?: ReactNode
  /** Replaces the hint and the component's own message about a wrong date; read out when it appears. */
  error?: ReactNode
  /** Order of the typed date and language of the calendar: 'vi' (default, dd/mm/yyyy) or another locale ('en': mm/dd/yyyy). Left out: the VuiProvider's. */
  locale?: string
  /** Show the lunar calendar in the popover. */
  lunar?: boolean
  min?: Date
  max?: Date
  isDateDisabled?: (date: Date) => boolean
  /** Defaults to the locale's pattern, 'dd/mm/yyyy'. */
  placeholder?: string
  required?: boolean
  disabled?: boolean
  readOnly?: boolean
  /** Words read out or shown; Vietnamese by default, English for other locales. */
  labels?: DatePickerLabels
  /** Words of the calendar in the popover (month buttons, lunar dates): Calendar's `labels`. */
  calendarLabels?: Partial<CalendarLabels>
  id?: string
  /** Classes for the input(s); fieldClassName for the wrapper. */
  className?: string
  fieldClassName?: string
  'aria-describedby'?: string
}

const cross = (
  <svg width='12' height='12' viewBox='0 0 12 12' fill='none' stroke='currentColor' strokeWidth='1.6' strokeLinecap='round' aria-hidden='true'>
    <path d='M2.5 2.5l7 7M9.5 2.5l-7 7' />
  </svg>
)

const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate())

/**
 * A date typed by hand (dd/mm/yyyy in vi) or picked from a Calendar in a popover: one day, or a
 * range with `mode='range'`. ↓ in the field or the button opens the calendar, Esc closes it and
 * focus returns to the field. The form gets yyyy-mm-dd. A date that can't be read, or outside
 * min / max, marks the field invalid with a message and keeps the form from being sent.
 */
export function DatePicker(props: DatePickerProps) {
  const {
    mode = 'single',
    value,
    defaultValue,
    onValueChange,
    label,
    hint,
    error,
    locale: ownLocale,
    lunar = false,
    min,
    max,
    isDateDisabled,
    placeholder,
    required,
    disabled = false,
    readOnly = false,
    labels,
    calendarLabels,
    id,
    className,
    fieldClassName,
    'aria-describedby': describedBy
  } = props
  const provided = useVuiLocale()
  const locale = ownLocale ?? provided ?? 'vi'
  const isRange = mode === 'range'
  const words = { ...(locale.toLowerCase().startsWith('vi') ? WORDS.vi : WORDS.en), ...labels }
  const autoId = useId()
  const inputId = id ?? autoId
  const labelId = `${inputId}-label`

  const [own, setOwn] = useState<Date | DateRange | null>(defaultValue ?? null)
  const current = value !== undefined ? value : own
  const start = current ? startOfDay(isRange ? (current as DateRange).start : (current as Date)) : null
  const rangeEnd = isRange ? ((current as DateRange | null)?.end ?? null) : null
  const end = rangeEnd && startOfDay(rangeEnd)

  // What is being typed, per input; null shows the value. A new value drops what was typed.
  const [drafts, setDrafts] = useState<[string | null, string | null]>([null, null])
  const [problem, setProblem] = useState<{ at: 0 | 1; message: ReactNode } | null>(null)
  const valueKey = `${toISODate(start)}/${toISODate(end)}`
  const [seenKey, setSeenKey] = useState(valueKey)
  if (seenKey !== valueKey) {
    setSeenKey(valueKey)
    setDrafts([null, null])
    setProblem(null)
  }

  const [open, setOpen] = useState(false)
  const frame = useRef<HTMLDivElement>(null)
  const startInput = useRef<HTMLInputElement>(null)
  const endInput = useRef<HTMLInputElement>(null)
  const calendar = useRef<HTMLDivElement>(null)

  // The browser's own validation then stops the form, as it does for a native date field;
  // also under an `error` of your own, which only replaces the message shown
  // form.reset() brings back defaultValue and drops what was typed
  // (the latest props through a ref: an inline defaultValue is a new object on every render,
  // and the listener is attached once)
  const reset = useRef(() => {})
  useEffect(() => {
    reset.current = () => {
      if (value === undefined) setOwn(defaultValue ?? null)
      setDrafts([null, null])
      setProblem(null)
    }
  })
  useEffect(() => onFormReset(startInput.current, () => reset.current()), [])

  const fault = problem ? problem.at : null
  useEffect(() => {
    startInput.current?.setCustomValidity(fault === 0 ? ' ' : '')
    endInput.current?.setCustomValidity(fault === 1 ? ' ' : '')
  }, [fault])

  const texts = [drafts[0] ?? formatDate(start, locale), drafts[1] ?? formatDate(end, locale)]

  const change = (next: Date | DateRange | null) => {
    setDrafts([null, null])
    setProblem(null)
    if (value === undefined) setOwn(next)
    ;(onValueChange as ((value: Date | DateRange | null) => void) | undefined)?.(next)
  }

  /** Why a day can't be taken, or null. */
  const refusal = (day: Date): ReactNode => {
    if (min && day < startOfDay(min)) return words.tooEarly(formatDate(min, locale))
    if (max && day > startOfDay(max)) return words.tooLate(formatDate(max, locale))
    if (isDateDisabled?.(day)) return words.unavailable
    return null
  }

  /** Turns what was typed into the value; false when it can't be. */
  const commit = () => {
    if (drafts[0] === null && drafts[1] === null) return !problem
    const days: Array<Date | null> = []
    for (const at of [0, 1] as const) {
      const typed = texts[at].trim()
      const day = typed ? parseDate(typed, locale) : null
      const message = typed && !day ? words.invalid(datePattern(locale), formatDate(new Date(2026, 1, 17), locale)) : day && refusal(day)
      if (message) {
        setProblem({ at, message })
        return false
      }
      days.push(day)
    }
    const [first, second] = days
    if (!isRange) change(first)
    else if (!first && second) {
      setProblem({ at: 0, message: words.startMissing })
      return false
    } else if (!first) change(null)
    else change(second && second < first ? { start: second, end: first } : { start: first, end: second })
    return true
  }

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowDown' && !disabled && !readOnly) {
      event.preventDefault()
      setOpen(true)
    }
    // Enter sends the form: only with a date that was understood
    if (event.key === 'Enter' && !commit()) event.preventDefault()
  }

  const input = (at: 0 | 1) => (
    <input
      ref={at === 0 ? startInput : endInput}
      id={at === 0 ? inputId : `${inputId}-end`}
      className={cx('vui-date-picker-input', className)}
      type='text'
      inputMode='numeric'
      autoComplete='off'
      placeholder={placeholder ?? datePattern(locale)}
      value={texts[at]}
      required={required}
      disabled={disabled}
      readOnly={readOnly}
      aria-label={isRange ? (at === 0 ? words.start : words.end) : undefined}
      aria-invalid={error || problem?.at === at ? true : undefined}
      aria-describedby={cx(describedBy, noteId) || undefined}
      onChange={(event) => {
        const text = event.currentTarget.value
        setDrafts((old) => (at === 0 ? [text, old[1]] : [old[0], text]))
      }}
      onBlur={commit}
      onKeyDown={onKeyDown}
    />
  )

  const shownError = error || problem?.message
  const noteId = shownError || hint ? `${inputId}-note` : undefined
  const editable = !disabled && !readOnly
  const sent = (day: Date | null) => (problem ? '' : toISODate(day))

  const shared = {
    ref: calendar,
    locale,
    lunar,
    min,
    max,
    isDateDisabled,
    labels: calendarLabels
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <div className={cx('vui-field', fieldClassName)} data-invalid={shownError ? '' : undefined}>
        <label className='vui-label' id={labelId} htmlFor={inputId}>
          {label}
          {required && (
            <span className='vui-required' aria-hidden='true'>
              {' '}*
            </span>
          )}
        </label>
        <div ref={frame} className='vui-date-picker' role={isRange ? 'group' : undefined} aria-labelledby={isRange ? labelId : undefined}>
          {input(0)}
          {isRange && (
            <span className='vui-date-picker-separator' aria-hidden='true'>
              –
            </span>
          )}
          {isRange && input(1)}
          {editable && (texts[0] || texts[1]) && (
            <button
              type='button'
              className='vui-date-picker-clear'
              aria-label={words.clear}
              onClick={() => {
                change(null)
                startInput.current?.focus()
              }}>
              {cross}
            </button>
          )}
          <PopoverTrigger className='vui-date-picker-trigger' aria-label={words.open} disabled={!editable}>
            <span className='vui-date-picker-icon' aria-hidden='true' />
          </PopoverTrigger>
        </div>
        {props.mode === 'range' ? (
          <>
            {props.startName && <input type='hidden' name={props.startName} value={sent(start)} disabled={disabled} />}
            {props.endName && <input type='hidden' name={props.endName} value={sent(end)} disabled={disabled} />}
          </>
        ) : (
          props.name && <input type='hidden' name={props.name} value={sent(start)} disabled={disabled} />
        )}
        {shownError ? (
          <div key='error' id={noteId} className='vui-hint' role='alert'>
            {shownError}
          </div>
        ) : (
          hint && (
            <div key='hint' id={noteId} className='vui-hint'>
              {hint}
            </div>
          )
        )}
      </div>
      <PopoverContent
        className='vui-date-picker-popup'
        anchor={frame}
        align='end'
        sideOffset={6}
        aria-label={words.calendar}
        // APG date picker dialog: focus starts on the chosen day (else today) and goes back to the field
        initialFocus={() => calendar.current?.querySelector<HTMLElement>('button[tabindex="0"]')}
        finalFocus={startInput}>
        {isRange ? (
          <Calendar
            {...shared}
            mode='range'
            value={start ? { start, end } : null}
            onValueChange={(next) => {
              change(next)
              if (next.end) setOpen(false)
            }}
          />
        ) : (
          <Calendar
            {...shared}
            value={start}
            onValueChange={(next) => {
              change(next)
              setOpen(false)
            }}
          />
        )}
      </PopoverContent>
    </Popover>
  )
}
