// Open Graph images (1200 × 630), drawn at build time as SVG and turned into PNG by sharp.
// Colours come from the tokens, the lotus from src/lotus/lotus.mjs. Text is drawn as glyph
// outlines read from the self-hosted fonts, so Vietnamese marks never depend on the fonts
// of the machine that builds.
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import path from 'node:path'

import tokens from '@homielab/vui/tokens.json'
import { create } from 'fontkitten'
import sharp from 'sharp'

import { lotusSvg } from '../../src/lotus/lotus.mjs'

const require = createRequire(import.meta.url)
const color = (name) => tokens.themes.light[`vui-color-${name}`]

// Alegreya is two files: the Vietnamese subset holds the marked letters, latin the rest.
const face = (pkg, name) =>
  ['vietnamese', 'latin'].map((subset) =>
    create(readFileSync(path.join(path.dirname(require.resolve(`${pkg}/package.json`)), 'files', `${name.replaceAll('*', subset)}.woff2`)))
  )
const FACES = {
  display: face('@fontsource/alegreya', 'alegreya-*-700-normal'),
  body: [create(readFileSync(require.resolve('@homielab/vietnam-ui-sans/files/vietnam-ui-sans.woff2')))]
}

const glyphs = (fonts, text) =>
  [...text.normalize('NFC')].map((char) => {
    const code = char.codePointAt(0)
    const font = fonts.find((f) => f.hasGlyphForCodePoint(code)) ?? fonts[0]
    return { glyph: font.glyphForCodePoint(code), em: font.unitsPerEm }
  })
const widthOf = (fonts, text, size) => glyphs(fonts, text).reduce((w, { glyph, em }) => w + (glyph.advanceWidth * size) / em, 0)

/** Breaks text into at most `max` lines no wider than `width`; the last one ends in … when cut. */
function wrap(fonts, text, size, width, max) {
  const lines = []
  let line = ''
  for (const word of text.trim().split(/\s+/)) {
    const next = line ? `${line} ${word}` : word
    if (!line || widthOf(fonts, next, size) <= width) line = next
    else {
      lines.push(line)
      line = word
    }
  }
  lines.push(line)
  if (lines.length <= max) return lines
  let last = lines[max - 1]
  while (last.includes(' ') && widthOf(fonts, `${last}…`, size) > width) last = last.slice(0, last.lastIndexOf(' '))
  return [...lines.slice(0, max - 1), `${last.replace(/[.,;:]$/, '')}…`]
}

/** One line of text as outlines, its baseline starting at x, y. */
function line(fonts, text, size, x, y, fill) {
  let out = ''
  for (const { glyph, em } of glyphs(fonts, text)) {
    const s = size / em
    const d = glyph.path.toSVG()
    if (d) out += `<path transform="translate(${x.toFixed(1)} ${y}) scale(${s.toFixed(4)} ${(-s).toFixed(4)})" d="${d}"/>`
    x += glyph.advanceWidth * s
  }
  return `<g fill="${fill}">${out}</g>`
}

const W = 1200
const H = 630
const LEFT = 72
const TEXT_WIDTH = 600

const svg = (body) => `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${body}</svg>`

/** What every picture shares: ground, lotus, seal, name, address and the beam. Drawn once. */
function backdrop() {
  const primary = color('primary-default')
  const canvas = color('bg-canvas')
  const lotus = lotusSvg({ ink: primary, ground: canvas, attrs: ' x="700" y="-25" width="680" height="680"' })
  // The seal: a red square with an inner line, tilted, as in the site's logo
  const seal =
    `<g transform="rotate(-4 ${LEFT + 28} 92)"><rect x="${LEFT}" y="64" width="56" height="56" rx="3" fill="${primary}"/>` +
    `<rect x="${LEFT + 4.5}" y="68.5" width="47" height="47" rx="2" fill="none" stroke="${color('primary-on')}" stroke-width="2"/>` +
    line(FACES.display, 'V', 34, LEFT + 28 - widthOf(FACES.display, 'V', 34) / 2, 104, color('primary-on')) +
    '</g>'
  return sharp(
    Buffer.from(
      svg(
        `<rect width="${W}" height="${H}" fill="${canvas}"/>` +
          lotus +
          seal +
          line(FACES.display, 'Vietnam UI', 34, LEFT + 76, 104, primary) +
          line(FACES.body, 'vui.homielab.com', 22, LEFT, 570, color('text-muted')) +
          // The beam (xà) along the bottom edge
          `<rect y="${H - 10}" width="${W}" height="10" fill="${primary}"/>`
      )
    )
  )
    .raw()
    .toBuffer({ resolveWithObject: true })
}

/** A page's own words, on a clear ground: the title, then its description. */
function wordsSvg({ title, description = '' }) {
  // The title takes the largest size at which it fits in three lines
  const size = [72, 60, 50].find((s) => wrap(FACES.display, title, s, TEXT_WIDTH, 4).length <= 3) ?? 50
  const titleLines = wrap(FACES.display, title, size, TEXT_WIDTH, 3)
  const descLines = description ? wrap(FACES.body, description, 26, TEXT_WIDTH, titleLines.length > 2 ? 2 : 3) : []
  const titleLeading = Math.round(size * 1.12)
  const blockHeight = titleLines.length * titleLeading + (descLines.length ? 28 + descLines.length * 38 : 0)
  let y = Math.round(150 + (360 - blockHeight) / 2 + size * 0.8)

  let text = ''
  for (const l of titleLines) {
    text += line(FACES.display, l, size, LEFT, y, color('text-default'))
    y += titleLeading
  }
  y += 28 - (titleLeading - size)
  for (const l of descLines) {
    text += line(FACES.body, l, 26, LEFT, y, color('text-muted'))
    y += 38
  }
  return svg(text)
}

let shared
/** The picture for one page, as PNG: { title, description }. */
export async function ogPng(page) {
  shared ??= backdrop()
  const { data, info } = await shared
  return sharp(data, { raw: info })
    .composite([{ input: Buffer.from(wordsSvg(page)) }])
    // Flat colours and text: five inks and their edges fit in 16 colours, a fraction of the
    // size of full colour, and look the same
    .png({ palette: true, colours: 16, dither: 0, effort: 10, compressionLevel: 9 })
    .toBuffer()
}
