// Tool page "countdown to Tết": the time left, the facts of the coming Tết and the next five.
// Built into the page for crawlers; in the browser it starts from now and, at giao thừa, moves on
// to the following Tết by itself.
import { useState, useSyncExternalStore } from 'react'

import { VuiProvider } from '../../../registry/vui/lib/locale'
import { fromJulianDay, julianDay, lunarYearName, toLunar, zodiac, type SolarDate } from '../../../registry/vui/lib/lunar'
import { Countdown } from '../../../registry/vui/ui/countdown'
import { Table } from '../../../registry/vui/ui/table'
import { LUNAR_YEARS, lunarYearFacts, lunarYearSlug, nextTet, vietnamMidnight } from './lunar-year'

// Written out, not Intl: the server's and the browser's Intl may punctuate differently
const DAYS = {
  vi: ['Chủ nhật', 'Thứ hai', 'Thứ ba', 'Thứ tư', 'Thứ năm', 'Thứ sáu', 'Thứ bảy'],
  en: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
}
const weekday = (d: SolarDate, lang: 'vi' | 'en') => DAYS[lang][new Date(Date.UTC(d.year, d.month - 1, d.day)).getUTCDay()]

const TEXT = {
  vi: {
    until: (name: string, year: number) => `Còn bao lâu nữa tới Tết ${name} ${year}`,
    year: 'Năm âm lịch',
    yearOf: (year: number) => `${lunarYearName(year)}, năm con ${zodiac(year).animal.toLowerCase()}`,
    first: 'Mùng 1 Tết',
    weekday: 'Thứ',
    eve: 'Đêm giao thừa',
    eveOf: (lunarDay: number) => `${lunarDay} tháng Chạp`,
    date: (d: SolarDate) => `${d.day}/${d.month}/${d.year}`,
    table: 'Năm cái Tết sắp tới',
    calendar: (year: number) => `Xem lịch âm ${year}`
  },
  en: {
    until: (name: string, year: number) => `Time left until Tết ${name} ${year}`,
    year: 'Lunar year',
    yearOf: (year: number) => `${lunarYearName(year)}, year of the ${zodiac(year).en}`,
    first: 'First day of Tết',
    weekday: 'Weekday',
    eve: "New Year's Eve",
    eveOf: (lunarDay: number) => `Day ${lunarDay} of month 12`,
    date: (d: SolarDate) => `${d.day} ${d.month === 1 ? 'January' : 'February'} ${d.year}`,
    table: 'The next five Tết',
    calendar: (year: number) => `See the lunar calendar of ${year}`
  }
}

const subscribe = () => () => {}

export default function TetTool({ lang = 'vi', builtAt }: { lang?: 'vi' | 'en'; builtAt: number }) {
  const t = TEXT[lang]
  // Which Tết comes next is known in the browser only: the built page counts from the build
  const inBrowser = useSyncExternalStore(subscribe, () => true, () => false)
  // The midnight the countdown has reached while the page was open
  const [reached, setReached] = useState(0)
  const next = nextTet(inBrowser ? Math.max(Date.now(), reached) : builtAt)
  const midnight = vietnamMidnight(next.date)
  const label = t.until(lunarYearName(next.year), next.year)
  const href = (year: number) => `${lang === 'vi' ? '' : '/en'}/${lunarYearSlug(year)}/`
  const hasPage = (year: number) => LUNAR_YEARS.includes(year)
  return (
    <VuiProvider locale={lang}>
      <div className='vui-tool-body'>
        <div className='vui-tool-result'>
          <p className='vui-tool-result-label'>{label}</p>
          <Countdown key={`${inBrowser}-${next.year}`} to={midnight} label={label} onDone={() => setReached(midnight)} />
        </div>
        <dl className='vui-tool-facts'>
          <div>
            <dt>{t.year}</dt>
            <dd>{t.yearOf(next.year)}</dd>
          </div>
          <div>
            <dt>{t.first}</dt>
            <dd>
              {weekday(next.date, lang)}, {t.date(next.date)}
            </dd>
          </div>
        </dl>
        {hasPage(next.year) && (
          <p className='vui-tool-note'>
            <a href={href(next.year)}>{t.calendar(next.year)}</a>
          </p>
        )}
        <Table caption={t.table}>
          <thead>
            <tr>
              <th scope='col'>{t.year}</th>
              <th scope='col'>{t.first}</th>
              <th scope='col'>{t.weekday}</th>
              <th scope='col'>{t.eve}</th>
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: 5 }, (_, i) => next.year + i).map((year) => {
              const { tet, name } = lunarYearFacts(year)
              return (
                <tr key={year}>
                  <th scope='row'>{hasPage(year) ? <a href={href(year)}>{`${name} ${year}`}</a> : `${name} ${year}`}</th>
                  <td>{t.date(tet)}</td>
                  <td>{weekday(tet, lang)}</td>
                  <td>{t.eveOf(toLunar(fromJulianDay(julianDay(tet) - 1)).day)}</td>
                </tr>
              )
            })}
          </tbody>
        </Table>
      </div>
    </VuiProvider>
  )
}
