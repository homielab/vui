// Wallpapers: four materials of Vietnam UI drawn as SVG, each in Men Ngọc and
// Sơn Mài, for a phone and a desktop. scripts/wallpapers.mjs turns them into
// PNG before dev and build; nothing here reads files, so the docs page can
// import the lists.
//
// One accent per picture (đỏ son on celadon, gold leaf on lacquer); the rest
// is the ground and a faint pattern, so icons and text stay readable on top.
// A phone keeps its top third clear for the lock-screen clock and a strip at
// the bottom for the navigation bar; a desktop keeps the top edge for the menu
// bar and the bottom for the dock, with the accent right of centre.
import { lotusSvg } from '../../src/lotus/lotus.mjs'

export const THEMES = { light: 'men-ngoc', dark: 'son-mai' }

/** Pixel sizes. Phone and desktop are composed apart; 5K is the desktop drawing, larger. */
export const SIZES = {
  phone: { width: 1440, height: 3200, layout: 'phone' },
  desktop: { width: 3840, height: 2160, layout: 'desktop' },
  'desktop-5k': { width: 5120, height: 2880, layout: 'desktop' }
}
const BOX = { phone: [1440, 3200], desktop: [3840, 2160] }

export const DESIGNS = ['mai-ngoi', 'song-nuoc', 'hoa-sen', 'trong-dong']

export const fileName = (design, theme, size) => `vui-${design}-${THEMES[theme]}-${size}.png`
/** Small WebP copy for the docs page: phone or desktop. */
export const thumbName = (design, theme, layout) => `thumbs/vui-${design}-${THEMES[theme]}-${layout}.webp`

/** The download links of one design as a Markdown list, for /llms-full.txt. */
export function wallpaperLinks(design, site) {
  const names = { light: 'Men Ngọc', dark: 'Sơn Mài' }
  return Object.keys(THEMES)
    .flatMap((theme) =>
      Object.entries(SIZES).map(([size, { width, height }]) => {
        const path = `/wallpapers/${fileName(design, theme, size)}`
        return `- [${names[theme]}, ${size}, ${width} × ${height}](${site ? new URL(path, site).href : path})`
      })
    )
    .join('\n')
}

const f = (n) => +n.toFixed(1)

/** Fish-scale tiles: rows of half circles, each row half a tile off the one above, fading upwards. */
function roof({ ink, accent, ground }, layout) {
  const [w] = BOX[layout]
  const { r, top, rows, at } = layout === 'phone' ? { r: 60, top: 1560, rows: 24, at: [15, 8] } : { r: 80, top: 1000, rows: 13, at: [7, 17] }
  const inner = (r * 7) / 12
  let out = ''
  for (let i = 0; i < rows; i++) {
    const y = top + i * r
    let tiles = ''
    let lips = ''
    for (let x = i % 2 ? -r : 0; x < w; x += 2 * r) {
      tiles += `M${x} ${y}A${r} ${r} 0 0 0 ${x + 2 * r} ${y}`
      lips += `M${f(x + r - inner)} ${y}A${f(inner)} ${f(inner)} 0 0 0 ${f(x + r + inner)} ${y}`
    }
    const o = 0.04 + (0.13 * i) / (rows - 1)
    out +=
      `<path d="${tiles}" fill="none" stroke="${ink}" stroke-width="${r * 0.06}" stroke-opacity="${o.toFixed(3)}"/>` +
      `<path d="${lips}" fill="none" stroke="${ink}" stroke-width="${r * 0.04}" stroke-opacity="${(o * 0.55).toFixed(3)}"/>`
  }
  // The accent: one glazed tile
  const [row, col] = at
  const x = (row % 2 ? -r : 0) + col * 2 * r
  const y = top + row * r
  return (
    out +
    `<path d="M${x} ${y}A${r} ${r} 0 0 0 ${x + 2 * r} ${y}Z" fill="${accent}"/>` +
    `<path d="M${f(x + r - inner)} ${y}A${f(inner)} ${f(inner)} 0 0 0 ${f(x + r + inner)} ${y}" fill="none" stroke="${ground}" stroke-width="${r * 0.05}" stroke-opacity=".5"/>`
  )
}

/** Water: two long swells and a ripple between them, repeated down the picture, fading upwards. */
function water({ ink, accent }, layout) {
  const [w] = BOX[layout]
  const { u, top, groups, at } = layout === 'phone' ? { u: 5, top: 1520, groups: 12, at: [6, 5] } : { u: 6, top: 940, groups: 7, at: [3, 19] }
  const half = 20 * u
  const lift = 7 * u
  const wave = (x0, x1, y) => {
    let d = `M${x0} ${y}Q${x0 + half / 2} ${y - lift} ${x0 + half} ${y}`
    for (let x = x0 + 2 * half; x <= x1; x += half) d += `T${x} ${y}`
    return d
  }
  let out = ''
  for (let g = 0; g < groups; g++) {
    const y = top + g * 24 * u
    const x0 = g % 2 ? -half : -2 * half
    const o = 0.04 + (0.13 * g) / (groups - 1)
    out +=
      `<path d="${wave(x0, w + 2 * half, y + 6 * u)}${wave(x0, w + 2 * half, y + 14 * u)}" fill="none" stroke="${ink}" stroke-width="${u * 0.8}" stroke-linecap="round" stroke-opacity="${o.toFixed(3)}"/>` +
      `<path d="${wave(x0, w + 2 * half, y + 22 * u)}" fill="none" stroke="${ink}" stroke-width="${u * 0.5}" stroke-opacity="${(o * 0.55).toFixed(3)}"/>`
  }
  // The accent: one swell, three crests long, on a line of its group
  const [g, k] = at
  const x = (g % 2 ? -half : -2 * half) + k * half
  const y = top + g * 24 * u + 14 * u
  return out + `<path d="${wave(x, x + 6 * half, y)}" fill="none" stroke="${accent}" stroke-width="${u * 1.8}" stroke-linecap="round"/>`
}

