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

export interface ThongBaoLoiCtx {
  lang?: 'vi' | 'en' | (string & {})
  type?: string
  minLength?: number
  maxLength?: number
  min?: string
  max?: string
  step?: string
  title?: string
  value?: string
  valueLength?: number
  validationMessage?: string
}

const formatCount = (n: number, en: boolean) => (en ? n.toLocaleString('en') : dinhDangSo(n, 0))

function formatNumberBound(raw: string, en: boolean): string {
  const trimmed = raw.trim()
  const n = Number(trimmed)
  if (!trimmed || Number.isNaN(n)) return raw
  const dot = trimmed.indexOf('.')
  const decimals = dot === -1 ? 3 : Math.max(3, trimmed.length - dot - 1)
  return en ? n.toLocaleString('en', { maximumFractionDigits: decimals }) : dinhDangSo(n, decimals)
}

function formatBound(raw: string, type: string | undefined, en: boolean): string {
  if (type === 'number' || type === 'range' || (!type && /^-?\d+(?:\.\d+)?$/.test(raw.trim()))) {
    return formatNumberBound(raw, en)
  }
  if (!en) {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(raw.trim())
    if (match) return `${match[3]}/${match[2]}/${match[1]}`
  }
  return raw
}

/**
 * Turns a field's `ValidityState` into a short Vietnamese sentence (or English when `lang`
 * starts with `en`) so forms do not show the browser's OS-language bubble. Accepts an
 * `<input>`, `<select>` or `<textarea>` directly as `ctx`, or a plain object with the same
 * fields. Returns `''` when `validity.valid` is true.
 */
export function thongBaoLoi(validity: ValidityState, ctx: ThongBaoLoiCtx = {}): string {
  if (validity.valid) return ''
  const en = typeof ctx.lang === 'string' && ctx.lang.trim().toLowerCase().startsWith('en')
  const type = ctx.type

  if (validity.customError) {
    return ctx.validationMessage || (en ? 'Enter a valid value.' : 'Giá trị chưa hợp lệ.')
  }
  if (validity.valueMissing) {
    if (type === 'checkbox') return en ? 'Please tick this box.' : 'Vui lòng đánh dấu ô này.'
    if (type === 'radio' || type === 'select-one' || type === 'select-multiple') {
      return en ? 'Please choose an option.' : 'Vui lòng chọn một mục.'
    }
    if (type === 'file') return en ? 'Please choose a file.' : 'Vui lòng chọn tệp.'
    return en ? 'Please fill in this field.' : 'Vui lòng điền ô này.'
  }
  if (validity.typeMismatch) {
    if (type === 'email') return en ? 'Enter an email address, e.g. name@email.com.' : 'Email chưa đúng, ví dụ: ten@email.vn.'
    if (type === 'url') return en ? 'Enter a web address, e.g. https://example.com.' : 'Địa chỉ web chưa đúng, ví dụ: https://vui.homielab.com.'
    return en ? 'Enter a valid value.' : 'Giá trị chưa đúng dạng.'
  }
  if (validity.badInput) {
    if (type === 'number') return en ? 'Please enter a number.' : 'Vui lòng nhập một số.'
    return en ? 'Enter a valid value.' : 'Giá trị chưa đúng dạng.'
  }
  if (validity.tooShort) {
    const min = ctx.minLength
    const len = ctx.valueLength ?? (typeof ctx.value === 'string' ? ctx.value.length : undefined)
    if (min !== undefined && min >= 0) {
      const minText = formatCount(min, en)
      const unit = min === 1 ? 'character' : 'characters'
      if (len !== undefined) {
        return en
          ? `Use at least ${minText} ${unit} (you have ${formatCount(len, en)}).`
          : `Cần ít nhất ${minText} ký tự (hiện có ${formatCount(len, en)}).`
      }
      return en ? `Use at least ${minText} ${unit}.` : `Cần ít nhất ${minText} ký tự.`
    }
    return en ? 'This value is too short.' : 'Nội dung quá ngắn.'
  }
  if (validity.tooLong) {
    const max = ctx.maxLength
    const len = ctx.valueLength ?? (typeof ctx.value === 'string' ? ctx.value.length : undefined)
    if (max !== undefined && max >= 0) {
      const maxText = formatCount(max, en)
      const unit = max === 1 ? 'character' : 'characters'
      if (len !== undefined) {
        return en
          ? `Use at most ${maxText} ${unit} (you have ${formatCount(len, en)}).`
          : `Tối đa ${maxText} ký tự (hiện có ${formatCount(len, en)}).`
      }
      return en ? `Use at most ${maxText} ${unit}.` : `Tối đa ${maxText} ký tự.`
    }
    return en ? 'This value is too long.' : 'Nội dung quá dài.'
  }
  if (validity.rangeUnderflow) {
    if (ctx.min) {
      return en
        ? `The lowest allowed is ${formatBound(ctx.min, type, true)}.`
        : `Giá trị nhỏ nhất là ${formatBound(ctx.min, type, false)}.`
    }
    return en ? 'This value is too low.' : 'Giá trị quá nhỏ.'
  }
  if (validity.rangeOverflow) {
    if (ctx.max) {
      return en
        ? `The highest allowed is ${formatBound(ctx.max, type, true)}.`
        : `Giá trị lớn nhất là ${formatBound(ctx.max, type, false)}.`
    }
    return en ? 'This value is too high.' : 'Giá trị quá lớn.'
  }
  if (validity.stepMismatch) {
    if (ctx.step) {
      const step = formatBound(ctx.step, type, en)
      if (ctx.min) {
        const min = formatBound(ctx.min, type, en)
        return en
          ? `The value must be in steps of ${step}, starting from ${min}.`
          : `Giá trị phải theo bước ${step}, tính từ ${min}.`
      }
      return en ? `The value must be in steps of ${step}.` : `Giá trị phải theo bước ${step}.`
    }
    return en ? 'Enter a valid step value.' : 'Giá trị chưa đúng bước cho phép.'
  }
  if (validity.patternMismatch) {
    const title = ctx.title?.trim()
    if (title) return en ? `Match the requested format: ${title}` : `Chưa đúng định dạng: ${title}`
    return en ? 'Match the requested format.' : 'Chưa đúng định dạng yêu cầu.'
  }
  return ctx.validationMessage || (en ? 'Enter a valid value.' : 'Giá trị chưa hợp lệ.')
}

/**
 * A time as people type it, as 'HH:mm': '8h30', '8:30', '830', '8 giờ', '8:30 tối', '8.30pm' → '20:30'.
 * Null when it is not a time.
 */
export function docGio(text: string): string | null {
  const match = text
    .normalize('NFC')
    .trim()
    .toLowerCase()
    .match(/^(?:(\d{1,2})(?:\s*(?:[:.h]|giờ)\s*(\d{1,2})?)?|(\d{1,2})(\d{2}))\s*(?:phút|p)?\s*(am|pm|sa|ch|sáng|trưa|chiều|tối)?$/)
  if (!match) return null
  let hour = Number(match[1] ?? match[3])
  const minute = Number(match[2] ?? match[4] ?? 0)
  const half = match[5]
  if (half) {
    if (hour > 12 && /^(am|sa|sáng)$/.test(half)) return null
    if (/^(am|sa|sáng)$/.test(half) && hour === 12) hour = 0
    // 11 giờ trưa is before noon, 1 giờ trưa after it
    else if (/^(pm|ch|chiều|tối)$/.test(half) ? hour < 12 : half === 'trưa' && hour < 10) hour += 12
  }
  return hour < 24 && minute < 60 ? `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}` : null
}
