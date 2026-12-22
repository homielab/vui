'use client'

import { type ComponentProps, type KeyboardEvent, useEffect, useId, useMemo, useRef, useState, useSyncExternalStore } from 'react'

import { useVuiLocale } from '@/registry/vui/lib/locale'
import { holidays as vietnamHolidays, lunarMonthName, lunarYearName, toLunar, type LunarDate } from '@/registry/vui/lib/lunar'
import { cx } from '@/registry/vui/lib/vui'

/** A chosen range; `end` is null while only the first day is picked. */
export type DateRange = { start: Date; end: Date | null }

/** A day to mark on the grid, with the name read out and listed under it: a holiday, a death anniversary (ngày giỗ). */
export type CalendarHoliday = { date: Date; name: string }

/** Every word the calendar shows or reads out besides what `Intl` names (months, weekdays, dates). */
export interface CalendarLabels {
  prevYear: string
  prevMonth: string
  nextMonth: string
  nextYear: string
  /** A lunar month: "tháng Giêng", "tháng Hai nhuận" / "month 1", "leap month 2". */
  lunarMonth: (month: number, leap: boolean) => string
  /** A lunar year; the can chi name by default: "Bính Ngọ". */
  lunarYear: (year: number) => string
  /** The line under the title, from the lunar months and years already named: "Tháng Chạp, Ất Tỵ" / "Lunar month 12, Ất Tỵ". */
  lunarTitle: (months: string) => string
  /** The lunar date read after the solar one: "âm lịch mùng 1 tháng Giêng" / "lunar day 1, month 1". */
  lunarDate: (day: number, month: string) => string
  /** The small mark on the first day of a lunar month: "1/12", "1/2N" for a leap month. */
  lunarFirstDay: (month: number, leap: boolean) => string
  /** Name of the list of the month's holidays under the grid: "Ngày lễ trong tháng" / "Holidays this month". */
  holidays: string
}

type SingleProps = {
  mode?: 'single'
  value?: Date | null
  defaultValue?: Date | null
  onValueChange?: (value: Date) => void
}
type RangeProps = {
  mode: 'range'
  value?: DateRange | null
  defaultValue?: DateRange | null
  onValueChange?: (value: DateRange) => void
}

export type CalendarProps = Omit<ComponentProps<'div'>, 'defaultValue' | 'onChange' | 'children'> &
  (SingleProps | RangeProps) & {
    /** Language of month and weekday names and of the spoken dates; 'vi' (default) or 'en'. Left out: the VuiProvider's. */
    locale?: string
    /** Show the lunar day under each day, and the lunar months and can chi year under the title. */
    lunar?: boolean
    min?: Date
    max?: Date
    /** Days that can't be picked (still reachable by keyboard, as APG asks). */
    isDateDisabled?: (date: Date) => boolean
    /** The month shown first; defaults to the chosen day, else today. */
    defaultMonth?: Date
    /** The month shown, controlled: any day of it. Goes with onMonthChange, which asks for another. */
    month?: Date
    onMonthChange?: (month: Date) => void
    /** First column: 0 Sunday, 1 Monday (the default, as in Vietnam) … 6 Saturday. */
    weekStartsOn?: 0 | 1 | 2 | 3 | 4 | 5 | 6
    /**
     * Mark holidays: `true` for Vietnam's (Tết, Giỗ Tổ Hùng Vương, 30/4, Trung thu…, named in `locale`),
     * or your own days. A marked day reads its names after the date and they are listed under the grid.
     */
    holidays?: boolean | CalendarHoliday[]
    /** Words to replace, one by one; `locale` picks the Vietnamese or the English set to start from. */
    labels?: Partial<CalendarLabels>
  }

const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate())
const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n)
const sameDay = (a: Date | null | undefined, b: Date | null | undefined) => !!a && !!b && a.getTime() === b.getTime()
/** Same day of another month, clamped to that month's last day (31 Jan + 1 month = 28/29 Feb). */
function addMonths(d: Date, n: number) {
  const last = new Date(d.getFullYear(), d.getMonth() + n + 1, 0).getDate()
  return new Date(d.getFullYear(), d.getMonth() + n, Math.min(d.getDate(), last))
}
// Today's midnight as a number (a stable snapshot), and a wake-up just after each midnight, so a
// calendar left open overnight moves "today" on
const todayNow = () => startOfDay(new Date()).getTime()
function subscribeToday(onChange: () => void) {
  let timer: ReturnType<typeof setTimeout>
  const arm = () => {
    timer = setTimeout(() => {
      onChange()
      arm()
    }, addDays(new Date(todayNow()), 1).getTime() - Date.now() + 1000)
  }
  arm()
  return () => clearTimeout(timer)
}