/** One lotus seen from above, off centre and cut by the right edge on a phone. */
function lotus({ accent, ground }, layout) {
  const [cx, cy, r] = layout === 'phone' ? [950, 2016, 860] : [2765, 1123, 864]
  return lotusSvg({ ink: accent, ground, attrs: ` x="${cx - r}" y="${cy - r}" width="${2 * r}" height="${2 * r}"` }).trim()
}

/** The face of a Đông Sơn drum: the fourteen-ray sun of the Ngọc Lũ drum, then plain bands. */
function drum({ ink, accent }, layout) {
  const [cx, cy, R] = layout === 'phone' ? [890, 2048, 940] : [2765, 1145, 880]
  const P = (r, deg) => {
    const t = (deg * Math.PI) / 180
    return `${f(cx + r * R * Math.sin(t))} ${f(cy - r * R * Math.cos(t))}`
  }
  const ring = (r) => `M${P(r, 0)}A${f(r * R)} ${f(r * R)} 0 1 0 ${P(r, 180)}A${f(r * R)} ${f(r * R)} 0 1 0 ${P(r, 0)}Z`
  const around = (n, each) => Array.from({ length: n }, (_, i) => each((i * 360) / n, 360 / n)).join('')
  const teeth = (r0, r1, n) => `M${P(r0, 0)}` + around(n, (a, step) => `L${P(r1, a + step / 2)}L${P(r0, a + step)}`) + 'Z'
  const dot = (r, a, size) => {
    const t = (a * Math.PI) / 180
    const [x, y, s] = [cx + r * R * Math.sin(t), cy - r * R * Math.cos(t), size * R]
    return `M${f(x - s)} ${f(y)}a${f(s)} ${f(s)} 0 1 0 ${f(2 * s)} 0a${f(s)} ${f(s)} 0 1 0 ${f(-2 * s)} 0Z`
  }
  const line = (d, width = 0.003, opacity = 0.15) => `<path d="${d}" fill="none" stroke="${ink}" stroke-width="${f(width * R)}" stroke-linejoin="round" stroke-opacity="${opacity}"/>`
  const fill = (d, opacity = 0.15) => `<path d="${d}" fill="${ink}" fill-opacity="${opacity}"/>`
  const sun = `M${P(0.105, -360 / 28)}` + around(14, (a, step) => `L${P(0.3, a)}L${P(0.105, a + step / 2)}`) + 'Z'
  return (
    line([0.34, 0.37, 0.47, 0.49, 0.62, 0.64, 0.76, 0.78, 0.88, 0.9].map(ring).join('')) +
    fill(around(56, (a) => dot(0.42, a, 0.007))) +
    line(teeth(0.53, 0.58, 84)) +
    line(around(40, (a) => dot(0.7, a, 0.024))) +
    fill(around(40, (a) => dot(0.7, a, 0.007))) +
    line(around(160, (a) => `M${P(0.8, a)}L${P(0.86, a)}`)) +
    line(teeth(0.92, 0.97, 132)) +
    line(ring(1), 0.005, 0.2) +
    // The accent: the sun
    `<path d="${sun}" fill="${accent}"/><path d="${dot(0, 0, 0.11)}" fill="${accent}"/>`
  )
}

const DRAW = { 'mai-ngoi': roof, 'song-nuoc': water, 'hoa-sen': lotus, 'trong-dong': drum }

/**
 * One wallpaper as SVG. `tokens` is dist/tokens.json: every colour is a token
 * of the theme (tests/unit/wallpapers.test.mjs).
 */
export function wallpaperSvg(tokens, design, theme, size) {
  const t = (name) => tokens.themes[theme][`vui-color-${name}`]
  const { width, height, layout } = SIZES[size]
  const [w, h] = BOX[layout]
  // The ground is the material itself, celadon or lacquer, deeper than the UI's page
  const inks = { ground: t(theme === 'light' ? 'ngoc-100' : 'then-900'), ink: t('text-default'), accent: theme === 'light' ? t('primary-default') : t('gold') }
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${w} ${h}">` +
    `<rect width="${w}" height="${h}" fill="${inks.ground}"/>${DRAW[design](inks, layout)}</svg>`
  )
}
