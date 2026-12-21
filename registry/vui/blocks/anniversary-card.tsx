'use client'

import { useState, useSyncExternalStore, type ComponentProps } from 'react'

import {
  fromJulianDay,
  fromLunar,
  julianDay,
  lunarMonthName,
  lunarYearName,
  lunarYearOf,
  nextAnniversary,
  toLunar,
  type SolarDate
} from '@/registry/vui/lib/lunar'
import { cx } from '@/registry/vui/lib/vui'
import { Alert } from '@/registry/vui/ui/alert'
import { Checkbox } from '@/registry/vui/ui/checkbox'
import { Countdown } from '@/registry/vui/ui/countdown'
import { Fieldset } from '@/registry/vui/ui/fieldset'
import { Seal } from '@/registry/vui/ui/seal'
import { Select } from '@/registry/vui/ui/select'
import { Stat, Stats } from '@/registry/vui/ui/stat'

/** The lunar day someone died on; `leap` when it was in a leap month (tháng nhuận). */
export interface DeathDay {
  /** 1–12 */
  month: number
  /** 1–30 */
  day: number
  leap?: boolean
}

export interface AnniversaryFacts {
  /** The solar day the anniversary is kept on. */
  date: SolarDate
  /** The lunar day it is kept on: the 29th when the month has no 30th that year. */
  lunarDay: number
  /** The lunar year it falls in. */
  lunarYear: number
  /** Died on the 30th, and the month has 29 days that year. */
  shortMonth: boolean
  /** That lunar year has the month twice; the anniversary is in the first, ordinary one. */
  leapYear: boolean
}

/** The next death anniversary on or after `from`, with what makes that year's date unusual. */
export function anniversaryFacts(death: DeathDay, from: SolarDate): AnniversaryFacts {
  // The year only says "not the first year": anniversaries start a year after the death
  const date = nextAnniversary({ year: lunarYearOf(from) - 1, month: death.month, day: death.day, leap: false }, from)
  const kept = toLunar(date)
  return {
    date,
    lunarDay: kept.day,
    lunarYear: kept.year,
    shortMonth: kept.day !== death.day,
    leapYear: fromLunar({ year: kept.year, month: death.month, day: 1, leap: true }) !== null
  }
}

const solar = (date: Date): SolarDate => ({ year: date.getFullYear(), month: date.getMonth() + 1, day: date.getDate() })
const local = ({ year, month, day }: SolarDate) => new Date(year, month - 1, day)
const two = (n: number) => String(n).padStart(2, '0')
const numeric = ({ year, month, day }: SolarDate) => `${two(day)}/${two(month)}/${year}`
const weekday = (date: SolarDate) => {
  const name = new Intl.DateTimeFormat('vi', { weekday: 'long' }).format(local(date))
  return name.charAt(0).toUpperCase() + name.slice(1)
}
const subscribe = () => () => {}

export interface AnniversaryCardProps extends Omit<ComponentProps<'article'>, 'title' | 'defaultValue'> {
  title?: string
  /** Whose anniversary, as the family says it: "cụ Vạn Văn Phúc". */
  name?: string
  /** The lunar day of death shown first. */
  defaultValue?: DeathDay
  /** The day to count from; the visitor's today by default. */
  today?: Date
  onValueChange?: (death: DeathDay) => void
  headingLevel?: 2 | 3 | 4 | 5 | 6
}

/**
 * A card for a death anniversary (ngày giỗ): the lunar day of death goes in, the solar day of the
 * next anniversary and the one after come out, with a countdown. It says so when the death was in a
 * leap month, when the month is short that year, or when the year has the month twice.
 */
