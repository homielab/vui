'use client'

import {
  useId,
  useState,
  useSyncExternalStore,
  type ComponentProps,
  type CSSProperties,
  type ReactNode
} from 'react'

import { useVuiLocale } from '@/registry/vui/lib/locale'
import { holidays, toLunar } from '@/registry/vui/lib/lunar'
import { eventCalendarText } from '@/registry/vui/lib/messages'
import { cx } from '@/registry/vui/lib/vui'
import { Button } from '@/registry/vui/ui/button'
import { ChevronLeftIcon, ChevronRightIcon } from '@/registry/vui/ui/icons'
import {
  Popover,
  PopoverContent,
  PopoverTitle,
  PopoverTrigger
} from '@/registry/vui/ui/popover'
import { Toggle, ToggleGroup } from '@/registry/vui/ui/toggle-group'

export interface CalendarEvent {
  id: string
  title: string
  start: Date
  /** When it ends; an hour after `start` when left out. */
  end?: Date
  /** A whole day, or several: only the dates of `start` and `end` count, `end` included. */
  allDay?: boolean
  tone?: 'primary' | 'accent' | 'success' | 'info' | 'highlight' | 'danger'
}

export type EventCalendarView = 'month' | 'week'

export interface EventCalendarProps extends Omit<
  ComponentProps<'section'>,
  'children'
> {
  events: CalendarEvent[]
  /** A day in the month or week on show. */
  date?: Date
  defaultDate?: Date
  onDateChange?: (date: Date) => void
  view?: EventCalendarView
  defaultView?: EventCalendarView
  onViewChange?: (view: EventCalendarView) => void
  /** The lunar date in each day and the public holidays of Vietnam. */
  lunar?: boolean
  /** The hours of the week view, 7 to 20 by default. An event outside them widens the day. */
  hours?: [from: number, to: number]
  /** Pressed: open its details. Without it events are plain text. */
  onEventClick?: (event: CalendarEvent) => void
  /** Pressed on the number of a day: add an event there. */
  onDayClick?: (day: Date) => void
  /** Words shown or read out. */
  labels?: Partial<{
    label: string
    today: string
    month: string
    week: string
    previous: string
    next: string
    allDay: string
    more: (count: number) => string
    views: string
  }>
}

const DAY = 86_400_000
const dayOf = (date: Date) =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate())
const plus = (date: Date, days: number) =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate() + days)
const monday = (date: Date) => plus(date, -((date.getDay() + 6) % 7))
const key = (date: Date) =>
  `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`
const endOf = (event: CalendarEvent) =>
  event.end ?? new Date(event.start.getTime() + DAY / 24)
const solar = (date: Date) => ({
  year: date.getFullYear(),
  month: date.getMonth() + 1,
  day: date.getDate()
})

const inDays = (event: CalendarEvent, day: Date) => {
  // An event that ends at midnight does not touch the day that starts there
  const last = event.allDay
    ? endOf({ ...event, end: event.end ?? event.start })
    : new Date(Math.max(event.start.getTime(), endOf(event).getTime() - 1))
  return dayOf(event.start) <= day && day <= dayOf(last)
}
const spansDays = (event: CalendarEvent) =>
  event.allDay || endOf(event).getTime() - event.start.getTime() >= DAY
const byTime = (a: CalendarEvent, b: CalendarEvent) =>
  Number(spansDays(b)) - Number(spansDays(a)) ||
  a.start.getTime() - b.start.getTime()

