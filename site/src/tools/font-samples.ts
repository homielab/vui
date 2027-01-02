// What the font pages offer to try and to copy, for each of the fonts.
export type FontLang = 'vi' | 'en'
export type FontId = 'sans' | 'mono' | 'serif' | 'sign'
type Words = Record<FontLang, string>

/** A switch of the tester: an OpenType feature, or `display`, the cut of the serif for titles. */
export interface Feature {
  id: string
  label: Words
  /** Letters that show what it does. */
  show?: string
}
export interface Sample {
  id: string
  label: Words
  text: Words
  /** Settings the sample needs to make its point; the others stay as they are. */
  size?: number
  weight?: number
  width?: number
  on?: string[]
  off?: string[]
  /** Lines stay whole and close together, so box drawing joins. */
  table?: boolean
}
export interface GlyphGroup {
  id: string
  label: Words
  chars: string[]
}
export interface FontInfo {
  family: string
  fallback: string
  weights: number[]
  /** From the narrowest to the widest, for a font with an axis of width; it has no italic. */
  widths?: [number, number]
  size: number
  weight: number
  /** Switched on at first. */
  on: string[]
  features: Feature[]
  samples: Sample[]
  glyphs: GlyphGroup[]
}

const both = (text: string): Words => ({ vi: text, en: text })
const NAME: Words = { vi: 'Tên người', en: 'Names' }
const PARAGRAPH: Words = { vi: 'Đoạn văn', en: 'Paragraph' }

const TONES = ['', '\u0300', '\u0301', '\u0309', '\u0303', '\u0323']
const vowels = (letters: string) => [...letters].flatMap((v) => TONES.map((t) => (v + t).normalize('NFC')))

const VIETNAMESE: GlyphGroup = {
  id: 'vietnamese',
  label: { vi: 'Tiếng Việt', en: 'Vietnamese' },
  chars: [...vowels('aăâeêioôơuưy'), 'đ', ...vowels('AĂÂEÊIOÔƠUƯY'), 'Đ']
}
const NUMBERS: Words = { vi: 'Số và dấu toán', en: 'Numbers and math' }
const MONEY: Words = { vi: 'Tiền tệ', en: 'Currency' }
const ARROWS: Words = { vi: 'Mũi tên, ký hiệu', en: 'Arrows and signs' }
const SHAPES: GlyphGroup = { id: 'shapes', label: { vi: 'Hình, ô đánh dấu', en: 'Shapes and boxes' }, chars: [...'■□▲△▶▷▼▽◀◁◆◇○●★☆☐☑☒✓✕✗'] }
const KEYS: Words = { vi: 'Phím', en: 'Keys' }
const EUROPEAN: GlyphGroup = { id: 'european', label: { vi: 'Châu Âu, pinyin', en: 'European and pinyin' }, chars: [...'äöüßçñåæøœłčďěňřšťůžľĺŕęąćńśźżőűğışșțāēģīķļņūǎǐǒǔǖǘǚǜ'] }

const TABLE = `┌───────────────┬─────────────┐
│ Mặt hàng      │    Tháng 12 │
├───────────────┼─────────────┤
│ Gốm Bát Tràng │ 24.900.000₫ │
│ Lụa Vạn Phúc  │ 30.750.000₫ │
└───────────────┴─────────────┘`

