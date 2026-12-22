// What a calendar sheet prints about one day: the can chi of the day and the month, the length
// of the lunar month and the solar term. A wrong name here is wrong data on someone's wall.
import assert from 'node:assert/strict'
import test from 'node:test'
import { dayName, fromLunar, lunarMonthCanChi, lunarMonthDays, lunarYearName, solarTermOn, toLunar } from '../../registry/vui/lib/lunar.ts'

const solar = (s) => {
  const [year, month, day] = s.split('-').map(Number)
  return { year, month, day }
}
const sheet = (s) => {
  const lunar = toLunar(solar(s))
  return `${dayName(solar(s))} | ${lunarMonthCanChi(lunar)} | ${lunarYearName(lunar.year)}`
}

test('the first day of Tết: can chi of the day, the month (Giêng is Dần) and the year', () => {
  assert.equal(sheet('2024-02-10'), 'Giáp Thìn | Bính Dần | Giáp Thìn')
  assert.equal(sheet('2025-01-29'), 'Mậu Tuất | Mậu Dần | Ất Tỵ')
  assert.equal(sheet('2026-02-17'), 'Nhâm Tuất | Canh Dần | Bính Ngọ')
  assert.equal(dayName(solar('2000-01-01')), 'Mậu Ngọ')
})

test('the 60 day names run on without a break across months and years', () => {
  assert.equal(dayName(solar('2026-02-16')), 'Tân Dậu')
  assert.equal(dayName(solar('2026-04-18')), dayName(solar('2026-02-17')))
})

test('a leap month takes the can chi of the month it repeats', () => {
  // 25 July 2025 is the 1st of the leap 6th month
  assert.deepEqual(toLunar(solar('2025-07-25')), { year: 2025, month: 6, day: 1, leap: true })
  assert.equal(lunarMonthCanChi(toLunar(solar('2025-07-25'))), lunarMonthCanChi(toLunar(solar('2025-07-24'))))
  assert.equal(lunarMonthCanChi(toLunar(solar('2025-07-25'))), 'Quý Mùi')
})

test('a month has 30 days or 29; a 29-day month has no 30th', () => {
  // Giêng of Giáp Thìn: 10 February to 9 March 2024, 29 days
  assert.equal(lunarMonthDays(solar('2024-02-10')), 29)
  assert.equal(lunarMonthDays(solar('2024-03-09')), 29)
  assert.deepEqual(toLunar(solar('2024-03-09')), { year: 2024, month: 1, day: 29, leap: false })
  assert.deepEqual(toLunar(solar('2024-03-10')), { year: 2024, month: 2, day: 1, leap: false })
  // A 29-day month has no 30th
  assert.equal(fromLunar({ year: 2024, month: 1, day: 30, leap: false }), null)
  // Giêng of Bính Ngọ has 30; the leap 6th month of 2025 has 29
  assert.equal(lunarMonthDays(solar('2026-02-17')), 30)
  assert.deepEqual(toLunar(solar('2026-03-18')), { year: 2026, month: 1, day: 30, leap: false })
  assert.equal(lunarMonthDays(solar('2025-07-25')), 29)
  for (let jd = 0; jd < 400; jd++) {
    const d = new Date(2026, 0, 1 + jd)
    const date = { year: d.getFullYear(), month: d.getMonth() + 1, day: d.getDate() }
    assert.ok(toLunar(date).day <= lunarMonthDays(date), JSON.stringify(date))
  }
})

test('solar terms begin on the days of the equinoxes and solstices (UTC+7)', () => {
  const terms = {
    '2025-12-21': 'Đông chí',
    '2026-02-04': 'Lập xuân',
    '2026-03-20': 'Xuân phân',
    '2026-06-21': 'Hạ chí',
    '2026-09-23': 'Thu phân',
    '2026-12-22': 'Đông chí',
    // The equinox of 2027 is at 20:25 UTC on 20 March: already the 21st in Vietnam
    '2027-03-21': 'Xuân phân'
  }
  for (const [date, name] of Object.entries(terms)) assert.equal(solarTermOn(solar(date))?.name, name, date)
  assert.equal(solarTermOn(solar('2026-12-22')).en, 'Winter solstice')
  assert.equal(solarTermOn(solar('2026-12-21')), null)
  assert.equal(solarTermOn(solar('2026-12-23')), null)
})

