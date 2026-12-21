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
  // Asking for the 30th lands on the 1st of the next month, never on a 30th
  assert.equal(toLunar(fromLunar({ year: 2024, month: 1, day: 30, leap: false })).day, 1)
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
