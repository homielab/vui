// Checks the native and Figma outputs: every semantic colour of src/tokens/ is in each one,
// with its light and dark value from dist/tokens.json.
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { test } from 'node:test'

const read = (p) => readFile(new URL(`../../${p}`, import.meta.url), 'utf8')
const { light, dark } = JSON.parse(await read('dist/tokens.json')).themes

// Semantic colours straight from the source, so a token the build drops shows up here
const semantic = []
;(function walk(node, path) {
  for (const [key, value] of Object.entries(node)) {
    if (key.startsWith('$')) continue
    if (value && typeof value === 'object' && '$value' in value) {
      if ((value.$type ?? node.$type) === 'color') semantic.push(path.concat(key))
    } else if (value && typeof value === 'object') walk(value, path.concat(key))
  }
})(JSON.parse(await read('src/tokens/themes/mai-dinh/light.json')).color, [])

const cases = semantic.map((parts) => {
  const css = `vui-color-${parts.join('-')}`
  const camel = parts.join('-').replace(/-([a-z0-9])/g, (_, c) => c.toUpperCase())
  return { parts, camel, snake: parts.join('_'), light: light[css], dark: dark[css] }
})
const hex = (v) => v.slice(1).toLowerCase()
const argb = (v) => `0xFF${hex(v).toUpperCase()}`

test('every semantic colour has a light and a dark value', () => {
  assert.ok(cases.length >= 25)
  for (const c of cases) assert.match(`${c.light} ${c.dark}`, /^#[0-9a-f]{6} #[0-9a-f]{6}$/, c.camel)
})

test('SwiftUI: one dynamic Color per semantic colour', async () => {
  const swift = await read('dist/swift/VuiTokens.swift')
  for (const c of cases) {
    const name = `vui${c.camel[0].toUpperCase()}${c.camel.slice(1)}`
    const want = c.light === c.dark ? `Color(vuiHex: 0x${hex(c.light)})` : `Color(vuiLight: 0x${hex(c.light)}, dark: 0x${hex(c.dark)})`
    assert.ok(swift.includes(`static let ${name} = ${want}\n`), name)
  }
})

test('Android: values and values-night carry each semantic colour', async () => {
  const day = await read('dist/android/values/vui_colors.xml')
  const night = await read('dist/android/values-night/vui_colors.xml')
  for (const c of cases) {
    assert.ok(day.includes(`<color name="vui_${c.snake}">#FF${hex(c.light).toUpperCase()}</color>`), c.snake)
    assert.ok(night.includes(`<color name="vui_${c.snake}">#FF${hex(c.dark).toUpperCase()}</color>`), c.snake)
  }
})

test('Compose: VuiLightColors and VuiDarkColors carry each semantic colour', async () => {
  const kt = await read('dist/android/VuiTokens.kt')
  const block = (name) => kt.slice(kt.indexOf(`val ${name} = VuiColors(`), kt.indexOf('\n)', kt.indexOf(`val ${name} = VuiColors(`)))
  for (const c of cases) {
    assert.ok(block('VuiLightColors').includes(`${c.camel} = Color(${argb(c.light)}),`), c.camel)
    assert.ok(block('VuiDarkColors').includes(`${c.camel} = Color(${argb(c.dark)}),`), c.camel)
  }
})

test('JavaScript: colors.light and colors.dark carry each semantic colour', async () => {
  const { colors, space } = await import('../../dist/tokens.js')
  for (const c of cases) {
    assert.equal(colors.light[c.camel], c.light, c.camel)
    assert.equal(colors.dark[c.camel], c.dark, c.camel)
  }
  assert.equal(Object.keys(colors.light).length, cases.length)
  assert.equal(`${space[4]}px`, light['vui-space-4'])
})

test('Figma: two modes with the same variables, values per theme', async () => {
  const modes = { light: JSON.parse(await read('dist/figma/men-ngoc.tokens.json')), dark: JSON.parse(await read('dist/figma/son-mai.tokens.json')) }
  const names = (node, path = []) =>
    Object.entries(node).flatMap(([k, v]) => ('$value' in v ? [path.concat(k).join('.')] : names(v, path.concat(k))))
  assert.deepEqual(names(modes.light), names(modes.dark))
  for (const c of cases) {
    for (const theme of ['light', 'dark']) {
      const token = c.parts.reduce((node, part) => node?.[part], modes[theme].color)
      assert.equal(token?.$type, 'color', c.camel)
      assert.equal(token.$value.hex, c[theme].toUpperCase(), `${c.camel} ${theme}`)
    }
  }
})
