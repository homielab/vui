// "Lịch âm <year>" pages: a countdown to the next Tết and the twelve months of the year, each a
// Calendar with lunar days and Vietnam's holidays. The months stay where they are (min / max),
// so the page reads like the calendar on the wall.
import { useSyncExternalStore } from 'react'

import { lunarYearName } from '../../../registry/vui/lib/lunar'
import { Calendar } from '../../../registry/vui/ui/calendar'
import { Countdown } from '../../../registry/vui/ui/countdown'
import { nextTet, vietnamMidnight } from './lunar-year'

const TEXT = {
  vi: {
    until: (name: string, year: number) => `Còn bao lâu nữa tới Tết ${name} ${year}`,
    units: undefined,
    months: (year: number) => `Mười hai tháng của năm ${year}`
  },
  en: {
    until: (name: string, year: number) => `Time left until Tết ${name} ${year}`,
    units: { days: 'days', hours: 'hours', minutes: 'minutes', seconds: 'seconds' },
    months: (year: number) => `The twelve months of ${year}`
  }
}

const subscribe = () => () => {}

export default function LunarYearTool({ year, lang = 'vi', builtAt }: { year: number; lang?: 'vi' | 'en'; builtAt: number }) {
  const t = TEXT[lang]
  // Which Tết comes next is known in the browser only: the built page counts from the build
  const inBrowser = useSyncExternalStore(subscribe, () => true, () => false)
  const tet = nextTet(inBrowser ? Date.now() : builtAt)
  const label = t.until(lunarYearName(tet.year), tet.year)
  return (
    <div className='vui-tool-body'>
      <div className='vui-tool-result'>
        <p className='vui-tool-result-label'>{label}</p>
        <Countdown key={inBrowser ? 'now' : 'built'} to={vietnamMidnight(tet.date)} label={label} labels={t.units} />
      </div>
      <div className='vui-tool-months' role='group' aria-label={t.months(year)}>
        {Array.from({ length: 12 }, (_, month) => (
          <Calendar
            key={month}
            lunar
            holidays
            locale={lang}
            defaultMonth={new Date(year, month, 1)}
            min={new Date(year, month, 1)}
            max={new Date(year, month + 1, 0)}
          />
        ))}
      </div>
    </div>
  )
}
