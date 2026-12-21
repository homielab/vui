// The lunar year of a birth, tuổi mụ and death anniversaries: a wrong year or day here
// puts a family's giỗ on the wrong date, so each rule is checked on the days it is about.
import assert from 'node:assert/strict'
import test from 'node:test'
import { fromLunar, lunarYearOf, nextAnniversary, toLunar, tuoiMu, zodiac } from '../../registry/vui/lib/lunar.ts'

const solar = (s) => {
  const [year, month, day] = s.split('-').map(Number)
  return { year, month, day }
}

test('con giáp as Vietnam counts it: buffalo, cat and pig', () => {
  assert.deepEqual(zodiac(2026), { chi: 'Ngọ', animal: 'Ngựa', en: 'Horse' })
  assert.deepEqual(zodiac(2021), { chi: 'Sửu', animal: 'Trâu', en: 'Buffalo' })
  assert.deepEqual(zodiac(2023), { chi: 'Mão', animal: 'Mèo', en: 'Cat' })
  assert.deepEqual(zodiac(2019), { chi: 'Hợi', animal: 'Lợn', en: 'Pig' })
  assert.deepEqual(zodiac(1989), { chi: 'Tỵ', animal: 'Rắn', en: 'Snake' })
})

test('the lunar year turns at Tết (27 January 1990), not on 1 January', () => {
  assert.equal(lunarYearOf(solar('1990-01-20')), 1989)
  assert.equal(lunarYearOf(solar('1990-01-26')), 1989)
  assert.equal(lunarYearOf(solar('1990-01-27')), 1990)
  assert.equal(zodiac(lunarYearOf(solar('1990-01-20'))).animal, 'Rắn')
})

test('tuổi mụ: one at birth, one more at each Tết', () => {
  assert.equal(tuoiMu(solar('2026-02-17'), solar('2026-12-21')), 1)
  // Born on 29 Chạp Ất Tỵ, two years old on Tết the next day
  assert.equal(tuoiMu(solar('2026-02-16'), solar('2026-02-16')), 1)
  assert.equal(tuoiMu(solar('2026-02-16'), solar('2026-02-17')), 2)
  assert.equal(tuoiMu(solar('1990-01-20'), solar('2026-02-16')), 37)
  assert.equal(tuoiMu(solar('1990-01-20'), solar('2026-02-17')), 38)
})

test('ngày giỗ: the next one on or after a day, a year after the death at the earliest', () => {
  const death = { year: 2020, month: 3, day: 10, leap: false }
  assert.deepEqual(nextAnniversary(death, solar('2026-01-01')), solar('2026-04-26'))
  assert.deepEqual(nextAnniversary(death, solar('2026-04-26')), solar('2026-04-26'))
  assert.deepEqual(nextAnniversary(death, solar('2026-04-27')), solar('2027-04-16'))
  // Died on 10/3 2020: the first giỗ is in 2021 even when asked from the day of the death
  assert.equal(nextAnniversary(death, solar('2020-04-02')).year, 2021)
})

test('ngày giỗ of a death in a leap month falls in the ordinary month', () => {
  // 10 of the leap month 6, 2025 (3 August 2025)
  const death = { year: 2025, month: 6, day: 10, leap: true }
  const next = nextAnniversary(death, solar('2025-08-04'))
  assert.deepEqual(toLunar(next), { year: 2026, month: 6, day: 10, leap: false })
  // 2023 doubled month 2: a death on 5/2 is remembered in the first month 2, not the leap one
  assert.deepEqual(toLunar(nextAnniversary({ year: 2000, month: 2, day: 5, leap: false }, solar('2023-01-01'))), { year: 2023, month: 2, day: 5, leap: false })
})

test('ngày giỗ of a death on the 30th, in a year whose month has 29 days, is the 29th', () => {
  // Chạp Ất Tỵ (2025) has 29 days: its last day is 16 February 2026
  const death = { year: 2010, month: 12, day: 30, leap: false }
  assert.deepEqual(nextAnniversary(death, solar('2025-03-01')), solar('2026-02-16'))
  // Chạp Quý Mão (2023) has 30 days: the giỗ stays on the 30th, 9 February 2024
  assert.deepEqual(nextAnniversary(death, solar('2023-03-01')), solar('2024-02-09'))
})

test('ngày giỗ of a death on the 30th stays in its month when a leap month follows', () => {
  // 2031: the 3rd month has 29 days and the leap 3rd comes next; the giỗ is the 29th, not leap 1st
  assert.deepEqual(nextAnniversary({ year: 2020, month: 3, day: 30, leap: false }, solar('2031-01-01')), solar('2031-04-20'))
  for (let year = 2026; year <= 2096; year++) {
    for (let month = 1; month <= 12; month++) {
      const kept = toLunar(nextAnniversary({ year: 2000, month, day: 30, leap: false }, solar(`${year}-01-01`)))
      const has30 = fromLunar({ year: kept.year, month, day: 30, leap: false }) !== null
      assert.deepEqual(kept, { year: kept.year, month, day: has30 ? 30 : 29, leap: false }, `30/${month} from ${year}`)
    }
  }
})