test('a year has its 24 solar terms, each once and in order', () => {
  for (const year of [2024, 2025, 2026, 2027, 2030]) {
    const found = []
    for (let d = new Date(year, 0, 1); d.getFullYear() === year; d.setDate(d.getDate() + 1)) {
      const term = solarTermOn({ year, month: d.getMonth() + 1, day: d.getDate() })
      if (term) found.push(term.index)
    }
    // Tiểu hàn (19) opens January; the count wraps past Kinh trập (23) to Xuân phân (0)
    assert.deepEqual(found, Array.from({ length: 24 }, (_, i) => (19 + i) % 24), String(year))
  }
})

// Hong Kong Observatory, "Date and Time of the 24 Solar Terms" (2019–2027), moved from
// UTC+8 to Vietnam's UTC+7. Sương giáng 2019 began at 00:20 on 24 October in Vietnam.
test('the 24 solar terms fall on the published days, 2019–2027', () => {
  const published = {
    2019: '1/5 1/20 2/4 2/19 3/6 3/21 4/5 4/20 5/6 5/21 6/6 6/21 7/7 7/23 8/8 8/23 9/8 9/23 10/8 10/24 11/8 11/22 12/7 12/22',
    2020: '1/6 1/20 2/4 2/19 3/5 3/20 4/4 4/19 5/5 5/20 6/5 6/21 7/6 7/22 8/7 8/22 9/7 9/22 10/8 10/23 11/7 11/22 12/6 12/21',
    2021: '1/5 1/20 2/3 2/18 3/5 3/20 4/4 4/20 5/5 5/21 6/5 6/21 7/7 7/22 8/7 8/23 9/7 9/23 10/8 10/23 11/7 11/22 12/7 12/21',
    2022: '1/5 1/20 2/4 2/18 3/5 3/20 4/5 4/20 5/5 5/21 6/5 6/21 7/7 7/23 8/7 8/23 9/7 9/23 10/8 10/23 11/7 11/22 12/7 12/22',
    2023: '1/5 1/20 2/4 2/19 3/6 3/21 4/5 4/20 5/6 5/21 6/6 6/21 7/7 7/23 8/8 8/23 9/8 9/23 10/8 10/23 11/7 11/22 12/7 12/22',
    2024: '1/6 1/20 2/4 2/19 3/5 3/20 4/4 4/19 5/5 5/20 6/5 6/21 7/6 7/22 8/7 8/22 9/7 9/22 10/8 10/23 11/7 11/22 12/6 12/21',
    2025: '1/5 1/20 2/3 2/18 3/5 3/20 4/4 4/20 5/5 5/21 6/5 6/21 7/7 7/22 8/7 8/23 9/7 9/23 10/8 10/23 11/7 11/22 12/7 12/21',
    2026: '1/5 1/20 2/4 2/18 3/5 3/20 4/5 4/20 5/5 5/21 6/5 6/21 7/7 7/23 8/7 8/23 9/7 9/23 10/8 10/23 11/7 11/22 12/7 12/22',
    2027: '1/5 1/20 2/4 2/19 3/6 3/21 4/5 4/20 5/6 5/21 6/6 6/21 7/7 7/23 8/8 8/23 9/8 9/23 10/8 10/23 11/7 11/22 12/7 12/22'
  }
  for (const [year, days] of Object.entries(published)) {
    const found = []
    for (let d = new Date(Number(year), 0, 1); d.getFullYear() === Number(year); d.setDate(d.getDate() + 1)) {
      if (solarTermOn({ year: Number(year), month: d.getMonth() + 1, day: d.getDate() })) found.push(`${d.getMonth() + 1}/${d.getDate()}`)
    }
    assert.equal(found.join(' '), days, year)
  }
})