export const FONTS: Record<FontId, FontInfo> = {
  sans: {
    family: 'Vietnam UI Sans',
    fallback: 'sans-serif',
    weights: [100, 200, 300, 400, 500, 600, 700, 800, 900],
    size: 48,
    weight: 600,
    on: ['tnum'],
    features: [
      { id: 'tnum', label: { vi: 'Số thẳng cột', en: 'Digits line up' } },
      { id: 'ss02', label: { vi: 'Dễ phân biệt', en: 'Easy to tell apart' }, show: 'Il069' },
      { id: 'ss01', label: { vi: 'Chữ a hai tầng', en: 'Double-storey a' } },
      { id: 'zero', label: { vi: 'Số 0 có gạch', en: 'Slashed zero' } }
    ],
    samples: [
      { id: 'name', label: NAME, text: both('Nguyễn Thị Ánh Nguyệt') },
      {
        id: 'text',
        label: PARAGRAPH,
        text: {
          vi: 'Những người thợ gốm Bát Tràng vẫn giữ lửa lò suốt bốn mùa, từ Tết đến Trung thu.',
          en: 'The potters of Bát Tràng keep their kilns warm through all four seasons, from Tết to the Mid-Autumn Festival.'
        }
      },
      { id: 'price', label: { vi: 'Giá tiền', en: 'Prices' }, text: both('+11.111.110 ₫\n−28.888.400 ₫\n+1.171.110 ₫'), on: ['tnum'] },
      { id: 'code', label: { vi: 'Mã số', en: 'Codes' }, text: both('VIL-60981-lI0O'), on: ['ss02'] }
    ],
    glyphs: [
      VIETNAMESE,
      { id: 'numbers', label: NUMBERS, chars: [...'0123456789+−×÷=±<>≤≥≠≈%‰∞√∑½¼¾⅛⅜⅝⅞°′″ΩΔμπτφω'] },
      { id: 'money', label: MONEY, chars: [...'₫€$£¥¢₿¤№'] },
      { id: 'arrows', label: ARROWS, chars: [...'←↑→↓↔↕↖↗↘↙✓✕★☆•·…–—“”‘’«»‹›§¶†‡©®™'] },
      { id: 'keys', label: KEYS, chars: [...'⌘⇧⌥⌃⌫↵'] },
      EUROPEAN
    ]
  },
  mono: {
    family: 'Vietnam UI Mono',
    fallback: 'ui-monospace, monospace',
    weights: [100, 200, 300, 400, 500, 600, 700, 800],
    size: 18,
    weight: 400,
    on: ['calt'],
    features: [
      { id: 'calt', label: { vi: 'Ligature', en: 'Ligatures' }, show: '!==' },
      { id: 'ss01', label: { vi: 'Chữ a một tầng', en: 'Single-storey a' } },
      { id: 'ss02', label: { vi: 'Số 0 không gạch', en: 'Zero without a slash' } }
    ],
    samples: [
      {
        id: 'code',
        label: { vi: 'Đoạn code', en: 'Code' },
        text: {
          vi: "// Cẩn thận: 'cấm' khác 'cẩm'\nconst loi = ds.filter((hd) => hd.tien !== 0 && hd.no >= 100_000)\nif (loi.length <= 0) return 'Đã duyệt đủ'",
          en: "// Careful: 'cấm' (to ban) is not 'cẩm' (marble)\nconst due = bills.filter((b) => b.total !== 0 && b.owed >= 100_000)\nif (due.length <= 0) return 'Đã duyệt đủ'"
        }
      },
      { id: 'operators', label: { vi: 'Toán tử', en: 'Operators' }, text: both('=> -> !== === <= >= && || ?? ?. |> :: ++ ... <!-- -->'), on: ['calt'] },
      { id: 'alike', label: { vi: 'Chữ dễ nhầm', en: 'Look-alikes' }, text: both("Il1|! O0oQ 5S 8B 2Z\nẩấẫậ ễếểệ ỡớởợ\n`'\" ,.;: {}[]()"), size: 28 },
      { id: 'table', label: { vi: 'Bảng terminal', en: 'Terminal table' }, text: both(TABLE), size: 18, table: true }
    ],
    glyphs: [
      VIETNAMESE,
      { id: 'code', label: { vi: 'Dấu trong code', en: 'Signs in code' }, chars: [...'{}[]()<>/\\|!?&*#@$%^~`\'"=+-_.,:;'] },
      { id: 'boxes', label: { vi: 'Khung bảng', en: 'Box drawing' }, chars: [...'─│┌┐└┘├┤┬┴┼╭╮╯╰━┃┏┓┗┛┣┫┳┻╋═║╔╗╚╝╠╣╦╩╬█▓▒░▀▄▌▐'] },
      { id: 'numbers', label: NUMBERS, chars: [...'0123456789−×÷±≤≥≠≈≡‰∞√∑∫∂½¼¾⅓⅔⅛⅜⅝⅞°′″ΩΔμπτφω∀∃∈∅∧∨⊂⊃'] },
      { id: 'money', label: MONEY, chars: [...'₫€£¥¢₿₭₮₱₹₽₩¤№'] },
      { id: 'arrows', label: ARROWS, chars: [...'←↑→↓↔↕↖↗↘↙⇐⇒⇔❮❯⚠⚡•·…–—“”‘’«»‹›§¶†‡©®™'] },
      SHAPES,
      { id: 'keys', label: KEYS, chars: [...'⌘⇧⌥⌃⌫↵⏎⏻⌅'] },
      EUROPEAN
    ]
  },
  serif: {
    family: 'Vietnam UI Serif',
    fallback: 'Georgia, serif',
    weights: [200, 300, 400, 500, 600, 700, 800, 900],
    size: 22,
    weight: 400,
    on: [],
    features: [
      { id: 'display', label: { vi: 'Bản tiêu đề', en: 'Display cut' } },
      { id: 'onum', label: { vi: 'Số kiểu cũ', en: 'Old-style figures' }, show: '1945' },
      { id: 'tnum', label: { vi: 'Số thẳng cột', en: 'Digits line up' } },
      { id: 'smcp', label: { vi: 'Chữ hoa nhỏ', en: 'Small capitals' } }
    ],
    samples: [
      {
        id: 'text',
        label: PARAGRAPH,
        text: {
          vi: 'Những người thợ gốm vẫn giữ lửa lò suốt bốn mùa, vì họ biết đất nhớ tay người. Nghề truyền từ đời này sang đời khác, qua lời kể và những buổi tối ngồi xoay bàn.',
          en: 'The potters keep their kilns warm through all four seasons, for they know that clay remembers the hand. The craft passes from one generation to the next, in stories and in evenings at the wheel.'
        },
        size: 22,
        weight: 400,
        off: ['display']
      },
      { id: 'title', label: { vi: 'Tiêu đề', en: 'Title' }, text: both('Người giữ lửa lò gốm Bát Tràng'), size: 52, weight: 600, on: ['display'] },
      { id: 'name', label: NAME, text: both('Nguyễn Thị Ánh Nguyệt'), size: 44 },
      { id: 'dates', label: { vi: 'Ngày tháng', en: 'Dates' }, text: both('Hà Nội, 2.9.1945\nSài Gòn, 30.4.1975'), size: 36, on: ['onum'] }
    ],
    glyphs: [
      VIETNAMESE,
      { id: 'numbers', label: NUMBERS, chars: [...'0123456789+−×÷=±<>≤≥≠≈≡%‰∞√∑∫∂½¼¾⅓⅔⅛⅜⅝⅞°′″'] },
      { id: 'money', label: MONEY, chars: [...'₫€$£¥¢₿₭₮₱₹₽₩¤№'] },
      { id: 'quotes', label: { vi: 'Dấu câu, ký hiệu', en: 'Punctuation and signs' }, chars: [...'“”‘’„«»‹›…–—•·¿¡§¶†‡⁂©®℗™℠'] },
      { id: 'arrows', label: { vi: 'Mũi tên', en: 'Arrows' }, chars: [...'←↑→↓↔↕↖↗↘↙⇐⇒⇔'] },
      SHAPES,
      { id: 'keys', label: KEYS, chars: [...'⌘⇧⌥⌃⌫↵⏎'] },
      EUROPEAN
    ]
  },
  sign: {
    family: 'Vietnam UI Sign',
    fallback: "'Arial Narrow', sans-serif",
    weights: [400],
    widths: [100, 150],
    size: 52,
    weight: 400,
    on: [],
    features: [{ id: 'tnum', label: { vi: 'Số thẳng cột', en: 'Digits line up' } }],
    samples: [
      { id: 'street', label: { vi: 'Tên phố', en: 'Street' }, text: both('Phố Hàng Bạc\nĐường Nguyễn Hữu Huân'), size: 52, width: 100 },
      { id: 'shop', label: { vi: 'Biển hiệu', en: 'Shop sign' }, text: both('Phở bò gia truyền'), size: 72, width: 125 },
      { id: 'menu', label: { vi: 'Bảng giá', en: 'Price list' }, text: both('35.000₫\n111.000₫\n49.500₫'), size: 64, width: 100, on: ['tnum'] },
      { id: 'way', label: { vi: 'Chỉ hướng', en: 'Directions' }, text: { vi: '← Thang máy\n↑ Quầy vé', en: '← Lifts\n↑ Tickets' }, size: 64, width: 150 }
    ],
    glyphs: [
      { ...VIETNAMESE, chars: [...vowels('AĂÂEÊIOÔƠUƯY'), 'Đ'] },
      { id: 'numbers', label: NUMBERS, chars: [...'0123456789+−×÷=±<>%‰¹²³½¼¾°′″'] },
      { id: 'money', label: MONEY, chars: [...'₫€$£¥¢ƒ¤№'] },
      { id: 'arrows', label: ARROWS, chars: [...'←↑→↓·…–—“”‘’«»‹›§¶†‡©®™&@#'] },
      { ...EUROPEAN, chars: [...'ÄËÏÖÜŸÑÇÅÆØŒẞÞČĚŇŘŠŽĔĬŎŬǍǏǑǓİ'] }
    ]
  }
}

