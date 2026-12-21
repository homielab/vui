// VietQR: the QR code a Vietnamese banking app scans to fill in a transfer (NAPAS 247, the
// EMVCo merchant-presented format), built in the browser with nothing sent anywhere.
// vietQRPayload writes the text of the code, qrCode draws any text as a QR code.

/**
 * The longest transfer content a code may carry, counted after the marks are removed.
 * Source: EMVCo "QR Code Specification for Payment Systems (EMV QRCPS): Merchant-Presented Mode"
 * v1.1, Table 3.7 "Data Objects for Additional Data Field Template (ID "62")": Purpose of
 * Transaction, ID "08", format ans, length "var. up to 25" (the same in Annex A). NAPAS's
 * VietQR format for NAPAS 247 transfers follows that table; no NAPAS document was found that
 * allows more, and an app may refuse or cut a longer one.
 */
export const VIETQR_MEMO_MAX = 25

export interface VietQROptions {
  /** The bank's 6-digit BIN as NAPAS lists it, such as `970415` (VietinBank). */
  bin: string
  /** Account number (or card number with `card`): 1–19 letters and digits. */
  account: string
  /** Whole đồng, from 1 up to 13 digits. Left out: the person types the amount in their app. */
  amount?: number
  /** Transfer content. Written without marks ("Mừng thọ" → "Mung tho"); at most 25 characters after that (`VIETQR_MEMO_MAX`). */
  memo?: string
  /** The number is a card number, not an account number. */
  card?: boolean
}

/**
 * Transfer content as the code carries it: Vietnamese marks removed (đ → d), anything but
 * letters, digits, spaces and . , : / _ - turned into a space, spaces collapsed.
 * vietQRMemo('Mừng thọ ông – Tết Ất Tỵ') → "Mung tho ong Tet At Ty".
 *
 * Self-contained (no helpers outside it), so its source can also be shipped as a script.
 */
export function vietQRMemo(memo: string): string {
  return memo
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .replace(/[^A-Za-z0-9 .,:/_-]+/g, ' ')
    .replace(/ +/g, ' ')
    .trim()
}

/**
 * The text of a VietQR transfer code: bank, account, and optionally the amount and the
 * transfer content, ending in its CRC. Throws a RangeError for a BIN that is not 6 digits,
 * an account that is not 1–19 letters and digits, an amount that is not whole đồng from 1
 * up to 13 digits, or content over 25 characters (VIETQR_MEMO_MAX).
 *
 * Self-contained (no helpers outside it), so its source can also be shipped as a script.
 */
