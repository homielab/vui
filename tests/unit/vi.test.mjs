// Vietnamese text helpers: the cases apps get wrong (Đ, combining marks, sorting and
// initials by the given name) and the ways Vietnam writes dates and numbers.
import assert from 'node:assert/strict'
import test from 'node:test'
import { formatVND } from '../../registry/vui/lib/vnd.ts'
import { boDau, cachDay, chuDau, dinhDangNgay, dinhDangSo, khongDau, soSanhTen, tenGoi, tien, timKhongDau } from '../../registry/vui/lib/vi.ts'

const nfd = (text) => text.normalize('NFD')

test('boDau removes marks, keeps case, and replaces đ / Đ', () => {
  assert.equal(boDau('Đường Nguyễn Huệ, quận Đống Đa'), 'Duong Nguyen Hue, quan Dong Da')
  assert.equal(boDau(nfd('Trần Thị Mỹ Hạnh')), 'Tran Thi My Hanh')
  assert.equal(boDau('ăâêôơư ĂÂÊÔƠƯ đĐ'), 'aaeoou AAEOOU dD')
  // Ð (U+00D0) looks like Đ and is typed in its place by some keyboards
  assert.equal(boDau('\u00d0à Nẵng'), 'Da Nang')
  assert.equal(khongDau('\u00d0à Nẵng'), 'da nang')
  assert.equal(boDau('abc 123'), 'abc 123')
  assert.equal(boDau(''), '')
  assert.equal(khongDau('Hà Nội'), 'ha noi')
})

test('timKhongDau finds text typed without marks, in either Unicode form', () => {
  assert.equal(timKhongDau('Đà Nẵng', 'da nang'), true)
  assert.equal(timKhongDau('Đà Nẵng', '  ĐÀ '), true)
  assert.equal(timKhongDau(nfd('Thừa Thiên Huế'), 'hue'), true)
  assert.equal(timKhongDau('Thừa Thiên Huế', nfd('Huế')), true)
  assert.equal(timKhongDau('Hà Nội', 'hai'), false)
  assert.equal(timKhongDau('Hà Nội', ''), true)
  assert.equal(timKhongDau('', 'a'), false)
})

test('tenGoi is the last word of the name', () => {
  assert.equal(tenGoi('Nguyễn Thị Minh Khai'), 'Khai')
  assert.equal(tenGoi('  Trần   Hưng  Đạo '), 'Đạo')
  assert.equal(tenGoi('Madonna'), 'Madonna')
  assert.equal(tenGoi(nfd('Lê Lợi')), 'Lợi')
  assert.equal(tenGoi(''), '')
  assert.equal(tenGoi('   '), '')
})

test('soSanhTen sorts by the given name in the Vietnamese alphabet, then by the whole name', () => {
  const names = ['Trần Văn Ân', 'Đỗ Thị Mai', 'Lê Văn An', 'Phạm Đức Anh', 'Nguyễn Đạt', 'Vũ Dũng', 'Bùi Thị An', '', 'Ăn']
  assert.deepEqual(names.toSorted(soSanhTen), ['', 'Bùi Thị An', 'Lê Văn An', 'Phạm Đức Anh', 'Ăn', 'Trần Văn Ân', 'Vũ Dũng', 'Nguyễn Đạt', 'Đỗ Thị Mai'])
  assert.equal(soSanhTen(nfd('Trần Văn Ân'), 'Trần Văn Ân'), 0)
  assert.equal(soSanhTen('Mai', 'Đỗ Thị Mai') !== 0, true)
})

test('chuDau takes the first letter of the given name; two letters add the family name', () => {
  assert.equal(chuDau('Nguyễn Thị Minh Khai'), 'K')
  assert.equal(chuDau('Nguyễn Thị Minh Khai', 2), 'NK')
  assert.equal(chuDau('trần hưng đạo'), 'Đ')
  assert.equal(chuDau(nfd('Lê Văn Ấn')), 'Ấ')
  assert.equal(chuDau('Madonna', 2), 'M')
  assert.equal(chuDau(''), '')
  assert.equal(chuDau('   ', 2), '')
})

test('dinhDangNgay writes the day first, with the weekday in words', () => {
  const date = new Date(2026, 11, 21, 14, 5)
  assert.equal(dinhDangNgay(date), '21/12/2026')
  assert.equal(dinhDangNgay(date, 'chu'), 'Thứ Hai, 21 tháng 12')
  assert.equal(dinhDangNgay(date, 'day-du'), 'Thứ Hai, 21 tháng 12 năm 2026')
  assert.equal(dinhDangNgay(date, 'gio'), '14:05 21/12/2026')
  assert.equal(dinhDangNgay(new Date(2027, 1, 7, 9, 0)), '07/02/2027')
  assert.equal(dinhDangNgay(new Date(2027, 1, 7), 'chu'), 'Chủ Nhật, 7 tháng 2')
})

test('cachDay counts from the given moment, back and ahead', () => {
  const now = new Date(2026, 11, 21, 10, 0, 0)
  const ago = (ms) => cachDay(new Date(+now - ms), now)
  const MIN = 60_000
  const HOUR = 60 * MIN
  const DAY = 24 * HOUR
  assert.equal(ago(0), 'vừa xong')
  assert.equal(ago(30_000), 'vừa xong')
  assert.equal(ago(5 * MIN), '5 phút trước')
  assert.equal(ago(59 * MIN + 59_000), '59 phút trước')
  assert.equal(ago(2 * HOUR), '2 giờ trước')
  assert.equal(ago(23 * HOUR), '23 giờ trước')
  assert.equal(ago(DAY), 'hôm qua')
  // calendar days, not 24-hour spans: 01:00 yesterday is "hôm qua", 21:00 the day before is "hôm kia"
  assert.equal(ago(DAY + 9 * HOUR), 'hôm qua')
  assert.equal(ago(DAY + 13 * HOUR), 'hôm kia')
  assert.equal(ago(3 * DAY), '3 ngày trước')
  assert.equal(ago(15 * DAY), '2 tuần trước')
  assert.equal(ago(100 * DAY), '3 tháng trước')
  assert.equal(ago(800 * DAY), '2 năm trước')
  assert.equal(ago(-5 * MIN), 'sau 5 phút nữa')
  assert.equal(cachDay(+now - 5 * MIN, +now), '5 phút trước')
})

test('cachDay gives an empty string for an invalid date', () => {
  assert.equal(cachDay(Number.NaN), '')
  assert.equal(cachDay(new Date('')), '')
  assert.equal(cachDay(Date.now(), Number.NaN), '')
})

test('dinhDangSo and tien never write -0', () => {
  assert.equal(tien(-0.4), '0\u00a0₫')
  assert.equal(dinhDangSo(-0.0001), '0')
  assert.equal(tien(-1500), '-1.500\u00a0₫')
})

test('dinhDangSo and tien use a dot for thousands and a comma for decimals', () => {
  assert.equal(dinhDangSo(1234567), '1.234.567')
  assert.equal(dinhDangSo(1234567.5), '1.234.567,5')
  assert.equal(dinhDangSo(0.12345), '0,123')
  assert.equal(dinhDangSo(2.5, 0), '3')
  assert.equal(dinhDangSo(-1500), '-1.500')
  assert.equal(tien(1234567), '1.234.567\u00a0₫')
  assert.equal(tien(0), '0\u00a0₫')
  for (const amount of [0, 999, 1000, 1_234_567, 20_000_000_000]) assert.equal(tien(amount), formatVND(amount))
})
