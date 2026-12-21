// Vietnamese đồng: write an amount the way a bank form does, in figures (1.000.000 ₫)
// and in words ("Một triệu đồng").

export interface DocSoOptions {
  /** The word for a zero tens digit before a unit (105): "linh" (default, the North) or "lẻ" (the South). */
  linh?: 'linh' | 'lẻ'
}

/**
 * An amount of đồng in words, as on a bank form: docSoTienVND(1005) → "Một nghìn không trăm
 * linh năm đồng". Whole đồng from 0 up; a number up to Number.MAX_SAFE_INTEGER, a bigint of
 * any size. Throws a RangeError for a negative or fractional amount.
 *
 * Self-contained (no helpers outside it), so its source can also be shipped as a script.
 */
export function docSoTienVND(amount: number | bigint, options: DocSoOptions = {}): string {
  if (typeof amount === 'number' && !(Number.isSafeInteger(amount) && amount >= 0)) {
    throw new RangeError(`docSoTienVND: ${amount} is not a whole amount of đồng from 0 to Number.MAX_SAFE_INTEGER`)
  }
  let n = BigInt(amount)
  if (n < 0n) throw new RangeError(`docSoTienVND: ${amount} is negative`)
  const linh = options.linh ?? 'linh'
  const DIGITS = ['không', 'một', 'hai', 'ba', 'bốn', 'năm', 'sáu', 'bảy', 'tám', 'chín']

  // One group of three digits. A group after another one is read in full ("không trăm linh năm").
  const group = (g: number, full: boolean): string[] => {
    const h = Math.floor(g / 100)
    const t = Math.floor(g / 10) % 10
    const u = g % 10
    const words: string[] = []
    if (full || h > 0) words.push(DIGITS[h], 'trăm')
    if (t === 0) {
      if (u > 0 && words.length > 0) words.push(linh)
      if (u > 0) words.push(DIGITS[u])
    } else {
      words.push(t === 1 ? 'mười' : `${DIGITS[t]} mươi`)
      if (u === 1 && t > 1) words.push('mốt')
      else if (u === 4 && t > 1) words.push('tư')
      else if (u === 5) words.push('lăm')
      else if (u > 0) words.push(DIGITS[u])
    }
    return words
  }

  // Below one tỷ: triệu, nghìn and the rest; groups of zeros are left out.
  const belowTy = (m: number, full: boolean): string[] => {
    const words: string[] = []
    const parts: [number, string][] = [
      [Math.floor(m / 1_000_000), 'triệu'],
      [Math.floor(m / 1000) % 1000, 'nghìn'],
      [m % 1000, '']
    ]
    for (const [g, unit] of parts) {
      if (g === 0) continue
      words.push(...group(g, full || words.length > 0))
      if (unit) words.push(unit)
    }
    return words
  }

  // Each nine digits is one more "tỷ": 10^18 is "một tỷ tỷ".
  const read = (x: bigint, full: boolean): string[] => {
    const BILLION = 1_000_000_000n
    if (x < BILLION) return belowTy(Number(x), full)
    const high = read(x / BILLION, full)
    const low = Number(x % BILLION)
    return low === 0 ? [...high, 'tỷ'] : [...high, 'tỷ', ...belowTy(low, true)]
  }

  const words = n === 0n ? ['không'] : read(n, false)
  const text = `${words.join(' ')} đồng`
  return text.charAt(0).toUpperCase() + text.slice(1)
}

/** An amount in figures, the Vietnamese way: formatVND(1000000) → "1.000.000 ₫" (a no-break space before ₫). */
export function formatVND(amount: number | bigint): string {
  // A small negative number that rounds to zero is 0, not "-0"
  const value = typeof amount === 'number' && Math.abs(amount) < 0.5 ? 0 : amount
  return `${new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 0 }).format(value)}\u00a0₫`
}

/**
 * The whole đồng in what someone typed, or null when there is no number in it:
 * - figures the Vietnamese way or the English way: "1.000.000 ₫", "1 000 000", "100,000đ",
 *   "1.000.000,50" (a comma before decimals; a single comma or dot followed by exactly three
 *   digits groups thousands)
 * - a minus before the number: "-5.000" → -5000
 * - k, nghìn / ngàn, tr / triệu / củ, tỷ / tỉ after a number: "1,5 triệu" → 1500000,
 *   "2 triệu 500 nghìn" → 2500000, and as people write prices, "1tr2" → 1200000
 * Decimals are rounded to whole đồng. Letters that are not one of those words are ignored.
 */
export function parseVND(text: string): number | null {
  const folded = String(text)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[đð]/g, 'd')
  const first = folded.search(/\d/)
  if (first < 0) return null
  const sign = /[-\u2212]/.test(folded.slice(0, first)) ? -1 : 1
  const UNITS: Record<string, number> = { k: 1e3, nghin: 1e3, ngan: 1e3, tr: 1e6, trieu: 1e6, cu: 1e6, ty: 1e9, ti: 1e9 }

  // One number: which of . and , groups thousands and which comes before decimals
  const read = (figures: string, unit: boolean): number => {
    const s = figures.replace(/[\s\u00a0\u202f]/g, '').replace(/^[.,]+|[.,]+$/g, '')
    const dots = s.split('.').length - 1
    const commas = s.split(',').length - 1
    let point = ''
    if (dots && commas) point = s.lastIndexOf('.') > s.lastIndexOf(',') ? '.' : ','
    else if (commas === 1 || (unit && dots === 1)) {
      const mark = commas ? ',' : '.'
      if (s.length - s.indexOf(mark) - 1 !== 3) point = mark
    }
    if (!point) return Number(s.replace(/[.,]/g, ''))
    const at = s.lastIndexOf(point)
    return Number(`${s.slice(0, at).replace(/[.,]/g, '')}.${s.slice(at + 1).replace(/[.,]/g, '')}`)
  }

  const terms = [...folded.matchAll(/(\d[\d.,\s\u00a0\u202f]*?)\s*(trieu|nghin|ngan|tr|cu|ty|ti|k)(?![a-z])/g)]
  let amount: number
  if (terms.length === 0) {
    // No unit: every figure is one number, so a stray letter or a half-typed dot changes nothing
    amount = read(folded.replace(/[^\d.,]/g, ''), false)
  } else {
    amount = 0
    let end = 0
    let last = 1
    for (const term of terms) {
      if (/\d/.test(folded.slice(end, term.index))) return null
      last = UNITS[term[2]]
      amount += read(term[1], true) * last
      end = term.index + term[0].length
    }
    // "1tr2", "1 triệu 250": the digits after the last unit are its decimals
    const rest = folded.slice(end).match(/^\s*(\d+)(?![\d.,])/)
    if (rest && rest[1].length <= Math.min(3, Math.log10(last))) amount += Number(`0.${rest[1]}`) * last
    else if (/\d/.test(folded.slice(end))) return null
  }
  return Number.isFinite(amount) ? sign * Math.round(amount) || 0 : null
}