export function vietQRPayload(options: VietQROptions): string {
  const { bin, account, amount, card = false } = options
  if (!/^\d{6}$/.test(bin)) throw new RangeError(`vietQRPayload: BIN "${bin}" is not 6 digits`)
  if (!/^[0-9A-Za-z]{1,19}$/.test(account)) throw new RangeError(`vietQRPayload: account "${account}" is not 1–19 letters and digits`)
  if (amount !== undefined && !(Number.isSafeInteger(amount) && amount >= 1 && amount <= 9_999_999_999_999)) {
    throw new RangeError(`vietQRPayload: amount ${amount} is not whole đồng from 1 up to 13 digits`)
  }
  // The same rule as vietQRMemo
  const memo = (options.memo ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .replace(/[^A-Za-z0-9 .,:/_-]+/g, ' ')
    .replace(/ +/g, ' ')
    .trim()
  // VIETQR_MEMO_MAX, written out because this function is self-contained; a unit test keeps the two equal
  const memoMax = 25
  if (memo.length > memoMax) throw new RangeError(`vietQRPayload: content is ${memo.length} characters, over ${memoMax}`)

  // Every field is id (2 digits) + length (2 digits) + value
  const field = (id: string, value: string) => id + String(value.length).padStart(2, '0') + value
  const beneficiary = field('00', bin) + field('01', account)
  const text =
    field('00', '01') +
    // 12: a code for one payment (it carries the amount); 11: a code used again and again
    field('01', amount === undefined ? '11' : '12') +
    field('38', field('00', 'A000000727') + field('01', beneficiary) + field('02', card ? 'QRIBFTTC' : 'QRIBFTTA')) +
    field('53', '704') +
    (amount === undefined ? '' : field('54', String(amount))) +
    field('58', 'VN') +
    (memo ? field('62', field('08', memo)) : '') +
    '6304'

  // CRC-16/CCITT-FALSE over everything up to and including "6304"
  let crc = 0xffff
  for (let i = 0; i < text.length; i++) {
    crc ^= text.charCodeAt(i) << 8
    for (let bit = 0; bit < 8; bit++) crc = crc & 0x8000 ? ((crc << 1) ^ 0x1021) & 0xffff : (crc << 1) & 0xffff
  }
  return text + crc.toString(16).toUpperCase().padStart(4, '0')
}

export interface QRCode {
  /** Modules along one side, without the quiet zone. */
  size: number
  /** `modules[y][x]` is true for a dark module. */
  modules: boolean[][]
  /** An SVG path of the dark modules, one unit per module, from 0 0. Leave 4 units of light margin around it. */
  path: string
}

/**
 * Text as a QR code: bytes (UTF-8), error correction level M, the smallest version from 1
 * to 15 that holds it (up to 412 bytes). Throws a RangeError for longer text.
 *
 * Self-contained (no helpers outside it), so its source can also be shipped as a script.
 */
export function qrCode(text: string): QRCode {
  const bytes = Array.from(new TextEncoder().encode(text))
  // Level M: error correction codewords per block and number of blocks, versions 1–15
  const ECC = [10, 16, 26, 18, 24, 16, 18, 22, 22, 26, 30, 22, 22, 24, 24]
  const BLOCKS = [1, 1, 1, 2, 2, 4, 4, 4, 5, 5, 5, 8, 9, 9, 10]
  const rawModules = (v: number) => {
    let n = (16 * v + 128) * v + 64
    if (v >= 2) {
      const align = Math.floor(v / 7) + 2
      n -= (25 * align - 10) * align - 55
      if (v >= 7) n -= 36
    }
    return n
  }
  const dataCodewords = (v: number) => Math.floor(rawModules(v) / 8) - ECC[v - 1] * BLOCKS[v - 1]

  let version = 1
  while (version <= 15 && 4 + (version < 10 ? 8 : 16) + bytes.length * 8 > dataCodewords(version) * 8) version++
  if (version > 15) throw new RangeError(`qrCode: ${bytes.length} bytes do not fit (412 at most)`)

  // Data: mode (bytes), length, the bytes, a terminator, then padding to the version's capacity
  const bits: number[] = []
  const push = (value: number, length: number) => {
    for (let i = length - 1; i >= 0; i--) bits.push((value >>> i) & 1)
  }
  push(4, 4)
  push(bytes.length, version < 10 ? 8 : 16)
  for (const b of bytes) push(b, 8)
  const capacity = dataCodewords(version) * 8
  push(0, Math.min(4, capacity - bits.length))
  push(0, (8 - (bits.length % 8)) % 8)
  for (let pad = 0xec; bits.length < capacity; pad ^= 0xec ^ 0x11) push(pad, 8)
  const data: number[] = []
  for (let i = 0; i < bits.length; i += 8) data.push(bits.slice(i, i + 8).reduce((a, b) => (a << 1) | b, 0))

  // Reed–Solomon error correction over GF(2^8), polynomial 0x11D
  const mul = (x: number, y: number) => {
    let z = 0
    for (let i = 7; i >= 0; i--) {
      z = (z << 1) ^ ((z >>> 7) * 0x11d)
      z ^= ((y >>> i) & 1) * x
    }
    return z
  }
  const eccLength = ECC[version - 1]
  const divisor = new Array<number>(eccLength).fill(0)
  divisor[eccLength - 1] = 1
  for (let i = 0, root = 1; i < eccLength; i++, root = mul(root, 2)) {
    for (let j = 0; j < eccLength; j++) {
      divisor[j] = mul(divisor[j], root)
      if (j + 1 < eccLength) divisor[j] ^= divisor[j + 1]
    }
  }
  const remainder = (block: number[]) => {
    const result = new Array<number>(eccLength).fill(0)
    for (const b of block) {
      const factor = b ^ (result.shift() as number)
      result.push(0)
      divisor.forEach((c, i) => (result[i] ^= mul(c, factor)))
    }
    return result
  }

  // Split into blocks (the first ones one codeword shorter), then interleave them
  const blockCount = BLOCKS[version - 1]
  const rawCodewords = Math.floor(rawModules(version) / 8)
  const shortBlocks = blockCount - (rawCodewords % blockCount)
  const shortLength = Math.floor(rawCodewords / blockCount) - eccLength
  const blocks: number[][] = []
  for (let i = 0, at = 0; i < blockCount; i++) {
    const part = data.slice(at, at + shortLength + (i < shortBlocks ? 0 : 1))
    at += part.length
    const ecc = remainder(part)
    // A short block gets a gap where the long ones have their last data codeword
    blocks.push([...part, ...(i < shortBlocks ? [-1] : []), ...ecc])
  }
  const codewords: number[] = []
  for (let i = 0; i < blocks[0].length; i++) for (const block of blocks) if (block[i] !== -1) codewords.push(block[i])

  const size = version * 4 + 17
  const modules = Array.from({ length: size }, () => new Array<boolean>(size).fill(false))
  const fixed = Array.from({ length: size }, () => new Array<boolean>(size).fill(false))
  const set = (x: number, y: number, dark: boolean) => {
    modules[y][x] = dark
    fixed[y][x] = true
  }

  // Timing lines, the three finder squares with their light border, the alignment squares
  for (let i = 0; i < size; i++) {
    set(6, i, i % 2 === 0)
    set(i, 6, i % 2 === 0)
  }
  for (const [cx, cy] of [
    [3, 3],
    [size - 4, 3],
    [3, size - 4],
  ]) {
    for (let dy = -4; dy <= 4; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        const x = cx + dx
        const y = cy + dy
        const ring = Math.max(Math.abs(dx), Math.abs(dy))
        if (x >= 0 && x < size && y >= 0 && y < size) set(x, y, ring !== 2 && ring !== 4)
      }
    }
  }
  const centres: number[] = []
  if (version > 1) {
    const count = Math.floor(version / 7) + 2
    const step = Math.ceil((version * 4 + 4) / (count * 2 - 2)) * 2
    for (let i = 0, at = size - 7; i < count - 1; i++, at -= step) centres.unshift(at)
    centres.unshift(6)
  }
  centres.forEach((cx, i) =>
    centres.forEach((cy, j) => {
      const last = centres.length - 1
      // Not on a finder square
      if ((i === 0 && j === 0) || (i === 0 && j === last) || (i === last && j === 0)) return
      for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) set(cx + dx, cy + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1)
    })
  )

  // Format information (level M + mask), written twice; called once per mask tried
  const format = (mask: number) => {
    let rem = mask
    for (let i = 0; i < 10; i++) rem = (rem << 1) ^ ((rem >>> 9) * 0x537)
    const value = ((mask << 10) | rem) ^ 0x5412
    const bit = (i: number) => ((value >>> i) & 1) === 1
    for (let i = 0; i <= 5; i++) set(8, i, bit(i))
    set(8, 7, bit(6))
    set(8, 8, bit(7))
    set(7, 8, bit(8))
    for (let i = 9; i < 15; i++) set(14 - i, 8, bit(i))
    for (let i = 0; i < 8; i++) set(size - 1 - i, 8, bit(i))
    for (let i = 8; i < 15; i++) set(8, size - 15 + i, bit(i))
    set(8, size - 8, true)
  }
  format(0)
  if (version >= 7) {
    let rem = version
    for (let i = 0; i < 12; i++) rem = (rem << 1) ^ ((rem >>> 11) * 0x1f25)
    const value = (version << 12) | rem
    for (let i = 0; i < 18; i++) {
      const dark = ((value >>> i) & 1) === 1
      const a = size - 11 + (i % 3)
      const b = Math.floor(i / 3)
      set(a, b, dark)
      set(b, a, dark)
    }
  }

  // The codewords, in two-module columns from the right, going up then down
  for (let right = size - 1, i = 0; right >= 1; right -= 2) {
    if (right === 6) right = 5
    for (let vert = 0; vert < size; vert++) {
      for (let j = 0; j < 2; j++) {
        const x = right - j
        const y = ((right + 1) & 2) === 0 ? size - 1 - vert : vert
        if (!fixed[y][x] && i < codewords.length * 8) {
          modules[y][x] = ((codewords[i >>> 3] >>> (7 - (i & 7))) & 1) === 1
          i++
        }
      }
    }
  }

  const MASKS: ((x: number, y: number) => boolean)[] = [
    (x, y) => (x + y) % 2 === 0,
    (_, y) => y % 2 === 0,
    (x) => x % 3 === 0,
    (x, y) => (x + y) % 3 === 0,
    (x, y) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0,
    (x, y) => ((x * y) % 2) + ((x * y) % 3) === 0,
    (x, y) => (((x * y) % 2) + ((x * y) % 3)) % 2 === 0,
    (x, y) => (((x + y) % 2) + ((x * y) % 3)) % 2 === 0,
  ]
  const apply = (mask: number) => {
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) if (!fixed[y][x] && MASKS[mask](x, y)) modules[y][x] = !modules[y][x]
  }
  // How hard the code is to read: long runs, 2 × 2 blocks, finder look-alikes, dark / light balance
  const penalty = () => {
    let score = 0
    let dark = 0
    for (let a = 0; a < size; a++) {
      for (const line of [modules[a], modules.map((row) => row[a])]) {
        const s = line.map((m) => (m ? '1' : '0')).join('')
        for (const run of s.match(/0{5,}|1{5,}/g) ?? []) score += run.length - 2
        for (let at = 0; at + 11 <= size; at++) {
          const part = s.slice(at, at + 11)
          if (part === '10111010000' || part === '00001011101') score += 40
        }
      }
      for (let b = 0; b < size; b++) {
        if (modules[a][b]) dark++
        if (a + 1 < size && b + 1 < size && modules[a][b] === modules[a][b + 1] && modules[a][b] === modules[a + 1][b] && modules[a][b] === modules[a + 1][b + 1]) score += 3
      }
    }
    const total = size * size
    return score + Math.max(0, Math.ceil(Math.abs(dark * 20 - total * 10) / total) - 1) * 10
  }
  let best = 0
  let least = Infinity
  for (let mask = 0; mask < 8; mask++) {
    apply(mask)
    format(mask)
    const score = penalty()
    if (score < least) {
      least = score
      best = mask
    }
    apply(mask)
  }
  apply(best)
  format(best)

  // One rectangle per run of dark modules in a row
  let path = ''
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      if (!modules[y][x]) continue
      let end = x
      while (end + 1 < size && modules[y][end + 1]) end++
      path += `M${x} ${y}h${end - x + 1}v1h-${end - x + 1}z`
      x = end
    }
  }
  return { size, modules, path }
}