/** Overlapping events side by side: each gets a lane, and how many lanes its cluster has. */
function lanes(events: CalendarEvent[]) {
  const out: { event: CalendarEvent; lane: number; of: number }[] = []
  let cluster: { event: CalendarEvent; lane: number; of: number }[] = []
  let until = -Infinity
  const close = () => {
    const of = Math.max(...cluster.map((one) => one.lane)) + 1
    for (const one of cluster) one.of = of
    out.push(...cluster)
    cluster = []
  }
  for (const event of [...events].sort(
    (a, b) => a.start.getTime() - b.start.getTime()
  )) {
    if (cluster.length && event.start.getTime() >= until) {
      close()
      until = -Infinity
    }
    const taken = cluster
      .filter((one) => endOf(one.event) > event.start)
      .map((one) => one.lane)
    let lane = 0
    while (taken.includes(lane)) lane++
    cluster.push({ event, lane, of: 1 })
    until = Math.max(until, endOf(event).getTime())
  }
  if (cluster.length) close()
  return out
}

const noSubscription = () => () => {}
/** Today by the browser's clock; null on a server, so the page is the same on both sides. */
const useToday = () => {
  const today = useSyncExternalStore(
    noSubscription,
    () => dayOf(new Date()).getTime(),
    () => null
  )
  return today === null ? null : new Date(today)
}

