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
  return `${new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 0 }).format(amount)}\u00a0₫`
}

/** The whole đồng in what someone typed ("1.000.000 ₫", "1 000 000"), or null when there are no digits. */
export function parseVND(text: string): number | null {
  const digits = text.replace(/\D/g, '').replace(/^0+(?=\d)/, '')
  return digits === '' ? null : Number(digits)
}
