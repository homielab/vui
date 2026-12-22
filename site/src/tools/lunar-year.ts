// The facts of one year of the Vietnamese lunar calendar, for the "Lịch âm <year>" pages:
// worked out from the registry's lunar.ts, so the pages cannot drift from the library.
import { fromLunar, holidays, julianDay, lunarYearName, toLunar, zodiac, type Holiday, type SolarDate } from '../../../registry/vui/lib/lunar'

/** The years that have a page, in order. */
export const LUNAR_YEARS = [2026, 2027, 2028, 2029, 2030]

export const lunarYearSlug = (year: number) => `tools/lich-am-${year}`

export interface LunarYearFacts {
  year: number
  /** Can chi name of the lunar year that starts at this year's Tết: "Đinh Mùi". */
  name: string
  zodiac: ReturnType<typeof zodiac>
  /** First day of Tết. */
  tet: SolarDate
  /** First day of the next Tết: the lunar year ends the day before. */
  nextTet: SolarDate
  /** Days in the lunar year: 353–355, or 383–385 with a leap month. */
  days: number
  /** The month that comes twice, and its first day; null in a year of 12 months. */
  leap: { month: number; start: SolarDate } | null
  holidays: Holiday[]
}

const tetOf = (year: number) => fromLunar({ year, month: 1, day: 1, leap: false }) as SolarDate

export function lunarYearFacts(year: number): LunarYearFacts {
  const tet = tetOf(year)
  const nextTet = tetOf(year + 1)
  const days = julianDay(nextTet) - julianDay(tet)
  let leap: LunarYearFacts['leap'] = null
  for (let month = 1; month <= 12 && !leap; month++) {
    const start = fromLunar({ year, month, day: 1, leap: true })
    if (start && toLunar(start).leap) leap = { month, start }
  }
  return { year, name: lunarYearName(year), zodiac: zodiac(year), tet, nextTet, days, leap, holidays: holidays(year) }
}

/** Midnight in Vietnam (UTC+7) at the start of a day, as a timestamp. */
export const vietnamMidnight = ({ year, month, day }: SolarDate) => Date.UTC(year, month - 1, day) - 7 * 3600 * 1000

/** The first Tết that has not begun yet at `now`, and its lunar year. */
export function nextTet(now: number): { year: number; date: SolarDate } {
  let year = new Date(now + 7 * 3600 * 1000).getUTCFullYear()
  while (vietnamMidnight(tetOf(year)) <= now) year++
  return { year, date: tetOf(year) }
}