export function AnniversaryCard({
  title = 'Ngày giỗ',
  name = 'cụ Vạn Văn Phúc',
  defaultValue = { month: 3, day: 10 },
  today,
  onValueChange,
  headingLevel = 2,
  className,
  style,
  ...props
}: AnniversaryCardProps) {
  const Heading = `h${headingLevel}` as const
  const [death, setDeath] = useState<DeathDay>(defaultValue)
  // The visitor's day is known in the browser only: a server would count from its own
  const inBrowser = useSyncExternalStore(subscribe, () => true, () => false)
  const now = today ?? (inBrowser ? new Date() : null)
  const change = (next: DeathDay) => {
    setDeath(next)
    onValueChange?.(next)
  }

  const from = now && solar(now)
  const next = from && anniversaryFacts(death, from)
  const after = next && anniversaryFacts(death, fromJulianDay(julianDay(next.date) + 1))
  const isToday = from && next && julianDay(next.date) === julianDay(from)
  const monthName = lunarMonthName(death.month)
  const lunarText = (facts: AnniversaryFacts) => `${facts.lunarDay} tháng ${monthName} năm ${lunarYearName(facts.lunarYear)}`

  return (
    <article className={cx('vui-card', className)} style={{ inlineSize: '100%', maxInlineSize: '30rem', marginInline: 'auto', ...style }} {...props}>
      <div className='vui-card-body' style={{ display: 'grid', gap: 'var(--vui-space-4)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--vui-space-3)' }}>
          {/* The card's one accent: the lunar day and month of the death */}
          <Seal size='lg' decorative>
            {[death.day, `T${death.month}`]}
          </Seal>
          <div style={{ display: 'grid', gap: 'var(--vui-space-1)', minInlineSize: 0 }}>
            <Heading className='vui-card-title'>{title}</Heading>
            <p className='vui-card-text'>
              Giỗ {name} tính theo âm lịch. Chọn ngày mất để biết năm nay giỗ rơi vào ngày dương nào.
            </p>
          </div>
        </div>
        <Fieldset legend='Ngày mất (âm lịch)' hint='Ngày ghi trong gia phả hoặc trên bia mộ, không phải ngày dương.'>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 'var(--vui-space-3)' }}>
            <Select label='Ngày' name='ngay' value={death.day} onChange={(event) => change({ ...death, day: Number(event.target.value) })}>
              {Array.from({ length: 30 }, (_, i) => (
                <option key={i + 1} value={i + 1}>
                  {i + 1}
                </option>
              ))}
            </Select>
            <Select label='Tháng' name='thang' value={death.month} onChange={(event) => change({ ...death, month: Number(event.target.value) })}>
              {Array.from({ length: 12 }, (_, i) => (
                <option key={i + 1} value={i + 1}>
                  {lunarMonthName(i + 1)}
                </option>
              ))}
            </Select>
          </div>
          <Checkbox
            label='Mất vào tháng nhuận'
            name='nhuan'
            checked={death.leap ?? false}
            onChange={(event) => change({ ...death, leap: event.target.checked })}
          />
        </Fieldset>
        {/* Read out whole each time the day changes; the ticking countdown stays outside it */}
        <div role='status' style={{ display: 'grid', gap: 'var(--vui-space-4)' }}>
          {from && next && after && (
            <>
              <Stats orientation='vertical'>
                <Stat
                  label={`Giỗ ${name} sắp tới`}
                  value={numeric(next.date)}
                  description={`${isToday ? 'Hôm nay' : weekday(next.date)}, ngày ${lunarText(next)}${
                    isToday ? '' : next.date.year === from.year ? ', trong năm nay' : ', sang năm dương lịch'
                  }`}
                />
                <Stat label='Lần sau đó' value={numeric(after.date)} description={`${weekday(after.date)}, ngày ${lunarText(after)}`} />
              </Stats>
              {death.leap && (
                <Alert title='Mất vào tháng nhuận' toneLabel={null}>
                  Tháng {monthName} nhuận nhiều năm mới có một lần, nên giỗ giữ ở tháng {monthName} thường hằng năm.
                </Alert>
              )}
              {next.shortMonth && (
                <Alert title={`Tháng ${monthName} năm ${lunarYearName(next.lunarYear)} thiếu`} toneLabel={null}>
                  Tháng này chỉ có 29 ngày, không có ngày 30, nên giỗ làm vào ngày 29, ngày cuối tháng.
                </Alert>
              )}
              {next.leapYear && (
                <Alert title={`Năm ${lunarYearName(next.lunarYear)} có hai tháng ${monthName}`} toneLabel={null}>
                  Giỗ làm ở tháng {monthName} đầu (tháng thường), không làm ở tháng nhuận sau đó.
                </Alert>
              )}
            </>
          )}
        </div>
        {next &&
          (isToday ? (
            <p className='vui-card-text'>Hôm nay là ngày giỗ {name}.</p>
          ) : (
            <Countdown to={local(next.date)} label={`Còn tới ngày giỗ ${name}`} units={['days', 'hours', 'minutes']} />
          ))}
      </div>
    </article>
  )
}
