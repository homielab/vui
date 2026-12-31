// The Tết greeting card, worked out as shapes (SVG) and lines of text with their place and size.
// The page shows both as one SVG; the PNG draws the shapes from the SVG and the text on the canvas
// with the page's fonts, because an SVG loaded as an image cannot use them.
import { fromLunar, lunarYearName, toLunar } from '../../../registry/vui/lib/lunar'
import { LOTUS_PATHS } from '../../../registry/vui/ui/lotus-paths'
import { nextTet } from './lunar-year'

export type CardTemplate = 'li-xi' | 'cau-doi'
export type CardTheme = 'light' | 'dark'

export interface CardColors {
  canvas: string
  text: string
  muted: string
  gold: string
}
export interface CardPalette {
  light: CardColors
  dark: CardColors
  /** Red paper and what is printed on it, the same in both themes. */
  paper: { front: string; flap: string; ink: string; gold: string; line: string }
}

export interface CardInput {
  template: CardTemplate
  theme: CardTheme
  greeting: string
  from: string
  /** The two parallel lines of the câu đối template. */
  lines: [string, string]
  /** Lunar year of the card. */
  year: number
}

export type CardFont = 'display' | 'body'
export interface CardText {
  text: string
  /** Middle of the line. */
  x: number
  /** Baseline. */
  y: number
  size: number
  font: CardFont
  fill: string
}
export interface Card {
  shapes: string
  texts: CardText[]
}

export const CARD_WIDTH = 1080
export const CARD_HEIGHT = 1350
export const CARD_FONTS: Record<CardFont, { weight: number; family: string }> = {
  display: { weight: 700, family: "'Vietnam UI Serif Display', 'Vietnam UI Serif Fallback', Georgia, serif" },
  body: { weight: 600, family: "'Vietnam UI Sans', 'Be Vietnam Pro', system-ui, sans-serif" }
}

/** Width of a text at a size, in card units. */
export type Measure = (text: string, size: number, font: CardFont) => number
/** Used until the page's fonts are ready; a little wide, so nothing overflows. */
export const roughMeasure: Measure = (text, size) => [...text].length * size * 0.56

type Tokens = Record<string, string>
/** The card's colours out of tokens.json's `themes`. */
export function cardPalette(themes: { light: Tokens; dark: Tokens }): CardPalette {
  const of = (theme: Tokens): CardColors => ({
    canvas: theme['vui-color-bg-canvas'],
    text: theme['vui-color-text-default'],
    muted: theme['vui-color-text-muted'],
    gold: theme['vui-color-gold']
  })
  const c = (name: string) => themes.light[`vui-color-${name}`]
  return {
    light: of(themes.light),
    dark: of(themes.dark),
    paper: { front: c('son-600'), flap: c('son-700'), ink: c('son-50'), gold: c('vang-200'), line: c('vang-300') }
  }
}

/** The lunar year a card made at `now` is for: this one during its first month, else the coming one. */
export function cardYear(now: number): number {
  const vietnam = new Date(now + 7 * 3600 * 1000)
  const lunar = toLunar({ year: vietnam.getUTCFullYear(), month: vietnam.getUTCMonth() + 1, day: vietnam.getUTCDate() })
  return lunar.month === 1 && fromLunar({ year: lunar.year, month: 1, day: 1, leap: false }) ? lunar.year : nextTet(now).year
}

const clean = (text: string) => text.normalize('NFC').replace(/[^\S\n]+/g, ' ').trim()
export const wordsOf = (text: string) => clean(text).split(/\s+/).filter(Boolean)

/** Breaks text into lines no wider than `width`; line breaks typed in are kept, a word too long is cut. */
function wrap(text: string, width: number, wide: (text: string) => number): string[] {
  const lines: string[] = []
  for (const paragraph of text.split('\n')) {
    let line = ''
    for (let word of paragraph.split(' ')) {
      if (line && wide(`${line} ${word}`) <= width) {
        line += ` ${word}`
        continue
      }
      if (line) lines.push(line)
      while (wide(word) > width && [...word].length > 1) {
        const chars = [...word]
        let n = chars.length - 1
        while (n > 1 && wide(chars.slice(0, n).join('')) > width) n--
        lines.push(chars.slice(0, n).join(''))
        word = chars.slice(n).join('')
      }
      line = word
    }
    lines.push(line)
  }
  return lines
}

