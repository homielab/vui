'use client'

import { formatVND } from '@homielab/vui/vnd'
import { useVuiLocale, type VuiLocale } from '@homielab/vui-react/locale'

import { useMaybeAdmin } from './provider.js'

/** A Date, milliseconds, or the text an API gives: '2026-12-29T09:05:00Z'. */
type When = Date | number | string | null | undefined
type Amount = number | null | undefined

export interface FormatOptions {
  /** 'Asia/Ho_Chi_Minh'. Default: that of the device. */
  timeZone?: string
}

export interface Format {
  /** 1234.5 → '1.234,5' */
  number: (value: Amount, options?: Intl.NumberFormatOptions) => string
  /** 1536 → '1,5 KB' */
  bytes: (value: Amount) => string
  /** '1.250.000 ₫', written the Vietnamese way in both languages. */
  vnd: (value: Amount) => string
  /** '29/12/2026' */
  date: (value: When) => string
  /** '09:05' */
  time: (value: When) => string
  /** '29/12/2026 09:05' */
  dateTime: (value: When) => string
  /** Milliseconds in the two largest units: 3900000 → '1 giờ 5 phút'. Under a second in milliseconds. */
  duration: (milliseconds: Amount) => string
  /** '5 phút trước' */
  relative: (value: When, now?: Date | number) => string
}

/** Stands for a value that is missing. */
const NONE = '–'
const BYTES = ['B', 'KB', 'MB', 'GB', 'TB', 'PB']
const UNITS = [
  ['day', 86_400_000],
  ['hour', 3_600_000],
  ['minute', 60_000],
  ['second', 1000],
  ['millisecond', 1]
] as const
const SPANS = [['year', 365 * 86_400_000], ['month', 30 * 86_400_000], UNITS[0], UNITS[1], UNITS[2], UNITS[3]] as const

/** Numbers, dates and spans of time as people write them. A missing value gives '–'. */
export function createFormat(locale: VuiLocale, { timeZone }: FormatOptions = {}): Format {
  const tag = locale === 'vi' ? 'vi-VN' : 'en-US'
  const numbers = new Intl.NumberFormat(tag)
  const oneDecimal = new Intl.NumberFormat(tag, { maximumFractionDigits: 1 })
  // The month in letters in English: 12/29 and 29/12 are read both ways
  const days = new Intl.DateTimeFormat(tag, { day: '2-digit', month: locale === 'vi' ? '2-digit' : 'short', year: 'numeric', timeZone })
  const times = new Intl.DateTimeFormat(tag, { hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZone })
  const spans = new Intl.RelativeTimeFormat(tag, { numeric: 'auto' })
  const units = Object.fromEntries(
    UNITS.map(([unit]) => [unit, new Intl.NumberFormat(tag, { style: 'unit', unit, unitDisplay: locale === 'vi' ? 'long' : 'short', maximumFractionDigits: 0 })])
  )

  const amount = (write: (value: number) => string) => (value: Amount) => (value == null || !Number.isFinite(value) ? NONE : write(value))
  const moment = (write: (date: Date) => string) => (value: When) => {
    const date = value == null || value === '' ? null : new Date(value)
    return date && !Number.isNaN(date.getTime()) ? write(date) : NONE
  }

  return {
    number: (value, options) => amount((n) => (options ? new Intl.NumberFormat(tag, options) : numbers).format(n))(value),
    bytes: amount((n) => {
      let [size, step] = [Math.abs(n), 0]
      // Rounded first, or 1048575 would read '1.024 KB'
      while (Math.round(size * 10) / 10 >= 1024 && step < BYTES.length - 1) {
        size /= 1024
        step++
      }
      return `${oneDecimal.format(n < 0 ? -size : size)} ${BYTES[step]}`
    }),
    vnd: amount((n) => formatVND(Math.round(n))),
    date: moment((date) => days.format(date)),
    time: moment((date) => times.format(date)),
    dateTime: moment((date) => `${days.format(date)} ${times.format(date)}`),
    duration: amount((n) => {
      // Rounded to the smaller of the two units shown, so 59.9 s is 1 minute, not 60 seconds
      const whole = Math.abs(n)
      const largest = UNITS.findIndex(([, size]) => whole >= size)
      if (largest < 0) return units.millisecond.format(0)
      const smallest = UNITS[Math.min(largest + 1, whole >= 1000 ? 3 : 4)][1]
      let rest = Math.round(whole / smallest) * smallest
      const parts = []
      for (const [unit, size] of UNITS) {
        const count = Math.floor(rest / size)
        rest -= count * size
        if (count > 0) parts.push(units[unit].format(count))
      }
      return (n < 0 ? '-' : '') + parts.join(' ')
    }),
    relative: (value, now = Date.now()) =>
      moment((date) => {
        const gone = date.getTime() - Number(now)
        const [unit, size] = SPANS.find(([, span]) => Math.abs(gone) >= span) ?? SPANS[5]
        return spans.format(Math.trunc(gone / size), unit)
      })(value)
  }
}

const formats = new Map<string, Format>()

/** createFormat() in the language and the time zone of the config. */
export function useFormat(): Format {
  const locale = useVuiLocale() ?? 'vi'
  const timeZone = useMaybeAdmin()?.config.timeZone
  const key = `${locale} ${timeZone ?? ''}`
  const known = formats.get(key) ?? createFormat(locale, { timeZone })
  formats.set(key, known)
  return known
}