// The day the server drew as the one that takes Tab, read back from its markup while hydrating:
// the server's clock and time zone may differ from the browser's (the 1st of a month, a page
// built last month), and the first client render must match what is on the page
function serverDay(titleId: string) {
  if (typeof document === 'undefined') return null
  const [y, m, d] = (document.getElementById(titleId)?.dataset.day ?? '').split('-').map(Number)
  return y && m && d ? new Date(y, m - 1, d) : null
}

const lunarOf = (d: Date) => toLunar({ year: d.getFullYear(), month: d.getMonth() + 1, day: d.getDate() })

const cap = (text: string) => text[0].toUpperCase() + text.slice(1)

const WORDS: Record<'vi' | 'en', CalendarLabels> = {
  vi: {
    prevYear: 'Năm trước',
    prevMonth: 'Tháng trước',
    nextMonth: 'Tháng sau',
    nextYear: 'Năm sau',
    lunarMonth: (month, leap) => `tháng ${lunarMonthName(month)}${leap ? ' nhuận' : ''}`,
    lunarYear: lunarYearName,
    lunarTitle: cap,
    lunarDate: (day, month) => `âm lịch ${day <= 10 ? 'mùng ' : ''}${day} ${month}`,
    lunarFirstDay: (month, leap) => `1/${month}${leap ? 'N' : ''}`,
    holidays: 'Ngày lễ trong tháng'
  },
  en: {
    prevYear: 'Previous year',
    prevMonth: 'Previous month',
    nextMonth: 'Next month',
    nextYear: 'Next year',
    lunarMonth: (month, leap) => `${leap ? 'leap ' : ''}month ${month}`,
    lunarYear: lunarYearName,
    lunarTitle: (months) => `Lunar ${months}`,
    lunarDate: (day, month) => `lunar day ${day}, ${month}`,
    lunarFirstDay: (month, leap) => `1/${month}${leap ? 'L' : ''}`,
    holidays: 'Holidays this month'
  }
}

/** "Tháng Chạp Ất Tỵ – tháng Giêng Bính Ngọ": the lunar months a solar month spans. */
function lunarTitle(first: LunarDate, last: LunarDate, words: CalendarLabels) {
  const a = words.lunarMonth(first.month, first.leap)
  const b = words.lunarMonth(last.month, last.leap)
  if (first.month === last.month && first.leap === last.leap) return words.lunarTitle(`${a}, ${words.lunarYear(first.year)}`)
  if (first.year === last.year) return words.lunarTitle(`${a} – ${b}, ${words.lunarYear(first.year)}`)
  return words.lunarTitle(`${a} ${words.lunarYear(first.year)} – ${b} ${words.lunarYear(last.year)}`)
}

