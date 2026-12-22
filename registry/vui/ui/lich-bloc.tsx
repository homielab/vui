'use client'

import { useState, type ComponentProps } from 'react'

import {
  dayName,
  holidays as vietnamHolidays,
  lunarMonthCanChi,
  lunarMonthDays,
  lunarMonthName,
  lunarYearName,
  solarTermOn,
  toLunar,
  type SolarTerm
} from '@/registry/vui/lib/lunar'
import { useVuiLocale } from '@/registry/vui/lib/locale'
import { cx } from '@/registry/vui/lib/vui'

/** A day to print in red with its name: a holiday, a death anniversary (ngày giỗ). The same shape as Calendar's. */
export type LichBlocHoliday = { date: Date; name: string }

/** Every word on the sheet besides what `Intl` names (the month in English, the weekday, the full date). */
export interface LichBlocLabels {
  /** The solar month on the binding: "Tháng 2"; null leaves it to `Intl` ("February"). */
  month: ((month: number) => string) | null
  /** The lunar month under the lunar day: "Tháng Giêng (đủ)", "Tháng Sáu nhuận (thiếu)". */
  lunarMonth: (month: number, leap: boolean, days: 29 | 30) => string
  /** The lunar date in the accessible name: "mùng 1 tháng Giêng (đủ) năm Bính Ngọ". */
  lunarDate: (day: number, month: number, leap: boolean, days: 29 | 30, yearName: string) => string
  /** The can chi of the day: "Ngày Nhâm Tuất". */
  dayName: (name: string) => string
  /** The can chi of the lunar month: "Tháng Canh Dần". */
  monthName: (name: string) => string
  /** The can chi of the lunar year: "Năm Bính Ngọ". */
  yearName: (name: string) => string
  /** The solar term that begins on the day: "Tiết Đông chí". */
  term: (term: SolarTerm) => string
  previous: string
  next: string
  today: string
}

const WORDS: Record<'vi' | 'en', LichBlocLabels> = {
  vi: {
    month: (month) => `Tháng ${month}`,
    lunarMonth: (month, leap, days) => `Tháng ${lunarMonthName(month)}${leap ? ' nhuận' : ''} (${days === 30 ? 'đủ' : 'thiếu'})`,
    lunarDate: (day, month, leap, days, yearName) =>
      `${day <= 10 ? 'mùng' : 'ngày'} ${day} tháng ${lunarMonthName(month)}${leap ? ' nhuận' : ''} (${days === 30 ? 'đủ' : 'thiếu'}) năm ${yearName}`,
    dayName: (name) => `Ngày ${name}`,
    monthName: (name) => `Tháng ${name}`,
    yearName: (name) => `Năm ${name}`,
    term: (term) => `Tiết ${term.name}`,
    previous: 'Ngày trước',
    next: 'Ngày sau',
    today: 'Hôm nay'
  },
  en: {
    month: null,
    lunarMonth: (month, leap, days) => `${leap ? 'Leap month' : 'Month'} ${month} (${days} days)`,
    lunarDate: (day, month, leap, days, yearName) =>
      `lunar day ${day} of ${leap ? 'leap month' : 'month'} ${month} (${days} days), year ${yearName}`,
    dayName: (name) => `Day ${name}`,
    monthName: (name) => `Month ${name}`,
    yearName: (name) => `Year ${name}`,
    term: (term) => `${term.en} (${term.name})`,
    previous: 'Previous day',
    next: 'Next day',
    today: 'Today'
  }
}

export interface LichBlocProps extends Omit<ComponentProps<'div'>, 'children'> {
  /** The day shown, controlled; change it in `onDateChange`. */
  date?: Date
  /** The day shown first when uncontrolled; today when left out (pass a date when rendering on a server). */
  defaultDate?: Date
  onDateChange?: (date: Date) => void
  /**
   * Days printed in red with their name: `true` (the default) for Vietnam's holidays, named in `locale`;
   * an array for your own; `false` for none. Sundays are red either way.
   */
  holidays?: boolean | LichBlocHoliday[]
  /** A BCP 47 tag for the weekday and the full date; 'vi…' picks the Vietnamese words, anything else the English. Left out: the VuiProvider's, else 'vi'. */
  locale?: string
  /** Words to replace, one by one. */
  labels?: Partial<LichBlocLabels>
  /** Buttons under the sheet to turn to the day before, the day after and back to today. */
  navigation?: boolean
}

const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate())
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)

/**
 * One sheet of the tear-off wall calendar (lịch bloc): the solar day, with its lunar date, the can chi of
 * the day, month and year, the solar term when one begins that day, and the holiday's name.
 */
