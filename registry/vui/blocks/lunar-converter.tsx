'use client'

import { useState, type ComponentProps } from 'react'

import { useVuiLocale, type VuiLocale } from '@/registry/vui/lib/locale'
import { fromLunar, lunarMonthName, lunarYearName, toLunar, zodiac, type LunarDate, type SolarDate } from '@/registry/vui/lib/lunar'
import { dateText, lunarConverterText } from '@/registry/vui/lib/messages'
import { cx } from '@/registry/vui/lib/vui'
import { Checkbox } from '@/registry/vui/ui/checkbox'
import { DatePicker } from '@/registry/vui/ui/date-picker'
import { Fieldset } from '@/registry/vui/ui/fieldset'
import { Input } from '@/registry/vui/ui/input'
import { Select } from '@/registry/vui/ui/select'
import { Stat, Stats } from '@/registry/vui/ui/stat'
import { ZodiacIcon } from '@/registry/vui/ui/zodiac'

/** The lunar years the converter accepts. */
export const LUNAR_YEARS = { min: 1900, max: 2100 } as const

export type LunarCheck = { date: SolarDate; error?: undefined } | { date?: undefined; error: string }

/** The leap month of a lunar year, or 0 when it has none. */
export function leapMonthOf(year: number) {
  for (let month = 1; month <= 12; month++) if (fromLunar({ year, month, day: 1, leap: true })) return month
  return 0
}

/**
 * The solar day of a lunar date, or what is wrong with it in words a visitor can act on: a year out
 * of range, a leap month that year doesn't have, a 30th in a 29-day month. It never moves the date
 * to a nearby day that does exist. The words are Vietnamese; pass 'en' for English.
 */
export function solarOfLunar(lunar: LunarDate, locale: VuiLocale = 'vi'): LunarCheck {
  const words = lunarConverterText[locale]
  const { year, month, day, leap } = lunar
  if (!Number.isInteger(year) || year < LUNAR_YEARS.min || year > LUNAR_YEARS.max) {
    return { error: words.yearRange(LUNAR_YEARS.min, LUNAR_YEARS.max) }
  }
  const monthText = lunarMonthName(month, locale)
  const date = fromLunar(lunar)
  if (date) return { date }
  // The month exists but has 29 days, or the year has no such leap month
  if (fromLunar({ ...lunar, day: 1 })) {
    return { error: words.shortMonth(monthText, leap, lunarYearName(year), year) }
  }
  const has = leapMonthOf(year)
  return { error: words.noLeap(monthText, lunarYearName(year), year, has ? lunarMonthName(has, locale) : undefined) }
}

const solar = (date: Date): SolarDate => ({ year: date.getFullYear(), month: date.getMonth() + 1, day: date.getDate() })
const local = ({ year, month, day }: SolarDate) => new Date(year, month - 1, day)

// The solar days the lunar years cover: Tết of the first one to the eve of Tết after the last
const tet = (year: number) => local(fromLunar({ year, month: 1, day: 1, leap: false })!)
const SOLAR_MIN = tet(LUNAR_YEARS.min)
const SOLAR_MAX = new Date(tet(LUNAR_YEARS.max + 1).getTime())
SOLAR_MAX.setDate(SOLAR_MAX.getDate() - 1)

export interface LunarConverterProps extends Omit<ComponentProps<'article'>, 'title' | 'defaultValue'> {
  /** Default 'Đổi ngày dương, ngày âm' ('Solar and lunar dates' in English). */
  title?: string
  /** The solar day shown first; Tết Đinh Mùi (06/02/2027) by default. */
  defaultValue?: Date
  /** Called with the solar day, or null while the lunar date doesn't exist or the field is empty. */
  onValueChange?: (date: Date | null) => void
  headingLevel?: 2 | 3 | 4 | 5 | 6
}

/**
 * A solar date and a lunar date kept in step: change either and the other follows. A lunar date
 * that doesn't exist (a leap month the year lacks, a 30th in a 29-day month) gets an error that says
 * why, and no solar day is shown for it.
 */