/** A month grid to pick a day or a range (APG date grid), with an optional lunar calendar. */
export function Calendar(props: CalendarProps) {
  const {
    mode = 'single',
    value,
    defaultValue,
    onValueChange,
    locale: ownLocale,
    lunar = false,
    min,
    max,
    isDateDisabled,
    defaultMonth,
    month: shownMonth,
    onMonthChange,
    weekStartsOn = 1,
    holidays = false,
    labels,
    className,
    ...rest
  } = props
  const provided = useVuiLocale()
  const locale = ownLocale ?? provided ?? 'vi'
  const vi = locale.toLowerCase().startsWith('vi')
  const words = { ...(vi ? WORDS.vi : WORDS.en), ...labels }
  const titleId = `${useId()}-title`
  // Null on the server and while hydrating (the server's clock and time zone may differ), so
  // "today" is marked by the browser's clock only
  const todayTime = useSyncExternalStore(subscribeToday, todayNow, () => null)
  const today = useMemo(() => (todayTime === null ? null : new Date(todayTime)), [todayTime])
  const minDay = min && startOfDay(min)
  const maxDay = max && startOfDay(max)

  const [own, setOwn] = useState<Date | DateRange | null>(defaultValue ?? null)
  const current = (value !== undefined ? value : own) as Date | DateRange | null
  // Days are compared at midnight, so a value that carries a time of day (new Date()) still matches its cell
  const rawRange = mode === 'range' ? (current as DateRange | null) : null
  const range = rawRange && { start: startOfDay(rawRange.start), end: rawRange.end && startOfDay(rawRange.end) }
  const rawSingle = mode === 'single' ? (current as Date | null) : null
  const single = rawSingle && startOfDay(rawSingle)
  const anchor = range?.start ?? single ?? null

  const clamp = (d: Date) => (minDay && d < minDay ? minDay : maxDay && d > maxDay ? maxDay : d)
  const [drawn] = useState(() => serverDay(titleId))
  const [focusedDay, setFocused] = useState(() => clamp(startOfDay(shownMonth ?? defaultMonth ?? anchor ?? today ?? drawn ?? new Date())))
  // With no month or day given, the server's month was only a guess: once hydrated, go to the browser's today
  const [catchUp, setCatchUp] = useState(drawn !== null && !shownMonth && !defaultMonth && !anchor)
  if (catchUp && today) {
    setCatchUp(false)
    setFocused(clamp(today))
  }
  // A controlled value changed from outside (a reset, a "Today" button, a typed date): show its month
  const anchorTime = value !== undefined && anchor ? anchor.getTime() : null
  const [followed, setFollowed] = useState(anchorTime)
  if (anchorTime !== followed) {
    setFollowed(anchorTime)
    if (anchor) setFocused(clamp(anchor))
  }
  // A controlled month wins: the day that takes Tab is the same day of that month
  const inShown = !shownMonth || (shownMonth.getFullYear() === focusedDay.getFullYear() && shownMonth.getMonth() === focusedDay.getMonth())
  const focused = inShown
    ? focusedDay
    : addMonths(focusedDay, (shownMonth.getFullYear() - focusedDay.getFullYear()) * 12 + shownMonth.getMonth() - focusedDay.getMonth())
  const focusedTime = focused.getTime()
  const moveFocus = useRef(false)
  const grid = useRef<HTMLTableElement>(null)
  const year = focused.getFullYear()
  const month = focused.getMonth()

  useEffect(() => {
    if (!moveFocus.current) return
    moveFocus.current = false
    grid.current?.querySelector<HTMLButtonElement>('button[tabindex="0"]')?.focus()
  }, [focusedTime])

  const go = (next: Date, focus: boolean) => {
    const day = clamp(startOfDay(next))
    if (day.getMonth() !== month || day.getFullYear() !== year) onMonthChange?.(new Date(day.getFullYear(), day.getMonth(), 1))
    moveFocus.current = focus
    setFocused(day)
  }

  const disabled = (d: Date) => (minDay && d < minDay) || (maxDay && d > maxDay) || !!isDateDisabled?.(d)

  const pick = (d: Date) => {
    go(d, false)
    if (disabled(d)) return
    if (mode === 'single') {
      if (value === undefined) setOwn(d)
      ;(onValueChange as SingleProps['onValueChange'])?.(d)
      return
    }
    let next: DateRange
    if (!range || range.end) next = { start: d, end: null }
    else next = d < range.start ? { start: d, end: range.start } : { start: range.start, end: d }
    if (value === undefined) setOwn(next)
    ;(onValueChange as RangeProps['onValueChange'])?.(next)
  }

  const onKeyDown = (event: KeyboardEvent<HTMLTableElement>) => {
    const rtl = getComputedStyle(event.currentTarget).direction === 'rtl'
    const side = rtl ? -1 : 1
    const weekday = (focused.getDay() - weekStartsOn + 7) % 7
    const moves: Record<string, () => Date> = {
      ArrowRight: () => addDays(focused, side),
      ArrowLeft: () => addDays(focused, -side),
      ArrowDown: () => addDays(focused, 7),
      ArrowUp: () => addDays(focused, -7),
      Home: () => addDays(focused, -weekday),
      End: () => addDays(focused, 6 - weekday),
      PageUp: () => addMonths(focused, event.shiftKey ? -12 : -1),
      PageDown: () => addMonths(focused, event.shiftKey ? 12 : 1),
    }
    const move = moves[event.key]
    // Alt + arrow, Cmd + arrow and Ctrl + arrow belong to the browser and the system
    if (!move || event.altKey || event.metaKey || event.ctrlKey) return
    event.preventDefault()
    go(move(), true)
  }

  const first = new Date(year, month, 1)
  const days = new Date(year, month + 1, 0).getDate()
  const lead = (first.getDay() - weekStartsOn + 7) % 7
  const cells: Array<Date | null> = [
    ...Array.from({ length: lead }, () => null),
    ...Array.from({ length: days }, (_, i) => new Date(year, month, i + 1)),
  ]
  while (cells.length % 7) cells.push(null)
  const weeks = Array.from({ length: cells.length / 7 }, (_, i) => cells.slice(i * 7, i * 7 + 7))

  const monthTitle = new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric' }).format(first)
  const fullDate = new Intl.DateTimeFormat(locale, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
  const weekdayName = (style: 'long' | 'short' | 'narrow') => new Intl.DateTimeFormat(locale, { weekday: style })
  // 7 January 2024 was a Sunday
  const heads = Array.from({ length: 7 }, (_, i) => new Date(2024, 0, 7 + weekStartsOn + i))
  // Names of the marked days of the shown month, by day of the month
  const marked = new Map<number, string[]>()
  const mark = (day: number, name: string) => marked.set(day, [...(marked.get(day) ?? []), name])
  if (holidays === true) {
    for (const h of vietnamHolidays(year)) if (h.date.month === month + 1) mark(h.date.day, vi ? h.name : h.en)
  } else if (holidays) {
    for (const h of holidays) if (h.date.getFullYear() === year && h.date.getMonth() === month) mark(h.date.getDate(), h.name)
  }
  const dayMonth = new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'numeric' })
  const subtitle = lunar ? lunarTitle(lunarOf(first), lunarOf(new Date(year, month, days)), words) : null

  const before = new Date(year, month, 0)
  const after = new Date(year, month + 1, 1)
  const navOff = {
    prevYear: !!minDay && new Date(year - 1, month + 1, 0) < minDay,
    prevMonth: !!minDay && before < minDay,
    nextMonth: !!maxDay && after > maxDay,
    nextYear: !!maxDay && new Date(year + 1, month, 1) > maxDay,
  }
  const nav = (key: keyof typeof navOff, label: string, step: number) => (
    <button
      type='button'
      className='vui-btn' data-variant='quiet' data-size='sm' data-icon
      aria-label={words[key]}
      // aria-disabled, not disabled: the button keeps focus when the last month in range is reached
      aria-disabled={navOff[key] || undefined}
      onClick={() => {
        if (!navOff[key]) go(addMonths(focused, step), false)
      }}>
      <span aria-hidden='true'>{label}</span>
    </button>
  )

  return (
    <div className={cx('vui-calendar', className)} data-lunar={lunar ? '' : undefined} {...rest}>
      <div className='vui-calendar-header'>
        {nav('prevYear', '«', -12)}
        {nav('prevMonth', '‹', -1)}
        <div
          className='vui-calendar-title'
          id={titleId}
          aria-live='polite'
          data-day={`${focused.getFullYear()}-${month + 1}-${focused.getDate()}`}>
          {cap(monthTitle)}
          {subtitle && <span className='vui-calendar-subtitle'>{subtitle}</span>}
        </div>
        {nav('nextMonth', '›', 1)}
        {nav('nextYear', '»', 12)}
      </div>
      <table
        ref={grid}
        className='vui-calendar-grid'
        role='grid'
        aria-labelledby={titleId}
        aria-multiselectable={mode === 'range' || undefined}
        onKeyDown={onKeyDown}>
        <thead>
          <tr>
            {heads.map((d) => (
              <th key={d.getDay()} scope='col' abbr={weekdayName('long').format(d)}>
                {weekdayName(vi ? 'narrow' : 'short').format(d)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {weeks.map((week, w) => (
            <tr key={w}>
              {week.map((d, i) => {
                if (!d) return <td key={i} />
                const end = range?.end ?? null
                const inRange = !!range && !!end && d >= range.start && d <= end
                const selected = sameDay(d, single) || sameDay(d, range?.start) || inRange
                const edge =
                  range && end && !sameDay(range.start, end)
                    ? sameDay(d, range.start)
                      ? 'start'
                      : sameDay(d, end)
                        ? 'end'
                        : inRange
                          ? 'middle'
                          : undefined
                    : undefined
                const l = lunar ? lunarOf(d) : null
                const off = disabled(d)
                const names = marked.get(d.getDate())
                return (
                  <td key={i} aria-selected={selected} data-range={edge}>
                    <button
                      type='button'
                      className='vui-calendar-day'
                      tabIndex={sameDay(d, focused) ? 0 : -1}
                      aria-label={[fullDate.format(d), ...(names ?? []), l && words.lunarDate(l.day, words.lunarMonth(l.month, l.leap))]
                        .filter(Boolean)
                        .join(', ')}
                      aria-current={today && sameDay(d, today) ? 'date' : undefined}
                      aria-disabled={off || undefined}
                      data-lunar-day={l && (l.day === 1 || l.day === 15) ? l.day : undefined}
                      data-holiday={names ? '' : undefined}
                      onClick={() => pick(d)}>
                      {d.getDate()}
                      {l && (
                        <span className='vui-calendar-lunar' aria-hidden='true'>
                          {l.day === 1 ? words.lunarFirstDay(l.month, l.leap) : l.day}
                        </span>
                      )}
                    </button>
                  </td>
                )
              })}
            </tr>
          ))}
        </tbody>
      </table>
      {marked.size > 0 && (
        <ul className='vui-calendar-holidays' aria-label={words.holidays}>
          {[...marked].sort(([a], [b]) => a - b).map(([day, names]) => (
            <li key={day}>
              <span className='vui-calendar-holiday-date'>{dayMonth.format(new Date(year, month, day))}</span> {names.join(', ')}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
