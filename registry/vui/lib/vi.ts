// Small helpers every Vietnamese app ends up writing: search without marks, names sorted
// and abbreviated by the given name, dates and numbers the way Vietnam writes them.
// No dependency; each function works on its own.

/**
 * The text without Vietnamese tone and vowel marks, case kept: "Đường Nguyễn Huệ" → "Duong Nguyen Hue".
 * đ and Đ are letters of their own that Unicode does not decompose, so they are replaced by hand,
 * and so is the look-alike Ð (U+00D0) that some keyboards and old fonts put in their place;
 * text typed with combining marks (NFD) gives the same result as precomposed text (NFC).
 */
export function boDau(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/[ĐÐ]/g, 'D')
}

/** The key to compare by when searching: no marks, lower case. "Hà Nội" → "ha noi". */
export function khongDau(text: string): string {
  return boDau(text).toLowerCase()
}

/**
 * Does `query` occur in `haystack` when marks, case and surrounding spaces are ignored?
 * timKhongDau('Đà Nẵng', 'da nang') → true. An empty query matches everything.
 */
export function timKhongDau(haystack: string, query: string): boolean {
  return khongDau(haystack).includes(khongDau(query.trim()))
}

const words = (name: string) => name.normalize('NFC').trim().split(/\s+/).filter(Boolean)

/**
 * The name a person is called by: the given name, which is the last word.
 * tenGoi('Nguyễn Thị Minh Khai') → "Khai"; a one-word name is its own given name; '' → ''.
 */
export function tenGoi(hoTen: string): string {
  return words(hoTen).at(-1) ?? ''
}

let collator: Intl.Collator | undefined

/**
 * Orders two full names as a Vietnamese class list does: by the given name, then by the
 * whole name, in the Vietnamese alphabet (a ă â, d đ, o ô ơ…). For Array.prototype.sort:
 * names.sort(soSanhTen), or people.sort((a, b) => soSanhTen(a.name, b.name)).
 */
export function soSanhTen(a: string, b: string): number {
  collator ??= new Intl.Collator('vi')
  return collator.compare(tenGoi(a), tenGoi(b)) || collator.compare(words(a).join(' '), words(b).join(' '))
}

/**
 * Initials for an avatar. A Vietnamese person is called by the given name, so one letter is
 * its first letter: "Nguyễn Thị Minh Khai" → "K", not "N" (the family name, shared by
 * millions). With two letters the family name comes first: "NK". '' → ''.
 */
export function chuDau(hoTen: string, letters: 1 | 2 = 1): string {
  const all = words(hoTen)
  if (all.length === 0) return ''
  // By code point, so a letter outside the BMP or an emoji is not cut in half
  const first = (word: string) => (Array.from(word)[0] ?? '').toLocaleUpperCase('vi')
  const given = first(all[all.length - 1])
  return letters === 2 && all.length > 1 ? first(all[0]) + given : given
}

const WEEKDAYS = ['Chủ Nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy']
const two = (n: number) => String(n).padStart(2, '0')

/**
 * A date the way Vietnam writes it, from the date's local time:
 * - 'so' (default): "21/12/2026", day first
 * - 'chu': "Thứ Hai, 21 tháng 12"
 * - 'day-du': "Thứ Hai, 21 tháng 12 năm 2026"
 * - 'gio': "14:05 21/12/2026", 24-hour clock
 */
export function dinhDangNgay(date: Date, style: 'so' | 'chu' | 'day-du' | 'gio' = 'so'): string {
  const day = date.getDate()
  const month = date.getMonth() + 1
  const year = date.getFullYear()
  const digits = `${two(day)}/${two(month)}/${year}`
  if (style === 'so') return digits
  if (style === 'gio') return `${two(date.getHours())}:${two(date.getMinutes())} ${digits}`
  const text = `${WEEKDAYS[date.getDay()]}, ${day} tháng ${month}`
  return style === 'chu' ? text : `${text} năm ${year}`
}

const startOfDay = (time: number) => {
  const date = new Date(time)
  return new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime()
}

/**
 * How long ago (or how far ahead) a moment is, in words: "vừa xong", "5 phút trước",
 * "2 giờ trước", "hôm qua", "3 ngày trước", "2 tuần trước", "sau 5 phút nữa".
 * `now` is the moment to count from (default: the present), so a test or a server can fix it.
 * An invalid date (NaN, new Date('')) gives ''.
 */
export function cachDay(date: Date | number, now: Date | number = Date.now()): string {
  const diff = +date - +now
  if (Number.isNaN(diff)) return ''
  const abs = Math.abs(diff)
  if (abs < 45_000) return 'vừa xong'
  const sign = diff < 0 ? -1 : 1
  const say = (value: number, unit: Intl.RelativeTimeFormatUnit, numeric: 'always' | 'auto' = 'always') => {
    const text = new Intl.RelativeTimeFormat('vi', { numeric }).format(sign * value, unit)
    return text.charAt(0).toLocaleLowerCase('vi') + text.slice(1)
  }
  if (abs < 3_600_000) return say(Math.max(1, Math.floor(abs / 60_000)), 'minute')
  if (abs < 86_400_000) return say(Math.floor(abs / 3_600_000), 'hour')
  // From a day on, count calendar days: yesterday evening is "hôm qua" the whole of today
  const days = Math.round(Math.abs(startOfDay(+date) - startOfDay(+now)) / 86_400_000)
  if (days < 7) return say(days, 'day', 'auto')
  if (days < 30) return say(Math.floor(days / 7), 'week')
  if (days < 365) return say(Math.floor(days / 30), 'month')
  return say(Math.floor(days / 365), 'year')
}

/**
 * A number with Vietnam's separators: a dot between thousands and a comma before decimals.
 * dinhDangSo(1234567.5) → "1.234.567,5". `decimals` is the most decimal places kept (default 3).
 */
export function dinhDangSo(value: number, decimals = 3): string {
  // A small negative number that rounds to zero is 0, not "-0"
  const zero = Math.abs(value) < 0.5 * 10 ** -decimals
  return new Intl.NumberFormat('vi-VN', { maximumFractionDigits: decimals }).format(zero ? 0 : value)
}

/** An amount of đồng: tien(1234567) → "1.234.567 ₫" (a non-breaking space before ₫, no decimals). */
export function tien(amount: number): string {
  return `${dinhDangSo(amount, 0)}\u00a0₫`
}
