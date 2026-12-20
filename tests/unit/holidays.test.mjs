// Holidays on the calendar: a lunar feast on the wrong solar day is wrong data, so the
// dates are checked against the days the government and the published calendar gave.
import assert from 'node:assert/strict'
import test from 'node:test'
import { holidays } from '../../registry/vui/lib/lunar.ts'

const on = (year, id) => {
  const found = holidays(year).filter((h) => h.id === id)
  assert.equal(found.length, 1, `${id} once in ${year}`)
  const { month, day } = found[0].date
  return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`
}

test('Giỗ Tổ Hùng Vương (10/3 lunar), the paid day off announced each year', () => {
  // 2023 doubled month 2, so the feast is in the ordinary month 3, not a month early
  for (const date of ['2023-04-29', '2024-04-18', '2025-04-07', '2026-04-26']) assert.equal(on(Number(date.slice(0, 4)), 'hung-kings'), date)
})

test('Tết Trung thu (15/8 lunar), across the leap month 6 of 2025', () => {
  for (const date of ['2023-09-29', '2024-09-17', '2025-10-06', '2026-09-25']) assert.equal(on(Number(date.slice(0, 4)), 'mid-autumn'), date)
})

test('the other lunar feasts land on their published days', () => {
  const days = {
    lantern: ['2024-02-24', '2025-02-12', '2026-03-03'],
    buddha: ['2024-05-22', '2025-05-12'],
    'doan-ngo': ['2024-06-10', '2025-05-31'],
    'vu-lan': ['2024-08-18', '2025-09-06'],
    'kitchen-gods': ['2025-01-22', '2026-02-10'],
  }
  for (const [id, dates] of Object.entries(days)) for (const date of dates) assert.equal(on(Number(date.slice(0, 4)), id), date, id)
})

test('Tết and Giao thừa: the eve is the 30th, or the 29th when month 12 is short (2026)', () => {
  assert.equal(on(2025, 'tet'), '2025-01-29')
  assert.equal(on(2025, 'new-year-eve'), '2025-01-28')
  assert.equal(on(2026, 'tet'), '2026-02-17')
  assert.equal(on(2026, 'new-year-eve'), '2026-02-16')
})

test('solar holidays and the paid days off of the Labour Code', () => {
  const list = holidays(2026)
  assert.equal(on(2026, 'reunification'), '2026-04-30')
  assert.equal(on(2026, 'national'), '2026-09-02')
  assert.deepEqual(list.filter((h) => h.dayOff).map((h) => h.id).sort(), ['hung-kings', 'labour', 'national', 'new-year', 'reunification', 'tet'])
  const keys = list.map((h) => h.date.month * 100 + h.date.day)
  assert.deepEqual(keys, [...keys].sort((a, b) => a - b), 'in date order')
  for (const y of [2020, 2023, 2025, 2030]) for (const h of holidays(y)) assert.equal(h.date.year, y)
})