interface Box {
  x: number
  top: number
  width: number
  height: number
  max: number
  min?: number
  font: CardFont
  fill: string
}

// Room for a hook over a circumflex above the line and a dot below it
const LEADING = 1.36

/** Text centred in a box, at the largest size that fits it. With more lines than fit at the smallest size, line breaks become spaces. */
function fit(text: string, box: Box, measure: Measure): CardText[] {
  const value = clean(text)
  if (!value) return []
  let size = box.max
  let lines: string[]
  for (;;) {
    const wide = (part: string) => measure(part, size, box.font)
    lines = wrap(value, box.width, wide)
    const uncut = value.split(/\s+/).every((word) => wide(word) <= box.width)
    if ((uncut && lines.length * size * LEADING <= box.height) || size <= (box.min ?? 20)) break
    size -= 2
  }
  const step = size * LEADING
  // From the top of the first line's capitals to the last baseline: the space around them may stick out
  if (value.includes('\n') && (lines.length - 1) * step + size * 0.7 > box.height) return fit(value.replace(/\s+/g, ' '), box, measure)
  const first = box.top + (box.height - lines.length * step) / 2 + step * 0.5 + size * 0.32
  return lines.map((line, i) => ({ text: line, x: box.x, y: Math.round(first + i * step), size, font: box.font, fill: box.fill }))
}

/** One word under another in a strip, all at one size. */
function column(text: string, box: Box, measure: Measure): CardText[] {
  const words = wordsOf(text)
  if (!words.length) return []
  const step = Math.min(box.height / words.length, box.max * 1.6)
  const widest = Math.max(...words.map((word) => measure(word, 100, box.font)))
  const size = Math.floor(Math.min(box.max, step / LEADING, (box.width * 100) / widest))
  const first = box.top + (box.height - words.length * step) / 2 + step / 2 + size * 0.32
  return words.map((word, i) => ({ text: word, x: box.x, y: Math.round(first + i * step), size, font: box.font, fill: box.fill }))
}

/** The simple lotus of the Lotus component. */
function lotus(x: number, y: number, size: number, ink: string, ground: string) {
  const P = LOTUS_PATHS
  const petals = P.rings.map(
    (ring) =>
      `<path d="${ring.petals}" fill="${ground}"/><path d="${ring.petals}" fill="${ink}" fill-opacity="0.1" stroke="${ink}" stroke-width="14" stroke-linejoin="round"/>`
  )
  return `<g transform="translate(${x} ${y}) scale(${size / 840})">${petals.join('')}<path d="${P.pod}" fill="${ground}"/><path d="${P.pod}" fill="${ink}" fill-opacity="0.16" stroke="${ink}" stroke-width="14"/><path d="${P.iconSeeds}" fill="${ink}"/></g>`
}

/** A rectangle with the corners of the design system: wide at top left and bottom right, tight at the others. */
function eaves(x: number, y: number, w: number, h: number, wide: number, tight: number) {
  return `M${x + wide} ${y}H${x + w - tight}Q${x + w} ${y} ${x + w} ${y + tight}V${y + h - wide}Q${x + w} ${y + h} ${x + w - wide} ${y + h}H${x + tight}Q${x} ${y + h} ${x} ${y + h - tight}V${y + wide}Q${x} ${y} ${x + wide} ${y}Z`
}

