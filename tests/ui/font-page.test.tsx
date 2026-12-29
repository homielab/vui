// The page of Vietnam UI Sans: the tester and the character grid.
import { afterEach, expect, test } from 'bun:test'
import { existsSync, readFileSync } from 'node:fs'
import { createRequire } from 'node:module'

import { FontGlyphs } from '../../site/src/tools/font-glyphs'
import { fontCss, GLYPHS } from '../../site/src/tools/font-samples'
import { FontTester } from '../../site/src/tools/font-tester'
import { cleanup, click, mount } from './dom'

afterEach(cleanup)

const site = createRequire(new URL('../../site/package.json', import.meta.url))
// CI runs the tests without the packages of the site
const siteInstalled = existsSync(new URL('../../site/node_modules/@homielab/vietnam-ui-sans', import.meta.url))

test('the CSS writes only what differs from plain text', () => {
  expect(fontCss({ weight: 400, italic: false, features: [] })).toBe("font-family: 'Vietnam UI Sans', sans-serif;")
  const css = fontCss({ weight: 650, italic: true, features: ['zero', 'tnum', 'ss02'] })
  expect(css).toContain('font-weight: 650;')
  expect(css).toContain('font-style: italic;')
  expect(css).toContain('font-variant-numeric: tabular-nums;')
  expect(css).toContain("font-feature-settings: 'ss02', 'zero';")
})

test.skipIf(!siteInstalled)('the font has every character the grid offers, each once', () => {
  const { create } = site('fontkitten')
  const font = create(readFileSync(site.resolve('@homielab/vietnam-ui-sans/files/vietnam-ui-sans.woff2')))
  for (const { id, chars } of GLYPHS) {
    expect(chars.filter((c) => !font.hasGlyphForCodePoint(c.codePointAt(0)!)), id).toEqual([])
    expect(new Set(chars).size, id).toBe(chars.length)
  }
})

test('the code sample turns on the set that tells letters apart', async () => {
  const host = await mount(<FontTester lang='vi' />)
  const box = host.querySelector('textarea')!
  expect(box.style.fontFeatureSettings).not.toContain('ss02')
  const samples = [...host.querySelectorAll<HTMLElement>('.vui-font-samples button')]
  await click(samples.find((b) => b.textContent === 'Mã số')!)
  expect(box.value).toContain('60981')
  expect(box.style.fontFeatureSettings).toContain('ss02')
  expect(host.querySelector('.vui-font-css')!.textContent).toContain("'ss02'")
})

test('the grid is one tab stop and starts again with each group', async () => {
  const host = await mount(<FontGlyphs lang='en' />)
  const stops = () => [...host.querySelectorAll<HTMLElement>('.vui-font-grid button')].filter((b) => b.tabIndex === 0)
  expect(stops().map((b) => b.textContent)).toEqual(['ễ'])
  await click([...host.querySelectorAll<HTMLElement>('.vui-font-samples button')].find((b) => b.textContent === 'Keys')!)
  expect(stops().map((b) => b.textContent)).toEqual(['⌘'])
})