/** Events over a month or a week, with the lunar date when it matters. Where there is little room the month becomes a list of the days that have something. */
export function EventCalendar({
  events,
  date,
  defaultDate,
  onDateChange,
  view,
  defaultView = 'month',
  onViewChange,
  lunar = false,
  hours = [7, 20],
  onEventClick,
  onDayClick,
  labels,
  className,
  ...props
}: EventCalendarProps) {
  const locale = useVuiLocale() ?? 'vi'
  const words = { ...eventCalendarText[locale], ...labels }
  const titleId = useId()
  const today = useToday()
  const [ownDate, setOwnDate] = useState(defaultDate)
  const [ownView, setOwnView] = useState(defaultView)
  // On a server without a date: the first event, so there is something to draw
  const shown = dayOf(
    date ?? ownDate ?? today ?? events[0]?.start ?? new Date(2026, 0, 1)
  )
  const mode = view ?? ownView

  const go = (next: Date) => {
    setOwnDate(next)
    onDateChange?.(next)
  }
  const step = (by: number) =>
    go(
      mode === 'month'
        ? new Date(shown.getFullYear(), shown.getMonth() + by, 1)
        : plus(shown, by * 7)
    )

  const say = (options: Intl.DateTimeFormatOptions) => {
    const format = new Intl.DateTimeFormat(
      locale === 'en' ? 'en-GB' : 'vi-VN',
      options
    )
    return (day: Date) => format.format(day)
  }
  const full = say({
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  })
  const short = say({ day: 'numeric', month: 'numeric' })
  const weekday = say({ weekday: 'short' })
  const clock = say({ hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })

  const start =
    mode === 'month'
      ? monday(new Date(shown.getFullYear(), shown.getMonth(), 1))
      : monday(shown)
  const count =
    mode === 'month'
      ? Math.ceil(
          Math.round(
            (new Date(shown.getFullYear(), shown.getMonth() + 1, 1).getTime() -
              start.getTime()) /
              DAY
          ) / 7
        ) * 7
      : 7
  const days = Array.from({ length: count }, (_, i) => plus(start, i))
  const title =
    mode === 'month'
      ? say({ month: 'long', year: 'numeric' })(shown)
      : `${short(days[0])} – ${short(days[6])}/${days[6].getFullYear()}`

  const off = new Map<string, string>()
  if (lunar) {
    for (const year of new Set(days.map((day) => day.getFullYear()))) {
      for (const one of holidays(year))
        off.set(
          key(new Date(one.date.year, one.date.month - 1, one.date.day)),
          locale === 'en' ? one.en : one.name
        )
    }
  }
  const lunarOf = (day: Date) => {
    const { day: d, month } = toLunar(solar(day))
    return {
      text:
        d === 1 || day.getTime() === days[0].getTime()
          ? `${d}/${month}`
          : String(d),
      said: words.lunar(d, month),
      marked: d === 1 || d === 15
    }
  }

  const number = (day: Date) => {
    const moon = lunar ? lunarOf(day) : null
    const holiday = off.get(key(day))
    const inner = (
      <>
        <span className='vui-events-number'>{day.getDate()}</span>
        {moon && (
          <span
            className='vui-events-lunar'
            data-marked={moon.marked ? '' : undefined}>
            {moon.text}
          </span>
        )}
      </>
    )
    const name = [full(day), holiday, moon?.said].filter(Boolean).join(', ')
    const now = today && day.getTime() === today.getTime() ? 'date' : undefined
    return (
      <>
        {onDayClick ? (
          <button
            type='button'
            className='vui-events-day'
            aria-label={name}
            aria-current={now}
            onClick={() => onDayClick(day)}>
            {inner}
          </button>
        ) : (
          <span className='vui-events-day' aria-current={now}>
            <span className='vui-sr-only'>{name}</span>
            <span aria-hidden='true'>{inner}</span>
          </span>
        )}
        {holiday && (
          <span className='vui-events-holiday' aria-hidden='true'>
            {holiday}
          </span>
        )}
      </>
    )
  }

  const chip = (
    event: CalendarEvent,
    style?: CSSProperties,
    withEnd = false,
    untimed = event.allDay
  ) => {
    const time = untimed
      ? null
      : withEnd
        ? `${clock(event.start)}–${clock(endOf(event))}`
        : clock(event.start)
    const when = time && (
      <time dateTime={event.start.toISOString()}>{time}</time>
    )
    const what = <span className='vui-event-title'>{event.title}</span>
    // Beside the hours the place tells the time, so the title comes first: half an hour has room for one line
    const inner: ReactNode = withEnd ? (
      <>
        {what} {when}
      </>
    ) : (
      <>
        {when} {what}
      </>
    )
    const shared = {
      className: 'vui-event',
      'data-tone': event.tone,
      style,
      title: event.title
    }
    return onEventClick ? (
      <button type='button' {...shared} onClick={() => onEventClick(event)}>
        {inner}
      </button>
    ) : (
      <span {...shared}>{inner}</span>
    )
  }

  const month = () => {
    const weeks = Array.from({ length: days.length / 7 }, (_, i) =>
      days.slice(i * 7, i * 7 + 7)
    )
    return (
      <table className='vui-events-month' aria-labelledby={titleId}>
        <thead>
          <tr>
            {weeks[0].map((day) => (
              <th
                key={day.getDay()}
                scope='col'
                abbr={say({ weekday: 'long' })(day)}>
                {weekday(day)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {weeks.map((week) => (
            <tr key={key(week[0])}>
              {week.map((day) => {
                const own = events
                  .filter((event) => inDays(event, day))
                  .sort(byTime)
                // Three fit; with more, two and a button for the rest
                const fit = own.length > 3 ? 2 : 3
                return (
                  <td
                    key={key(day)}
                    data-outside={
                      day.getMonth() === shown.getMonth() ? undefined : ''
                    }
                    data-empty={
                      own.length || off.has(key(day)) ? undefined : ''
                    }>
                    {number(day)}
                    {own.length > 0 && (
                      <ul>
                        {own.slice(0, fit).map((event) => (
                          <li key={event.id}>{chip(event)}</li>
                        ))}
                        {own.length > fit && (
                          <li>
                            <Popover>
                              <PopoverTrigger className='vui-events-more'>
                                {words.more(own.length - fit)}
                              </PopoverTrigger>
                              <PopoverContent>
                                <PopoverTitle>{full(day)}</PopoverTitle>
                                <ul className='vui-events-all'>
                                  {own.map((event) => (
                                    <li key={event.id}>
                                      {chip(event, undefined, true)}
                                    </li>
                                  ))}
                                </ul>
                              </PopoverContent>
                            </Popover>
                          </li>
                        )}
                      </ul>
                    )}
                  </td>
                )
              })}
            </tr>
          ))}
        </tbody>
      </table>
    )
  }

  const week = () => {
    const timed = events.filter((event) => !spansDays(event))
    // The part of an event that falls on a day, in hours
    const part = (event: CalendarEvent, day: Date) => {
      const from = Math.max(
        0,
        (event.start.getTime() - day.getTime()) / 3_600_000
      )
      return [
        from,
        Math.min(
          24,
          Math.max(
            from + 0.5,
            (endOf(event).getTime() - day.getTime()) / 3_600_000
          )
        )
      ] as const
    }
    const parts = days.flatMap((day) =>
      timed
        .filter((event) => inDays(event, day))
        .map((event) => part(event, day))
    )
    const from = Math.max(
      0,
      Math.min(hours[0], ...parts.map((one) => Math.floor(one[0])))
    )
    const to = Math.min(
      24,
      Math.max(from + 1, hours[1], ...parts.map((one) => Math.ceil(one[1])))
    )
    const rows = Array.from({ length: to - from }, (_, i) => from + i)
    const long = days.map((day) =>
      events.filter((event) => spansDays(event) && inDays(event, day))
    )
    return (
      // Scrolls sideways in a narrow place; focusable so the keyboard can scroll it
      <div
        className='vui-events-scroll'
        tabIndex={0}
        role='group'
        aria-labelledby={titleId}>
        <div
          className='vui-events-week'
          style={{ '--vui-events-hours': rows.length } as CSSProperties}>
          <div className='vui-events-times' aria-hidden='true'>
            {rows.map((hour) => (
              <span key={hour}>{`${String(hour).padStart(2, '0')}:00`}</span>
            ))}
          </div>
          {days.map((day, i) => (
            <section key={key(day)} aria-label={full(day)}>
              <header>
                <span className='vui-events-weekday' aria-hidden='true'>
                  {weekday(day)}
                </span>
                {number(day)}
              </header>
              <ul className='vui-events-long' aria-label={words.allDay}>
                {long[i].map((event) => (
                  <li key={event.id}>{chip(event, undefined, false, true)}</li>
                ))}
              </ul>
              <ul className='vui-events-hours'>
                {lanes(timed.filter((event) => inDays(event, day))).map(
                  ({ event, lane, of }) => {
                    const [a, b] = part(event, day)
                    return (
                      <li key={event.id}>
                        {chip(
                          event,
                          {
                            '--vui-event-from': a - from,
                            '--vui-event-for': b - a,
                            '--vui-event-lane': lane,
                            '--vui-event-lanes': of
                          } as CSSProperties,
                          true
                        )}
                      </li>
                    )
                  }
                )}
              </ul>
            </section>
          ))}
        </div>
      </div>
    )
  }

  return (
    <section
      className={cx('vui-events', className)}
      aria-label={words.label}
      data-lunar={lunar ? '' : undefined}
      {...props}>
      <div className='vui-events-bar'>
        <div className='vui-events-title' id={titleId} aria-live='polite'>
          {title}
        </div>
        <Button
          variant='secondary'
          size='sm'
          onClick={() => go(dayOf(new Date()))}>
          {words.today}
        </Button>
        <div className='vui-events-steps'>
          <Button
            variant='quiet'
            size='sm'
            icon={<ChevronLeftIcon />}
            aria-label={words.previous}
            onClick={() => step(-1)}
          />
          <Button
            variant='quiet'
            size='sm'
            icon={<ChevronRightIcon />}
            aria-label={words.next}
            onClick={() => step(1)}
          />
        </div>
        <ToggleGroup
          size='sm'
          aria-label={words.views}
          value={[mode]}
          onValueChange={(next) => {
            // One view is always on: pressing it again changes nothing
            const to = next[0] as EventCalendarView | undefined
            if (!to) return
            setOwnView(to)
            onViewChange?.(to)
          }}>
          <Toggle value='month'>{words.month}</Toggle>
          <Toggle value='week'>{words.week}</Toggle>
        </ToggleGroup>
      </div>
      {mode === 'month' ? month() : week()}
    </section>
  )
}
