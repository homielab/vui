// Draws the flowers of the merit card (Phiếu bé ngoan) and writes
// registry/vui/ui/merit-flowers.ts. Run: node scripts/tools/merit-flowers.mjs
// Bright sticker colours on purpose: the paper cards children took home were
// printed in full colour, unlike the muted palette of the rest of vui.
import { writeFileSync } from 'node:fs'

const f = (n) => +n.toFixed(1)
// Rotations are worked into the coordinates: Chrome drops an SVG transform
// attribute when it prints to PDF, which piled every petal on one spot.
const turn = (d, a, x, y) => {
  if (!a) return d
  const r = (a * Math.PI) / 180, cos = Math.cos(r), sin = Math.sin(r)
  return d.replace(/(-?[\d.]+) (-?[\d.]+)/g, (_, px, py) => {
    const dx = px - x, dy = py - y
    return `${f(x + dx * cos - dy * sin)} ${f(y + dx * sin + dy * cos)}`
  })
}
const path = (d, fill, { stroke, w = 1, a = 0, x = 0, y = 0, extra = '' } = {}) =>
  `<path d="${turn(d, a, x, y)}" fill="${fill}"${stroke ? ` stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"` : ''}${extra}/>`
const line = (d, stroke, w) => path(d, 'none', { stroke, w })
const circle = (x, y, r, fill, stroke, w = 1) =>
  `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${fill}"${stroke ? ` stroke="${stroke}" stroke-width="${w}"` : ''}/>`
// A petal from (x, y) pointing up, length l, half-width w; rotate with a
const petal = (x, y, l, w, pointed = 0.5) =>
  `M${f(x)} ${f(y)}C${f(x - w)} ${f(y - l * 0.3)} ${f(x - w)} ${f(y - l * (1 - pointed * 0.3))} ${f(x)} ${f(y - l)}C${f(x + w)} ${f(y - l * (1 - pointed * 0.3))} ${f(x + w)} ${f(y - l * 0.3)} ${f(x)} ${f(y)}Z`
const leaf = (x, y, l, w, a, fill, vein) =>
  path(petal(x, y, l, w, 0.9), fill, { a, x, y }) + path(`M${f(x)} ${f(y)}L${f(x)} ${f(y - l * 0.85)}`, 'none', { stroke: vein, w: 0.8, a, x, y })

const C = {
  green: '#4fb848', greenDark: '#2e8b3a', greenLight: '#8fd36b',
  yellow: '#ffd23f', yellowDeep: '#f5a623', pink: '#f06292', pinkDeep: '#d81b60', pinkLight: '#f8bbd0',
  blue: '#42a5f5', magenta: '#e040a0', red: '#ef5350', white: '#ffffff', cream: '#fff8e1',
  grey: '#d7dadf', greyDeep: '#a9aeb5', brown: '#6d3b1f', brownDark: '#3e2210', ink: '#3b2a20'
}
const out = {}

// Bông hoa bé ngoan: rainbow petals round a smiling face, the flower of every merit card
{
  const cx = 50, cy = 40
  let s = line('M50 55C48 70 52 86 50 106', C.greenDark, 4.5)
  s += leaf(50, 82, 26, 8, -58, C.green, C.greenDark) + leaf(50, 92, 24, 7.5, 60, C.green, C.greenDark)
  const colours = [C.pink, C.yellow, C.blue, C.green, C.magenta, C.yellowDeep, C.blue, C.greenLight]
  colours.forEach((c, i) => {
    s += path(petal(cx, cy, 31, 11.5, 0.2), c, { stroke: C.ink, w: 1.1, a: i * 45, x: cx, y: cy })
  })
  s += circle(cx, cy, 15, C.cream, C.ink, 1.3)
  s += line('M42.5 38.5Q45 35.5 47.5 38.5M52.5 38.5Q55 35.5 57.5 38.5', C.ink, 1.4)
  s += circle(41.5, 43.5, 2.6, C.pinkLight) + circle(58.5, 43.5, 2.6, C.pinkLight)
  s += path('M44.5 44.5Q50 50.5 55.5 44.5Q50 47.5 44.5 44.5Z', C.red, { stroke: C.red, w: 1.2 })
  out['be-ngoan'] = s
}