export function tetCard(input: CardInput, palette: CardPalette, measure: Measure = roughMeasure): Card {
  const { canvas, text, muted, gold } = palette[input.theme]
  const { paper } = palette
  const name = `Tết ${lunarYearName(input.year)}`
  const shapes = [
    `<rect width="${CARD_WIDTH}" height="${CARD_HEIGHT}" fill="${canvas}"/>`,
    `<path d="${eaves(36, 36, CARD_WIDTH - 72, CARD_HEIGHT - 72, 72, 12)}" fill="none" stroke="${gold}" stroke-width="3"/>`
  ]
  const at = CARD_WIDTH / 2

  if (input.template === 'li-xi') {
    const [x, y, w, h] = [210, 96, 660, 1000]
    const front = eaves(x, y, w, h, 64, 12)
    shapes.push(
      `<clipPath id="tet-card-front"><path d="${front}"/></clipPath>`,
      `<path d="${front}" fill="${paper.front}"/>`,
      `<ellipse cx="${at}" cy="${y}" rx="${w / 2 + 50}" ry="350" fill="${paper.flap}" stroke="${paper.line}" stroke-width="6" clip-path="url(#tet-card-front)"/>`,
      `<path d="${eaves(x + 26, y + 26, w - 52, h - 52, 46, 8)}" fill="none" stroke="${paper.line}" stroke-width="3"/>`,
      lotus(at, y + 350, 290, paper.line, paper.flap)
    )
    return {
      shapes: shapes.join(''),
      texts: [
        ...fit(name, { x: at, top: y + 60, width: 500, height: 90, max: 64, font: 'display', fill: paper.gold }, measure),
        ...fit(String(input.year), { x: at, top: y + 142, width: 300, height: 56, max: 36, font: 'body', fill: paper.gold }, measure),
        ...fit(input.greeting, { x: at, top: y + 520, width: 540, height: 420, max: 88, font: 'display', fill: paper.ink }, measure),
        ...fit(input.from, { x: at, top: 1130, width: 820, height: 140, max: 60, font: 'display', fill: text }, measure)
      ]
    }
  }

  const strips = [96, CARD_WIDTH - 96 - 200]
  for (const x of strips) {
    shapes.push(
      `<path d="${eaves(x, 96, 200, 1158, 48, 10)}" fill="${paper.flap}"/>`,
      `<path d="${eaves(x + 14, 110, 172, 1130, 36, 6)}" fill="none" stroke="${paper.line}" stroke-width="3"/>`
    )
  }
  shapes.push(
    `<path d="${eaves(336, 96, 408, 132, 40, 10)}" fill="${paper.flap}"/>`,
    `<path d="${eaves(348, 108, 384, 108, 30, 6)}" fill="none" stroke="${paper.line}" stroke-width="3"/>`,
    lotus(at, 440, 330, input.theme === 'light' ? paper.front : gold, canvas)
  )
  const strip = { top: 150, width: 148, height: 1050, max: 92, font: 'display', fill: paper.gold } as const
  return {
    shapes: shapes.join(''),
    texts: [
      ...fit(name, { x: at, top: 108, width: 350, height: 108, max: 60, font: 'display', fill: paper.gold }, measure),
      ...column(input.lines[0], { ...strip, x: strips[0] + 100 }, measure),
      ...column(input.lines[1], { ...strip, x: strips[1] + 100 }, measure),
      ...fit(input.greeting, { x: at, top: 640, width: 408, height: 400, max: 76, font: 'display', fill: text }, measure),
      ...fit(input.from, { x: at, top: 1056, width: 408, height: 120, max: 46, font: 'body', fill: muted }, measure),
      ...fit(String(input.year), { x: at, top: 1190, width: 300, height: 56, max: 34, font: 'body', fill: muted }, measure)
    ]
  }
}

/** The shapes alone, as an SVG file. */
export const shapesSvg = (card: Card) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${CARD_WIDTH} ${CARD_HEIGHT}" width="${CARD_WIDTH}" height="${CARD_HEIGHT}">${card.shapes}</svg>`

/** A CSS font shorthand, for the canvas and document.fonts. */
export const fontOf = (font: CardFont, size: number) => `${CARD_FONTS[font].weight} ${size}px ${CARD_FONTS[font].family}`
