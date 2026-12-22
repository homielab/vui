// The "Lịch âm <year>" pages: their facts come from lunar.ts, and what each page's title and
// description say about Tết agrees with them.
import { readFileSync } from 'node:fs'

import { afterEach, expect, test } from 'bun:test'

import { fromLunar, lunarYearName } from '../../registry/vui/lib/lunar'
import { LUNAR_YEARS, lunarYearFacts, lunarYearSlug, nextTet, vietnamMidnight } from '../../site/src/tools/lunar-year'
import LunarYearTool from '../../site/src/tools/lunar-year-tool'
import { cleanup, mount } from './dom'

afterEach(cleanup)

// Published dates of Tết, the same ones tests/unit/lunar.test.mjs holds the library to
const TET: Record<number, string> = { 2026: '2026-02-17', 2027: '2027-02-06', 2028: '2028-01-26', 2029: '2029-02-13', 2030: '2030-02-02' }
const iso = ({ year, month, day }: { year: number; month: number; day: number }) =>
  `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`
const frontmatter = (path: string) => readFileSync(new URL(`../../site/src/content/docs/${path}.mdx`, import.meta.url), 'utf8').split('---')[1]

test('each year page states the published Tết date and the can chi name', () => {
  expect(LUNAR_YEARS.map(String)).toEqual(Object.keys(TET))
  for (const year of LUNAR_YEARS) {
    const facts = lunarYearFacts(year)
    expect(iso(facts.tet)).toBe(TET[year])
    expect(facts.name).toBe(lunarYearName(year))
    const { day, month } = facts.tet
    const vi = frontmatter(lunarYearSlug(year))
    expect(vi).toContain(`${day}/${month}/${year}`)
    expect(vi).toContain(facts.name)
    const en = frontmatter(`en/${lunarYearSlug(year)}`)
    expect(en).toContain(`${day} ${['January', 'February'][month - 1]}`)
    expect(en).toContain(facts.name)
  }
})

test('the leap month and the length of the year follow the calendar', () => {
  for (const year of LUNAR_YEARS) {
    const { leap, days, nextTet: next } = lunarYearFacts(year)
    expect(next).toEqual(fromLunar({ year: year + 1, month: 1, day: 1, leap: false })!)
    // 12 months give 353–355 days, a 13th month about 30 more
    expect(days > 380).toBe(leap !== null)
    if (leap) expect(fromLunar({ year, month: leap.month, day: 1, leap: true })).toEqual(leap.start)
  }
})

test('the next Tết turns at midnight in Vietnam', () => {
  const tet = lunarYearFacts(2027).tet
  const midnight = vietnamMidnight(tet)
  expect(new Date(midnight).toISOString()).toBe('2027-02-05T17:00:00.000Z')
  expect(nextTet(midnight - 1)).toEqual({ year: 2027, date: tet })
  expect(nextTet(midnight).year).toBe(2028)
})

test('the page shows twelve months of its year with lunar days, and a countdown', async () => {
  const host = await mount(<LunarYearTool year={2027} builtAt={Date.UTC(2026, 11, 22)} />)
  expect(host.querySelectorAll('.vui-calendar[data-lunar]').length).toBe(12)
  expect(host.querySelectorAll('.vui-calendar-day').length).toBe(365)
  expect(host.querySelector('[role=timer]')).not.toBeNull()
  // Tết is marked in February
  const february = host.querySelectorAll('.vui-calendar')[1]
  expect(february.querySelector('[data-holiday][data-lunar-day="1"]')?.textContent).toStartWith('6')
})