export function LunarConverter({
  title,
  defaultValue = new Date(2027, 1, 6),
  onValueChange,
  headingLevel = 2,
  className,
  style,
  ...props
}: LunarConverterProps) {
  const Heading = `h${headingLevel}` as const
  const locale = useVuiLocale() ?? 'vi'
  const words = lunarConverterText[locale]
  const [lunar, setLunar] = useState<LunarDate>(() => toLunar(solar(defaultValue)))
  // The year as typed: it may be empty or half-written while the visitor edits it
  const [yearText, setYearText] = useState(() => String(lunar.year))
  // The solar field was emptied by hand: show no result, and don't refill it from the lunar side
  const [empty, setEmpty] = useState(false)

  const check = solarOfLunar(lunar, locale)
  const date = empty ? undefined : check.date
  const error = empty ? undefined : check.error

  const fromSolar = (next: Date | null) => {
    setEmpty(!next)
    if (next) {
      const converted = toLunar(solar(next))
      setLunar(converted)
      setYearText(String(converted.year))
    }
    onValueChange?.(next)
  }
  const fromLunarSide = (next: LunarDate) => {
    setEmpty(false)
    setLunar(next)
    const found = solarOfLunar(next).date
    onValueChange?.(found ? local(found) : null)
  }

  return (
    <article className={cx('vui-card', className)} style={{ inlineSize: '100%', maxInlineSize: '30rem', marginInline: 'auto', ...style }} {...props}>
      <div className='vui-card-body' style={{ display: 'grid', gap: 'var(--vui-space-4)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--vui-space-3)' }}>
          {/* The card's one accent: the animal of the lunar year in hand */}
          {Number.isInteger(lunar.year) && <ZodiacIcon year={lunar.year} size='lg' decorative />}
          <div style={{ display: 'grid', gap: 'var(--vui-space-1)', minInlineSize: 0 }}>
            <Heading className='vui-card-title'>{title ?? words.title}</Heading>
            <p className='vui-card-text'>{words.description}</p>
          </div>
        </div>
        <DatePicker
          label={words.solarDate}
          name='duong'
          lunar
          value={date ? local(date) : null}
          onValueChange={fromSolar}
          min={SOLAR_MIN}
          max={SOLAR_MAX}
        />
        <Fieldset legend={words.lunarDate} error={error}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(6rem, 1fr))', gap: 'var(--vui-space-3)' }}>
            <Select label={words.day} name='ngay' value={lunar.day} onChange={(event) => fromLunarSide({ ...lunar, day: Number(event.target.value) })}>
              {Array.from({ length: 30 }, (_, i) => (
                <option key={i + 1} value={i + 1}>
                  {i + 1}
                </option>
              ))}
            </Select>
            <Select label={words.month} name='thang' value={lunar.month} onChange={(event) => fromLunarSide({ ...lunar, month: Number(event.target.value) })}>
              {Array.from({ length: 12 }, (_, i) => (
                <option key={i + 1} value={i + 1}>
                  {locale === 'en' ? i + 1 : lunarMonthName(i + 1)}
                </option>
              ))}
            </Select>
            <Input
              label={words.year}
              name='nam'
              type='number'
              inputMode='numeric'
              min={LUNAR_YEARS.min}
              max={LUNAR_YEARS.max}
              value={yearText}
              onChange={(event) => {
                setYearText(event.target.value)
                fromLunarSide({ ...lunar, year: event.target.value.trim() === '' ? Number.NaN : Number(event.target.value) })
              }}
            />
          </div>
          <Checkbox label={words.leap} name='nhuan' checked={lunar.leap} onChange={(event) => fromLunarSide({ ...lunar, leap: event.target.checked })} />
        </Fieldset>
        {/* Read out whole each time either side changes; the error is read by the fieldset's own alert */}
        <div role='status'>
          {date && (
            <Stats orientation='vertical'>
              <Stat label={words.solar} value={dateText[locale].date(local(date))} description={dateText[locale].weekday(local(date))} />
              <Stat
                label={words.lunar}
                value={words.lunarDay(lunar.day, lunarMonthName(lunar.month, locale), lunar.leap)}
                description={words.lunarYear(lunarYearName(lunar.year), lunar.year, zodiac(lunar.year)[locale === 'en' ? 'en' : 'animal'])}
              />
            </Stats>
          )}
        </div>
      </div>
    </article>
  )
}
