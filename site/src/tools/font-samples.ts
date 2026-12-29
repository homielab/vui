// What the font page offers to try and to copy.
export type FontLang = 'vi' | 'en'

export const SAMPLES: Record<FontLang, { id: string; label: string; text: string }[]> = {
  vi: [
    { id: 'name', label: 'Tên người', text: 'Nguyễn Thị Ánh Nguyệt' },
    { id: 'text', label: 'Đoạn văn', text: 'Những người thợ gốm Bát Tràng vẫn giữ lửa lò suốt bốn mùa, từ Tết đến Trung thu.' },
    { id: 'price', label: 'Giá tiền', text: '+11.111.110 ₫\n−28.888.400 ₫\n+1.171.110 ₫' },
    { id: 'code', label: 'Mã số', text: 'VIL-60981-lI0O' }
  ],
  en: [
    { id: 'name', label: 'Names', text: 'Nguyễn Thị Ánh Nguyệt' },
    { id: 'text', label: 'Paragraph', text: 'The potters of Bát Tràng keep their kilns warm through all four seasons, from Tết to the Mid-Autumn Festival.' },
    { id: 'price', label: 'Prices', text: '+11.111.110 ₫\n−28.888.400 ₫\n+1.171.110 ₫' },
    { id: 'code', label: 'Codes', text: 'VIL-60981-lI0O' }
  ]
}

/** The OpenType features worth switching, in the order of the page. */
export const FEATURES = ['tnum', 'ss02', 'ss01', 'zero'] as const
export type Feature = (typeof FEATURES)[number]

/** The CSS for a choice; a value left at its default is not written. */
export function fontCss({ weight, italic, features }: { weight: number; italic: boolean; features: readonly Feature[] }): string {
  const lines = ["font-family: 'Vietnam UI Sans', sans-serif;"]
  if (weight !== 400) lines.push(`font-weight: ${weight};`)
  if (italic) lines.push('font-style: italic;')
  const rest = FEATURES.filter((f) => f !== 'tnum' && features.includes(f))
  if (features.includes('tnum')) lines.push('font-variant-numeric: tabular-nums;')
  if (rest.length) lines.push(`font-feature-settings: ${rest.map((f) => `'${f}'`).join(', ')};`)
  return lines.join('\n')
}

const TONES = ['', '\u0300', '\u0301', '\u0309', '\u0303', '\u0323']
const vowels = (letters: string) => [...letters].flatMap((v) => TONES.map((t) => (v + t).normalize('NFC')))

export const GLYPHS: { id: string; vi: string; en: string; chars: string[] }[] = [
  { id: 'vietnamese', vi: 'Tiếng Việt', en: 'Vietnamese', chars: [...vowels('aăâeêioôơuưy'), 'đ', ...vowels('AĂÂEÊIOÔƠUƯY'), 'Đ'] },
  { id: 'numbers', vi: 'Số và dấu toán', en: 'Numbers and math', chars: [...'0123456789+−×÷=±<>≤≥≠≈%‰∞√∑½¼¾⅛⅜⅝⅞°′″ΩΔμπτφω'] },
  { id: 'money', vi: 'Tiền tệ', en: 'Currency', chars: [...'₫€$£¥¢₿¤№'] },
  { id: 'arrows', vi: 'Mũi tên, ký hiệu', en: 'Arrows and signs', chars: [...'←↑→↓↔↕↖↗↘↙✓✕★☆•·…–—“”‘’«»‹›§¶†‡©®™'] },
  { id: 'keys', vi: 'Phím', en: 'Keys', chars: [...'⌘⇧⌥⌃⌫↵'] },
  { id: 'european', vi: 'Châu Âu, pinyin', en: 'European and pinyin', chars: [...'äöüßçñåæøœłčďěňřšťůžľĺŕęąćńśźżőűğışșțāēģīķļņūǎǐǒǔǖǘǚǜ'] }
]