interface Choice {
  weight: number
  width?: number
  italic: boolean
  features: readonly string[]
}

/** The family that holds a choice: small capitals are only in the full file of the serif. */
export function familyOf(font: FontId, features: readonly string[]): string {
  if (features.includes('smcp')) return 'Vietnam UI Serif Full'
  return features.includes('display') ? 'Vietnam UI Serif Display' : FONTS[font].family
}

/** The features set through font-feature-settings: the rest have a CSS property or a file of their own. */
const raw = (features: readonly string[], known: Feature[]) => known.map((f) => f.id).filter((id) => /^(ss\d\d|zero)$/.test(id) && features.includes(id))

/** The CSS for a choice; a value left at its default is not written. */
export function fontCss(font: FontId, { weight, width = 100, italic, features }: Choice): string {
  const info = FONTS[font]
  const small = features.includes('smcp')
  const display = features.includes('display') && !small
  const lines: string[] = []
  // The files the package's main one leaves out
  if (small) lines.push("@import '@homielab/vietnam-ui-serif/full.css';", '')
  if (display) lines.push("@import '@homielab/vietnam-ui-serif/display.css';", '')
  lines.push(`font-family: '${display ? familyOf(font, features) : info.family}', ${info.fallback};`)
  if (weight !== 400) lines.push(`font-weight: ${weight};`)
  if (width !== 100) lines.push(`font-stretch: ${width}%;`)
  if (italic) lines.push('font-style: italic;')
  const numeric = [features.includes('onum') && 'oldstyle-nums', features.includes('tnum') && 'tabular-nums'].filter(Boolean)
  if (numeric.length) lines.push(`font-variant-numeric: ${numeric.join(' ')};`)
  if (small) lines.push('font-variant-caps: small-caps;')
  if (info.on.includes('calt') && !features.includes('calt')) lines.push('font-variant-ligatures: none;')
  const rest = raw(features, info.features)
  if (rest.length) lines.push(`font-feature-settings: ${rest.map((f) => `'${f}'`).join(', ')};`)
  return lines.join('\n')
}

/** The same choice as inline style, for the box people type in. */
export function fontStyle(font: FontId, { weight, width = 100, italic, features }: Choice) {
  const tags = features.filter((f) => f !== 'calt' && f !== 'display')
  return {
    fontFamily: `'${familyOf(font, features)}', ${FONTS[font].fallback}`,
    fontWeight: weight,
    fontStretch: `${width}%`,
    fontStyle: italic ? 'italic' : 'normal',
    fontVariantLigatures: font === 'mono' && !features.includes('calt') ? 'none' : 'normal',
    fontFeatureSettings: tags.length ? tags.map((f) => `'${f}'`).join(', ') : 'normal'
  }
}
