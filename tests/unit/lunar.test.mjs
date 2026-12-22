// The lunar calendar behind Calendar: a wrong day here is wrong data (a death
// anniversary on the wrong date), so these dates are checked against the
// published Vietnamese calendar.
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import test from 'node:test'
import { fromLunar, julianDay, fromJulianDay, lunarMonthName, lunarYearName, toLunar } from '../../registry/vui/lib/lunar.ts'

const solar = (s) => {
  const [year, month, day] = s.split('-').map(Number)
  return { year, month, day }
}

test('Tết (1st of the 1st lunar month) falls on the published dates, 2024–2030', () => {
  const tet = { 2024: '2024-02-10', 2025: '2025-01-29', 2026: '2026-02-17', 2027: '2027-02-06', 2028: '2028-01-26', 2029: '2029-02-13', 2030: '2030-02-02' }
  for (const [year, date] of Object.entries(tet)) {
    assert.deepEqual(toLunar(solar(date)), { year: Number(year), month: 1, day: 1, leap: false }, date)
    assert.deepEqual(fromLunar({ year: Number(year), month: 1, day: 1, leap: false }), solar(date), `Tết ${year}`)
  }
})

test('Vietnam reckons in UTC+7: Tết 1985, 2007 and 2030 differ from China', () => {
  assert.deepEqual(toLunar(solar('1985-01-21')), { year: 1985, month: 1, day: 1, leap: false })
  assert.deepEqual(toLunar(solar('2007-02-17')), { year: 2007, month: 1, day: 1, leap: false })
})

test('leap months: 2nd of 2023, 6th of 2025, 4th of 2020', () => {
  assert.deepEqual(toLunar(solar('2023-03-21')), { year: 2023, month: 2, day: 30, leap: false })
  assert.deepEqual(toLunar(solar('2023-03-22')), { year: 2023, month: 2, day: 1, leap: true })
  assert.deepEqual(toLunar(solar('2023-04-20')), { year: 2023, month: 3, day: 1, leap: false })
  assert.deepEqual(toLunar(solar('2025-07-25')), { year: 2025, month: 6, day: 1, leap: true })
  assert.deepEqual(toLunar(solar('2020-05-23')), { year: 2020, month: 4, day: 1, leap: true })
  assert.deepEqual(fromLunar({ year: 2025, month: 6, day: 1, leap: true }), solar('2025-07-25'))
  assert.equal(fromLunar({ year: 2024, month: 6, day: 1, leap: true }), null, 'no leap month in 2024')
})

test('across the year boundary the lunar year lags the solar one', () => {
  assert.deepEqual(toLunar(solar('2024-12-31')), { year: 2024, month: 12, day: 1, leap: false })
  assert.deepEqual(toLunar(solar('2025-01-01')), { year: 2024, month: 12, day: 2, leap: false })
  assert.deepEqual(toLunar(solar('2025-01-28')), { year: 2024, month: 12, day: 29, leap: false })
  assert.deepEqual(toLunar(solar('2026-02-16')), { year: 2025, month: 12, day: 29, leap: false })
})

test('full moons (rằm) and round trips over ten years', () => {
  assert.deepEqual(toLunar(solar('2026-03-03')), { year: 2026, month: 1, day: 15, leap: false })
  assert.deepEqual(toLunar(solar('2025-09-06')), { year: 2025, month: 7, day: 15, leap: false })
  for (let jd = 0, d = new Date(Date.UTC(2020, 0, 1)); jd < 3700; jd++, d.setUTCDate(d.getUTCDate() + 1)) {
    const date = { year: d.getUTCFullYear(), month: d.getUTCMonth() + 1, day: d.getUTCDate() }
    assert.deepEqual(fromLunar(toLunar(date)), date)
  }
})

test('a day just before a late new moon is the 30th, not day 0', () => {
  const cases = {
    '1877-04-13': { year: 1877, month: 2, day: 30, leap: false },
    '1885-03-16': { year: 1885, month: 1, day: 30, leap: false },
    '2054-05-07': { year: 2054, month: 3, day: 30, leap: false },
    '2062-04-09': { year: 2062, month: 2, day: 30, leap: false },
    '2284-04-16': { year: 2284, month: 2, day: 30, leap: false },
  }
  for (const [date, lunar] of Object.entries(cases)) {
    assert.deepEqual(toLunar(solar(date)), lunar, date)
    assert.deepEqual(fromLunar(lunar), solar(date), `back to ${date}`)
  }
})

