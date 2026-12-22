// The Tết set: the red envelope, the parallel lines, and the card maker of the docs site.
import { afterEach, expect, setSystemTime, test } from 'bun:test'

import tokens from '../../dist/tokens.json'
import { lunarYearName } from '../../registry/vui/lib/lunar'
import { tien } from '../../registry/vui/lib/vi'
import { CauDoi } from '../../registry/vui/ui/cau-doi'
import { LiXi } from '../../registry/vui/ui/li-xi'
import { lunarYearFacts, vietnamMidnight } from '../../site/src/tools/lunar-year'
import { CARD_HEIGHT, CARD_WIDTH, cardPalette, cardYear, roughMeasure, tetCard, type CardInput } from '../../site/src/tools/tet-card'
import TetCardTool from '../../site/src/tools/tet-card-tool'
import { cleanup, click, mount, type } from './dom'

const palette = cardPalette(tokens.themes)
const DAY = 86_400_000
const LINES: [string, string] = ['Thịt mỡ, dưa hành, câu đối đỏ', 'Cây nêu, tràng pháo, bánh chưng xanh']

afterEach(async () => {
  await cleanup()
  setSystemTime()
})

test('LiXi is named by its wish; the amount is written in đồng, and only when given', async () => {
  const host = await mount(
    <>
      <LiXi greeting='Hay ăn chóng lớn' />
      <LiXi greeting='An khang' amount={0} from='Bà ngoại' mark='seal' />
    </>
  )
  const [plain, full] = [...host.querySelectorAll('article')]
  expect(plain.getAttribute('aria-label')).toContain('Hay ăn chóng lớn')
  expect(plain.querySelectorAll('p')).toHaveLength(1)
  expect([...full.querySelectorAll('p')].map((p) => p.textContent)).toEqual(['An khang', tien(0), 'Bà ngoại'])
  // Decoration stays out of the reading
  expect(plain.querySelector('svg')!.getAttribute('aria-hidden')).toBe('true')
  expect(full.querySelector('.vui-seal')!.getAttribute('aria-hidden')).toBe('true')
})

test('CauDoi is a named group of two whole sentences, the opening one first', async () => {
  const host = await mount(<CauDoi lines={LINES} label='Câu đối Tết' rightFirst />)
  const group = host.querySelector('[role=group]')!
  expect(group.getAttribute('aria-label')).toBe('Câu đối Tết')
  const lines = [...group.querySelectorAll('p')]
  expect(lines.map((p) => p.textContent)).toEqual(LINES)
  for (const p of lines) expect(p.childElementCount).toBe(0)
})

const input = (over: Partial<CardInput>): CardInput => ({ template: 'li-xi', theme: 'light', greeting: '', from: '', lines: LINES, year: 2027, ...over })
const joined = (card: ReturnType<typeof tetCard>) => card.texts.map(({ text }) => text).join(' ')

test('the card holds exactly what was typed, inside its edges, on both cards and both themes', () => {
  const greeting = 'Chúc ông bà sống lâu trăm tuổi, vui vầy bên con cháu, năm mới thêm nhiều niềm vui và những bữa cơm đông đủ cả nhà'
  for (const template of ['li-xi', 'cau-doi'] as const) {
    for (const theme of ['light', 'dark'] as const) {
      const card = tetCard(input({ template, theme, greeting: greeting.normalize('NFD'), from: 'Nguyễn Thị Ngọc Huyền' }), palette)
      expect(joined(card)).toContain(greeting)
      expect(joined(card)).toContain('Nguyễn Thị Ngọc Huyền')
      expect(joined(card)).toContain(lunarYearName(2027))
      if (template === 'cau-doi') for (const line of LINES) expect(joined(card)).toContain(line)
      expect(card.shapes).toContain(palette[theme].canvas)
      for (const { text, x, y, size, font } of card.texts) {
        const half = roughMeasure(text, size, font) / 2
        expect(x - half).toBeGreaterThan(0)
        expect(x + half).toBeLessThan(CARD_WIDTH)
        expect(y - size).toBeGreaterThan(0)
        expect(y + size * 0.3).toBeLessThan(CARD_HEIGHT)
      }
    }
  }
})