// Hoa cúc: white petals in two rings round a gold heart
{
  const cx = 50, cy = 36
  let s = line('M50 46C47 66 52 84 50 106', C.greenDark, 3.5)
  s += leaf(49, 78, 24, 7, -62, C.green, C.greenDark) + leaf(50.5, 90, 22, 6.5, 58, C.green, C.greenDark)
  for (let i = 0; i < 18; i++) s += path(petal(cx, cy, 27, 4.4, 0.3), C.grey, { stroke: C.greyDeep, w: 0.6, a: i * 20 + 10, x: cx, y: cy })
  for (let i = 0; i < 18; i++) s += path(petal(cx, cy, 29, 4.2, 0.3), C.white, { stroke: C.greyDeep, w: 0.6, a: i * 20, x: cx, y: cy })
  s += circle(cx, cy, 9.5, C.yellowDeep) + circle(cx - 1.2, cy - 1.2, 7, C.yellow)
  for (let i = 0; i < 12; i++) {
    const a = (i * 30 * Math.PI) / 180
    s += circle(cx + Math.cos(a) * 6.5, cy + Math.sin(a) * 6.5, 0.8, C.yellowDeep)
  }
  out.cuc = s
}

// Hướng dương: a bunch of three, tied with a red ribbon
{
  const head = (cx, cy, r) => {
    let s = ''
    for (let i = 0; i < 16; i++) s += path(petal(cx, cy, r * 2, r * 0.36, 0.6), C.yellowDeep, { a: i * 22.5 + 11.25, x: cx, y: cy })
    for (let i = 0; i < 16; i++) s += path(petal(cx, cy, r * 1.85, r * 0.32, 0.6), C.yellow, { stroke: C.yellowDeep, w: 0.5, a: i * 22.5, x: cx, y: cy })
    s += circle(cx, cy, r * 0.95, C.brownDark) + circle(cx, cy, r * 0.7, C.brown)
    for (let i = 0; i < 10; i++) {
      const a = (i * 36 * Math.PI) / 180
      s += circle(cx + Math.cos(a) * r * 0.45, cy + Math.sin(a) * r * 0.45, r * 0.07, C.brownDark)
    }
    return s
  }
  let s = line('M30 34L48 86L46 106M70 30L52 86L54 106M50 50L50 106', C.greenDark, 3)
  s += leaf(40, 72, 20, 6, -50, C.green, C.greenDark) + leaf(60, 70, 20, 6, 50, C.green, C.greenDark)
  s += head(30, 32, 11) + head(70, 28, 11) + head(50, 50, 13)
  s += path('M50 88C42 82 36 84 38 90C40 95 46 92 50 88ZM50 88C58 82 64 84 62 90C60 95 54 92 50 88Z', C.red, { stroke: '#c62828', w: 0.8 })
  s += path('M50 88L44 104M50 88L56 103', 'none', { stroke: C.red, w: 2.5 }) + circle(50, 88, 3, '#c62828')
  out['huong-duong'] = s
}

// Hoa sen: pink petals opening on a stem, a bud and a round leaf
{
  let s = line('M50 72L50 104M50 104Q36 88 28 66', C.greenDark, 3)
  s += path('M50 104C52 94 64 88 78 89C90 90 97 95 95 101C83 106 62 106 50 104Z', C.green, { stroke: C.greenDark, w: 0.8 })
  s += line('M58 98L72 92M62 101L82 96M66 103L88 100', C.greenDark, 0.6)
  const tip = (d, fill) => path(d, fill, { stroke: C.pinkDeep, w: 0.8 })
  s += tip('M50 66C38 54 40 28 50 14C60 28 62 54 50 66Z', C.pink)
  s += tip('M50 69C33 66 19 49 21 25C36 33 47 47 50 69Z', C.pinkLight)
  s += tip('M50 69C67 66 81 49 79 25C64 33 53 47 50 69Z', C.pinkLight)
  s += tip('M50 72C35 73 17 65 11 51C27 51 42 58 50 72Z', C.pink)
  s += tip('M50 72C65 73 83 65 89 51C73 51 58 58 50 72Z', C.pink)
  s += tip('M50 72C40 62 41 39 50 26C59 39 60 62 50 72Z', '#fce4ec')
  s += line('M50 68L50 34M46 64Q44 50 47 38M54 64Q56 50 53 38', C.pink, 0.7)
  s += tip('M28 68C21 61 22 50 28 41C34 50 35 61 28 68Z', C.pink)
  s += path('M28 68C25 64 24 59 25 55L28 60L31 55C32 59 31 64 28 68Z', C.green)
  out.sen = s
}

const names = Object.keys(out)
const ts = `// Generated by scripts/tools/merit-flowers.mjs. Do not edit.
// The flowers of the merit card, as SVG markup for a 0 0 100 110 view box.

export const MERIT_FLOWERS = {
${names.map((n) => `  '${n}': '${out[n]}'`).join(',\n')}
} as const

export type MeritFlower = keyof typeof MERIT_FLOWERS
`
writeFileSync(new URL('../../registry/vui/ui/merit-flowers.ts', import.meta.url), ts)
console.log(names.join(' '), ts.length)
