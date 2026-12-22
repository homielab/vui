// Wallpapers: every size of every design in both themes, coloured only by tokens.
import assert from 'node:assert/strict'
import { existsSync, openSync, readSync, closeSync, statSync } from 'node:fs'
import { readFile } from 'node:fs/promises'
import { test } from 'node:test'

import { DESIGNS, SIZES, THEMES, fileName, wallpaperLinks, wallpaperSvg } from '../../site/src/wallpapers.mjs'

const tokens = JSON.parse(await readFile(new URL('../../dist/tokens.json', import.meta.url), 'utf8'))
const all = DESIGNS.flatMap((design) => Object.keys(THEMES).flatMap((theme) => Object.keys(SIZES).map((size) => ({ design, theme, size }))))

test('every design comes in both themes and every size, under a name of its own', () => {
  const names = all.map(({ design, theme, size }) => fileName(design, theme, size))
  assert.equal(names.length, DESIGNS.length * 2 * Object.keys(SIZES).length)
  assert.equal(new Set(names).size, names.length)
  for (const name of names) assert.match(name, /^vui-[a-z-]+-(men-ngoc|son-mai)-(phone|desktop|desktop-5k)\.png$/)
})

test('a wallpaper is drawn at its pixel size, with colours of its theme only', () => {
  for (const { design, theme, size } of all) {
    const svg = wallpaperSvg(tokens, design, theme, size)
    const { width, height } = SIZES[size]
    assert.ok(svg.startsWith(`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 `), `${design} ${size}`)
    const [, w, h] = svg.match(/viewBox="0 0 (\d+) (\d+)"/)
    assert.equal(w / h, width / height, 'the drawing has the shape of the picture')
    const known = new Set(Object.values(tokens.themes[theme]))
    const hexes = new Set(svg.match(/#[0-9a-fA-F]{3,8}\b/g))
    assert.ok(hexes.size >= 2, 'a ground and an accent at least')
    for (const hex of hexes) assert.ok(known.has(hex), `${design} ${theme}: ${hex} is not a token`)
    assert.doesNotMatch(svg, /\b(rgb|hsl|oklch)a?\(|<text|<image|NaN|undefined/)
  }
})

test('phone and desktop are composed apart; 5K is the desktop drawing', () => {
  for (const design of DESIGNS) {
    const body = (size) => wallpaperSvg(tokens, design, 'light', size).replace(/^<svg[^>]*>/, '')
    assert.notEqual(body('phone'), body('desktop'))
    assert.equal(body('desktop-5k'), body('desktop'))
  }
})

test('the download list names every file of a design', () => {
  const list = wallpaperLinks('hoa-sen', 'https://example.com')
  for (const theme of Object.keys(THEMES)) for (const size of Object.keys(SIZES)) assert.ok(list.includes(`https://example.com/wallpapers/${fileName('hoa-sen', theme, size)}`))
})

// The pictures themselves, once the site's prebuild has written them.
test('the written pictures have their size in pixels and stay under 3 MB', (t) => {
  const dir = new URL('../../site/public/wallpapers/', import.meta.url)
  if (!existsSync(dir)) return t.skip('not built: bun run --cwd site prebuild')
  for (const { design, theme, size } of all) {
    const file = new URL(fileName(design, theme, size), dir)
    // PNG: an 8-byte signature, then the IHDR chunk with width and height
    const head = Buffer.alloc(24)
    const fd = openSync(file)
    readSync(fd, head, 0, 24, 0)
    closeSync(fd)
    assert.equal(head.toString('latin1', 1, 4), 'PNG')
    assert.deepEqual([head.readUInt32BE(16), head.readUInt32BE(20)], [SIZES[size].width, SIZES[size].height], fileName(design, theme, size))
    assert.ok(statSync(file).size <= 3 * 1024 * 1024)
  }
})