test('line breaks are kept, a word too long is cut into lines without losing a letter', () => {
  const lines = tetCard(input({ greeting: 'An\nkhang thịnh vượng' }), palette).texts.map(({ text }) => text)
  expect(lines).toContain('An')
  const long = 'ế'.repeat(140)
  const parts = tetCard(input({ greeting: long }), palette).texts.map(({ text }) => text).filter((text) => text.startsWith('ế'))
  expect(parts.join('')).toBe(long)
})

test('a greeting with too many line breaks is set as running text, no taller than one that fits', () => {
  const words = Array.from({ length: 70 }, (_, i) => [...'aăâeêioôơuưy'][i % 12])
  for (const template of ['li-xi', 'cau-doi'] as const) {
    const card = (greeting: string) => tetCard(input({ template, greeting }), palette).texts
    const others = new Set(card('').map((line) => JSON.stringify(line)))
    const linesOf = (greeting: string) => card(greeting).filter((line) => !others.has(JSON.stringify(line)))
    const top = (lines: ReturnType<typeof linesOf>) => Math.min(...lines.map(({ y, size }) => y - size * 0.7))
    const bottom = (lines: ReturnType<typeof linesOf>) => Math.max(...lines.map(({ y }) => y))

    // One word a line: the breaks stay for as long as the lines fit
    let most = 1
    while (most < words.length && linesOf(words.slice(0, most + 1).join('\n')).length === most + 1) most++
    const full = linesOf(words.slice(0, most).join('\n'))
    expect(most).toBeGreaterThan(5)
    expect(most).toBeLessThan(words.length)
    expect(full.map(({ text }) => text)).toEqual(words.slice(0, most))

    for (const greeting of [
      words.slice(0, most + 1).join('\n'),
      words.join('\n'),
      `An${'\n'.repeat(130)}khang`,
      `${'ế'.repeat(70)}${'\nơ'.repeat(35)}`
    ]) {
      const lines = linesOf(greeting)
      expect(lines).toEqual(linesOf(greeting.replace(/\s+/g, ' ')))
      expect(lines.map(({ text }) => text).join('').replace(/\s/g, '')).toBe(greeting.replace(/\s/g, ''))
      expect(top(lines)).toBeGreaterThanOrEqual(top(full))
      expect(bottom(lines)).toBeLessThanOrEqual(bottom(full))
    }
  }
})

test("the card's year is the coming one before Tết and the new one through the first month", () => {
  const { tet } = lunarYearFacts(2027)
  const midnight = vietnamMidnight(tet)
  expect(cardYear(midnight - 60 * DAY)).toBe(2027)
  expect(cardYear(midnight - 1)).toBe(2027)
  expect(cardYear(midnight)).toBe(2027)
  expect(cardYear(midnight + 20 * DAY)).toBe(2027)
  expect(cardYear(midnight + 40 * DAY)).toBe(2028)
})

test('the tool draws the card from what is typed', async () => {
  setSystemTime(new Date(vietnamMidnight(lunarYearFacts(2027).tet) - 30 * DAY))
  const host = await mount(<TetCardTool palette={palette} builtAt={Date.now()} />)
  const card = () => host.querySelector('svg[role=img]')!
  const printed = () => [...card().querySelectorAll('text')].map((el) => el.textContent).join(' ')
  await type(host.querySelector<HTMLInputElement>('input[name=from]')!, 'Bà <ngoại> & Tí')
  expect(printed()).toContain('Bà <ngoại> & Tí')
  expect(card().getAttribute('aria-label')).toContain('Bà <ngoại> & Tí')
  expect(printed()).toContain(lunarYearName(2027))

  const before = card().innerHTML
  await click(host.querySelector('input[name=card-theme][value=dark]')!)
  expect(card().innerHTML).not.toBe(before)

  expect(host.querySelector('select[name=couplet]')).toBeNull()
  await click(host.querySelector('input[name=template][value=cau-doi]')!)
  const couplet = host.querySelector<HTMLSelectElement>('select[name=couplet]')!
  const [first, second] = couplet.selectedOptions[0].textContent!.split(' / ')
  expect(printed()).toContain(first)
  expect(printed()).toContain(second)
})