test('every day 1900–2100 follows the day before and converts back to itself', () => {
  let before = toLunar(solar('1899-12-31'))
  for (let d = new Date(Date.UTC(1900, 0, 1)); d.getUTCFullYear() <= 2100; d.setUTCDate(d.getUTCDate() + 1)) {
    const date = { year: d.getUTCFullYear(), month: d.getUTCMonth() + 1, day: d.getUTCDate() }
    const lunar = toLunar(date)
    assert.ok(lunar.day === 1 ? before.day >= 29 : lunar.day === before.day + 1, JSON.stringify(date))
    assert.deepEqual(fromLunar(lunar), date)
    before = lunar
  }
})

test('fromLunar has no date for a day that does not exist', () => {
  const day = (month, day, leap = false) => fromLunar({ year: 2026, month, day, leap })
  assert.equal(day(1, 31), null, '31st')
  assert.equal(day(1, 0), null, 'day 0')
  assert.equal(day(13, 1), null, 'month 13')
  assert.equal(day(0, 1), null, 'month 0')
  assert.equal(day(1, 1.5), null, 'not a whole day')
  // Chạp Ất Tỵ (2025) has 29 days
  assert.equal(fromLunar({ year: 2025, month: 12, day: 30, leap: false }), null, '30th of a 29-day month')
  assert.deepEqual(fromLunar({ year: 2025, month: 12, day: 29, leap: false }), solar('2026-02-16'))
})

test('names: can chi years and lunar months', () => {
  assert.equal(lunarYearName(2024), 'Giáp Thìn')
  assert.equal(lunarYearName(2025), 'Ất Tỵ')
  assert.equal(lunarYearName(2026), 'Bính Ngọ')
  assert.equal(lunarYearName(1945), 'Ất Dậu')
  assert.equal(lunarMonthName(1), 'Giêng')
  assert.equal(lunarMonthName(12), 'Chạp')
})

// Before 1968 Vietnam's calendar was the one computed for UTC+8. These months begin a day
// later than UTC+7 gives; the dates are those of Hồ Ngọc Đức's published year tables
// (amlich-hnd.js, 1900–1999), which follow the calendar in use at the time.
test('months before 1968 begin on the days of the published tables (UTC+8)', () => {
  // first day of a lunar month → [lunar year, month, leap]
  const firsts = {
    '1903-01-29': [1903, 1], '1905-11-27': [1905, 11], '1908-06-29': [1908, 6], '1911-01-01': [1910, 12],
    '1916-04-03': [1916, 3], '1917-03-23': [1917, 2, true], '1917-04-21': [1917, 3], '1922-06-25': [1922, 5, true],
    '1922-07-24': [1922, 6], '1933-07-23': [1933, 6], '1933-11-18': [1933, 10], '1935-02-04': [1935, 1],
    '1937-01-13': [1936, 12], '1938-08-25': [1938, 7, true], '1938-09-24': [1938, 8], '1939-04-20': [1939, 3],
    '1947-03-23': [1947, 2, true], '1950-08-14': [1950, 7], '1951-06-05': [1951, 5], '1953-08-10': [1953, 7],
    '1956-11-03': [1956, 10], '1957-03-02': [1957, 2], '1957-11-22': [1957, 10], '1961-05-15': [1961, 4],
    '1964-10-06': [1964, 9], '1965-02-02': [1965, 1], '1967-12-02': [1967, 11],
  }
  for (const [date, [year, month, leap = false]] of Object.entries(firsts)) {
    const lunar = { year, month, day: 1, leap }
    assert.deepEqual(toLunar(solar(date)), lunar, date)
    assert.deepEqual(fromLunar(lunar), solar(date), `back to ${date}`)
  }
  // UTC+7 from 1 January 1968: Tết Mậu Thân is 29 January (30 January at UTC+8)
  assert.deepEqual(toLunar(solar('1967-12-31')), { year: 1967, month: 12, day: 1, leap: false })
  assert.deepEqual(toLunar(solar('1968-01-29')), { year: 1968, month: 1, day: 1, leap: false })
})

test('no lunar date from 1968 to 2100 has changed', () => {
  const hash = createHash('sha256')
  for (let jd = julianDay(solar('1968-01-01')); jd <= julianDay(solar('2100-12-31')); jd++) {
    const { year, month, day, leap } = toLunar(fromJulianDay(jd))
    hash.update(`${year}-${month}-${day}${leap ? 'n' : ''};`)
  }
  // Changing this fingerprint moves someone's giỗ or tuổi: only with a published source
  assert.equal(hash.digest('hex'), '1b629cb43cd8932a254a155d97ad001992bae61df2d51c168086f48e0e65a6ac')
})
