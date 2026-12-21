// Amounts of đồng in words: a wrong word on a payment form is a wrong amount, so each
// rule of how Vietnamese reads numbers is checked (linh / lẻ, mốt, lăm, tư, nghìn / triệu / tỷ).
import assert from 'node:assert/strict'
import test from 'node:test'
import { docSoTienVND, formatVND, parseVND } from '../../registry/vui/lib/vnd.ts'

test('small amounts: không, the units, mười, lăm, mốt', () => {
  assert.equal(docSoTienVND(0), 'Không đồng')
  assert.equal(docSoTienVND(5), 'Năm đồng')
  assert.equal(docSoTienVND(10), 'Mười đồng')
  assert.equal(docSoTienVND(14), 'Mười bốn đồng')
  assert.equal(docSoTienVND(15), 'Mười lăm đồng')
  assert.equal(docSoTienVND(21), 'Hai mươi mốt đồng')
  assert.equal(docSoTienVND(24), 'Hai mươi tư đồng')
  assert.equal(docSoTienVND(55), 'Năm mươi lăm đồng')
  assert.equal(docSoTienVND(90), 'Chín mươi đồng')
})

test('a zero tens digit reads linh, or lẻ when asked', () => {
  assert.equal(docSoTienVND(101), 'Một trăm linh một đồng')
  assert.equal(docSoTienVND(104), 'Một trăm linh bốn đồng')
  assert.equal(docSoTienVND(105, { linh: 'lẻ' }), 'Một trăm lẻ năm đồng')
  assert.equal(docSoTienVND(300), 'Ba trăm đồng')
})

test('a group after another one is read in full, groups of zeros are left out', () => {
  assert.equal(docSoTienVND(1005), 'Một nghìn không trăm linh năm đồng')
  assert.equal(docSoTienVND(1_000_000), 'Một triệu đồng')
  assert.equal(docSoTienVND(1_000_005), 'Một triệu không trăm linh năm đồng')
  assert.equal(docSoTienVND(2_050_000), 'Hai triệu không trăm năm mươi nghìn đồng')
  assert.equal(docSoTienVND(15_500_000), 'Mười lăm triệu năm trăm nghìn đồng')
})

test('tỷ, nghìn tỷ and beyond', () => {
  assert.equal(docSoTienVND(1_000_000_000), 'Một tỷ đồng')
  assert.equal(docSoTienVND(2_000_005_000), 'Hai tỷ không trăm linh năm nghìn đồng')
  assert.equal(docSoTienVND(1_234_567_891), 'Một tỷ hai trăm ba mươi tư triệu năm trăm sáu mươi bảy nghìn tám trăm chín mươi mốt đồng')
  assert.equal(docSoTienVND(1_000_000_000_000), 'Một nghìn tỷ đồng')
  assert.equal(docSoTienVND(10n ** 18n), 'Một tỷ tỷ đồng')
})

test('the largest number: Number.MAX_SAFE_INTEGER; beyond it, negative or fractional throws', () => {
  assert.equal(
    docSoTienVND(Number.MAX_SAFE_INTEGER),
    'Chín triệu không trăm linh bảy nghìn một trăm chín mươi chín tỷ hai trăm năm mươi tư triệu bảy trăm bốn mươi nghìn chín trăm chín mươi mốt đồng'
  )
  assert.throws(() => docSoTienVND(Number.MAX_SAFE_INTEGER + 1), RangeError)
  assert.throws(() => docSoTienVND(-1), RangeError)
  assert.throws(() => docSoTienVND(-1n), RangeError)
  assert.throws(() => docSoTienVND(1.5), RangeError)
  assert.throws(() => docSoTienVND(Number.NaN), RangeError)
})

test('figures: formatVND groups by dots, parseVND reads back what was typed', () => {
  assert.equal(formatVND(1_000_000), '1.000.000\u00a0₫')
  assert.equal(formatVND(0), '0\u00a0₫')
  assert.equal(parseVND('1.000.000 ₫'), 1_000_000)
  assert.equal(parseVND('00120'), 120)
  assert.equal(parseVND('₫'), null)
  assert.equal(formatVND(-0.4), '0\u00a0₫')
})

test('parseVND: a comma before decimals, rounded to whole đồng; either way of grouping', () => {
  assert.equal(parseVND('1.000.000,50 ₫'), 1_000_001)
  assert.equal(parseVND('1.000.000,4'), 1_000_000)
  assert.equal(parseVND('1,000,000.5'), 1_000_001)
  assert.equal(parseVND('100,000đ'), 100_000)
  assert.equal(parseVND('1 000 000'), 1_000_000)
  assert.equal(parseVND('Số tiền: 1.200.000 VND'), 1_200_000)
})

test('parseVND: a minus before the number makes it negative', () => {
  assert.equal(parseVND('-5000'), -5000)
  assert.equal(parseVND('−5.000 ₫'), -5000)
  assert.equal(parseVND('-0,4'), 0)
  assert.equal(parseVND('5000-'), 5000)
})

test('parseVND: nghìn, triệu, tỷ and their short forms multiply', () => {
  assert.equal(parseVND('1,5 triệu'), 1_500_000)
  assert.equal(parseVND('1.5 triệu'), 1_500_000)
  assert.equal(parseVND('1.500 triệu'), 1_500_000_000)
  assert.equal(parseVND('500k'), 500_000)
  assert.equal(parseVND('20 nghìn'), 20_000)
  assert.equal(parseVND('20 ngàn'), 20_000)
  assert.equal(parseVND('12 tr'), 12_000_000)
  assert.equal(parseVND('2 củ'), 2_000_000)
  assert.equal(parseVND('3 tỷ'), 3_000_000_000)
  assert.equal(parseVND('3 tỉ'), 3_000_000_000)
  assert.equal(parseVND('2 triệu 500 nghìn'), 2_500_000)
  assert.equal(parseVND('1 tỷ 200 triệu'), 1_200_000_000)
})

test('parseVND: digits after the last unit are its decimals, as prices are written', () => {
  assert.equal(parseVND('1tr2'), 1_200_000)
  assert.equal(parseVND('1 triệu 250'), 1_250_000)
  assert.equal(parseVND('1k5'), 1500)
  assert.equal(parseVND('1 tỷ 2'), 1_200_000_000)
  assert.equal(parseVND('5 triệu 12345'), null)
})

test('parseVND: a stray letter or a half-typed separator in a field changes nothing', () => {
  assert.equal(parseVND('1.0x00'), 1000)
  assert.equal(parseVND('1.000,'), 1000)
  assert.equal(parseVND('1.0005'), 10_005)
  assert.equal(parseVND('công ty 5'), 5)
})
