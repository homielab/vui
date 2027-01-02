// The pages of the fonts: the tester and the character grid.
import { afterEach, expect, test } from 'bun:test'
import { existsSync, readFileSync } from 'node:fs'
import { createRequire } from 'node:module'

import { FontGlyphs } from '../../site/src/tools/font-glyphs'
import { fontCss, FONTS, type FontId } from '../../site/src/tools/font-samples'
import { FontTester } from '../../site/src/tools/font-tester'
import { cleanup, click, mount } from './dom'

afterEach(cleanup)

const site = createRequire(new URL('../../site/package.json', import.meta.url))
// CI runs the tests without the packages of the site
const siteInstalled = existsSync(new URL('../../site/node_modules/@homielab/vietnam-ui-serif', import.meta.url))

test('the CSS writes only what differs from plain text', () => {
  expect(fontCss('sans', { weight: 400, italic: false, features: [] })).toBe("font-family: 'Vietnam UI Sans', sans-serif;")
  const css = fontCss('sans', { weight: 650, italic: true, features: ['zero', 'tnum', 'ss02'] })
  expect(css).toContain('font-weight: 650;')
  expect(css).toContain('font-style: italic;')
  expect(css).toContain('font-variant-numeric: tabular-nums;')
  expect(css).toContain("font-feature-settings: 'ss02', 'zero';")
})

test('the CSS imports the file a choice needs, and turns ligatures off by name', () => {
  const plain = { weight: 400, italic: false }
  expect(fontCss('serif', { ...plain, features: [] })).not.toContain('@import')
  expect(fontCss('serif', { ...plain, features: ['display'] })).toContain('display.css')
  const small = fontCss('serif', { ...plain, features: ['display', 'smcp', 'onum'] })
  expect(small).toContain('full.css')
  expect(small).not.toContain('display.css')
  expect(small).toContain("font-family: 'Vietnam UI Serif', ")
  expect(small).toContain('oldstyle-nums')
  expect(fontCss('mono', { ...plain, features: ['calt'] })).not.toContain('ligatures')
  expect(fontCss('mono', { ...plain, features: [] })).toContain('font-variant-ligatures: none;')
})

test.skipIf(!siteInstalled).each(Object.keys(FONTS) as FontId[])('%s has every character its grid offers, each once', (name) => {
  const { create } = site('fontkitten')
  const font = create(readFileSync(site.resolve(`@homielab/vietnam-ui-${name}/files/vietnam-ui-${name}.woff2`)))
  for (const { id, chars } of FONTS[name].glyphs) {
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

test('a title sample of the serif takes the display cut, a paragraph the text cut', async () => {
  const host = await mount(<FontTester lang='en' font='serif' />)
  const box = host.querySelector('textarea')!
  const pick = (label: string) => click([...host.querySelectorAll<HTMLElement>('.vui-font-samples button')].find((b) => b.textContent === label)!)
  expect(box.style.fontFamily).not.toContain('Display')
  await pick('Title')
  expect(box.style.fontFamily).toContain('Vietnam UI Serif Display')
  await pick('Paragraph')
  expect(box.style.fontFamily).not.toContain('Display')
})

test('the sign changes its width, and has neither weights nor an italic', async () => {
  const host = await mount(<FontTester lang='en' font='sign' />)
  const box = host.querySelector('textarea')!
  const labels = host.querySelector('.vui-tool-body')!.textContent!
  expect(labels).toContain('Width')
  expect(labels).not.toContain('Italic')
  await click([...host.querySelectorAll<HTMLElement>('.vui-font-samples button')].find((b) => b.textContent === 'Directions')!)
  expect(box.style.fontStretch).toBe('150%')
  expect(host.querySelector('.vui-font-css')!.textContent).toContain('font-stretch: 150%;')
})

test('the grid is one tab stop and starts again with each group', async () => {
  const host = await mount(<FontGlyphs lang='en' />)
  const stops = () => [...host.querySelectorAll<HTMLElement>('.vui-font-grid button')].filter((b) => b.tabIndex === 0)
  expect(stops().map((b) => b.textContent)).toEqual(['ễ'])
  await click([...host.querySelectorAll<HTMLElement>('.vui-font-samples button')].find((b) => b.textContent === 'Keys')!)
  expect(stops().map((b) => b.textContent)).toEqual(['⌘'])
})