export function LichBloc({
  date,
  defaultDate,
  onDateChange,
  holidays = true,
  locale: ownLocale,
  labels,
  navigation = false,
  className,
  ...props
}: LichBlocProps) {
  const provided = useVuiLocale()
  const [own, setOwn] = useState(() => startOfDay(defaultDate ?? new Date()))
  // Which way the last turn went; none until a button is pressed, so the first sheet does not move
  const [turn, setTurn] = useState<'next' | 'previous' | null>(null)
  const day = date ? startOfDay(date) : own
  const locale = ownLocale ?? provided ?? 'vi'
  const vi = locale.toLowerCase().startsWith('vi')
  const words = { ...(vi ? WORDS.vi : WORDS.en), ...labels }

  const solar = { year: day.getFullYear(), month: day.getMonth() + 1, day: day.getDate() }
  const lunar = toLunar(solar)
  const days = lunarMonthDays(solar)
  const yearName = lunarYearName(lunar.year)
  const term = solarTermOn(solar)
  const names =
    holidays === true
      ? vietnamHolidays(solar.year)
          .filter((h) => h.date.month === solar.month && h.date.day === solar.day)
          .map((h) => (vi ? h.name : h.en))
      : holidays
        ? holidays.filter((h) => startOfDay(h.date).getTime() === day.getTime()).map((h) => h.name)
        : []

  const weekday = cap(new Intl.DateTimeFormat(locale, { weekday: 'long' }).format(day))
  const month = words.month?.(solar.month) ?? cap(new Intl.DateTimeFormat(locale, { month: 'long' }).format(day))
  const canChi = [words.dayName(dayName(solar)), words.monthName(lunarMonthCanChi(lunar)), words.yearName(yearName)]
  const name = [
    cap(new Intl.DateTimeFormat(locale, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(day)),
    ...names,
    words.lunarDate(lunar.day, lunar.month, lunar.leap, days, yearName),
    canChi[0],
    canChi[1],
    term && words.term(term)
  ]
    .filter(Boolean)
    .join(', ')

  const go = (to: Date) => {
    if (to.getTime() === day.getTime()) return
    setTurn(to > day ? 'next' : 'previous')
    setOwn(to)
    onDateChange?.(to)
  }
  const step = (by: number) => go(new Date(day.getFullYear(), day.getMonth(), day.getDate() + by))

  return (
    <div
      className={cx('vui-lich-bloc', className)}
      data-red={day.getDay() === 0 || names.length ? '' : undefined}
      data-turn={turn ?? undefined}
      {...props}>
      {/* A new sheet per day replays the turn (none with reduced motion) */}
      <div className='vui-lich-bloc-sheet' role='img' aria-label={name} key={day.getTime()} suppressHydrationWarning>
        <div className='vui-lich-bloc-head'>
          <span>{month}</span>
          <span>{solar.year}</span>
        </div>
        <div className='vui-lich-bloc-day'>{solar.day}</div>
        <div className='vui-lich-bloc-weekday'>{weekday}</div>
        {names.length > 0 && <div className='vui-lich-bloc-holiday'>{names.join(', ')}</div>}
        <div className='vui-lich-bloc-lunar'>
          <div className='vui-lich-bloc-lunar-day'>
            <span className='vui-lich-bloc-lunar-number'>{lunar.day}</span>
            <span className='vui-lich-bloc-lunar-month'>{words.lunarMonth(lunar.month, lunar.leap, days)}</span>
          </div>
          <ul className='vui-lich-bloc-canchi'>
            {canChi.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        </div>
        {term && <div className='vui-lich-bloc-term'>{words.term(term)}</div>}
      </div>
      {navigation && (
        <div className='vui-lich-bloc-nav'>
          <button type='button' className='vui-btn' data-variant='quiet' data-size='sm' data-icon aria-label={words.previous} onClick={() => step(-1)}>
            <span aria-hidden='true'>‹</span>
          </button>
          <button type='button' className='vui-btn' data-variant='quiet' data-size='sm' onClick={() => go(startOfDay(new Date()))}>
            {words.today}
          </button>
          <button type='button' className='vui-btn' data-variant='quiet' data-size='sm' data-icon aria-label={words.next} onClick={() => step(1)}>
            <span aria-hidden='true'>›</span>
          </button>
          {/* Says the new day after a turn; empty before, so the sheet is not read twice */}
          <span className='vui-sr-only' aria-live='polite'>
            {turn ? name : ''}
          </span>
        </div>
      )}
    </div>
  )
}
