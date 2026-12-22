import { lunarMonthName, lunarYearName, toLunar } from '@homielab/vui/lunar'
import { dinhDangSo } from '@homielab/vui/vi'
import { docSoTienVND } from '@homielab/vui/vnd'

/** 1500000 → "1.500.000" */
export const grouped = (amount) => (amount === null ? '' : dinhDangSo(amount))

/** 1500000 → "Một triệu năm trăm nghìn đồng" */
export const inWords = (amount) => (amount === null ? '' : docSoTienVND(amount))

const digitsOf = (text) => text.replace(/\D/g, '').replace(/^0+(?=\d)/, '')

/** Groups what was typed in the field and keeps the caret after the same digit. Returns the amount, null when empty. */
export function typeAmount(input) {
  let left = digitsOf(input.value.slice(0, input.selectionStart)).length
  const digits = digitsOf(input.value).slice(0, 15)
  const amount = digits ? Number(digits) : null
  input.value = grouped(amount)
  let at = 0
  while (at < input.value.length && left > 0) if (/\d/.test(input.value[at++])) left--
  input.setSelectionRange(at, at)
  return amount
}

/** "2027-02-06" → "Âm lịch: 1 tháng Giêng năm Đinh Mùi" */
export function lunarText(isoDate) {
  const [year, month, day] = isoDate.split('-').map(Number)
  if (!year || year < 1900 || year > 2100) return ''
  const lunar = toLunar({ year, month, day })
  return `Âm lịch: ${lunar.day} tháng ${lunarMonthName(lunar.month)}${lunar.leap ? ' nhuận' : ''} năm ${lunarYearName(lunar.year)}`
}
