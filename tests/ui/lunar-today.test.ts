// The date under the home page's title.
import { expect, test } from 'bun:test'

import { lunarToday } from '../../site/src/lunar-today'

const day = (s: string, lang: 'vi' | 'en' = 'vi') => {
  const [year, month, d] = s.split('-').map(Number)
  return lunarToday({ year, month, day: d }, lang)
}

test('says the lunar date and the days left until the next Tết', () => {
  expect(day('2026-12-29')).toBe('Hôm nay là 21 tháng Mười Một, còn 39 ngày nữa tới Tết.')
  expect(day('2027-02-05')).toBe('Hôm nay là 29 tháng Chạp, còn 1 ngày nữa tới Tết.')
  expect(day('2027-02-05', 'en')).toBe('Today is day 29 of lunar month 12, 1 day until Tết.')
})

test('greets on the three days of Tết, then counts to the next one', () => {
  expect(day('2027-02-06')).toBe('Hôm nay là mùng 1 Tết. Chúc mừng năm mới!')
  expect(day('2027-02-09')).toMatch(/^Hôm nay là mùng 4 tháng Giêng, còn \d+ ngày/)
  expect(day('2027-02-20')).toMatch(/rằm tháng Giêng/)
})

test('names the leap month', () => {
  expect(day('2025-08-01')).toMatch(/tháng Sáu nhuận/)
})
