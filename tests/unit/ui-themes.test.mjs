// The UI themes in dist/themes/ (run `bun run build` first): one import picks a theme,
// and existing imports still give the default one.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readdirSync, readFileSync } from 'node:fs'

import { parseCss } from './css-rules.mjs'

const root = new URL('../../', import.meta.url)
const read = (file) => readFileSync(new URL(file, root), 'utf8')
const themes = JSON.parse(read('dist/themes/index.json'))
const keys = (css) => parseCss(css).entries.map((e) => e.key).sort()
const names = (css) => new Set([...css.matchAll(/^\s*(--vui-[\w-]+):/gm)].map((m) => m[1]))

test('every theme folder is built, the default first', () => {
  const folders = readdirSync(new URL('src/tokens/themes/', root), { withFileTypes: true }).filter((e) => e.isDirectory())
  assert.deepEqual(themes.map((t) => t.slug).sort(), folders.map((e) => e.name).sort())
  assert.equal(themes[0].slug, 'mai-dinh')
  for (const { slug, name, description, light, dark } of themes) {
    assert.ok(name && description.vi && description.en && light.name && dark.name, slug)
  }
})

test('the default theme is tokens.css, and core.css + it are vui.css', () => {
  assert.equal(read('dist/themes/mai-dinh.css'), read('dist/tokens.css'))
  assert.deepEqual([...keys(read('dist/tokens.css')), ...keys(read('dist/core.css'))].sort(), keys(read('dist/vui.css')))
})

test('core.css carries no theme', () => {
  const theme = names(read('dist/themes/mai-dinh.css'))
  // Red paper, in every theme: the envelope recolours the button inside it
  const own = ['--vui-color-primary-default', '--vui-color-primary-on']
  assert.deepEqual([...names(read('dist/core.css'))].filter((n) => theme.has(n) && !own.includes(n)), [])
})

test('every theme sets the same tokens, so it can replace another', () => {
  // Tokens only: a theme's own rules may also set a component's property (--vui-lotus-ink)
  const tokens = (slug) => names(read(`dist/themes/${slug}.css`).split('@layer vui.theme {')[0])
  for (const { slug } of themes) assert.deepEqual(tokens(slug), tokens('mai-dinh'), slug)
})

test("a theme's own rules sit in @layer vui.theme, above the components", () => {
  for (const { slug } of themes) {
    const own = existsSync(new URL(`src/tokens/themes/${slug}/theme.css`, root))
    const css = read(`dist/themes/${slug}.css`)
    assert.equal(css.includes('@layer vui.theme {'), own, slug)
    if (own) assert.match(css, /@layer vui\.base, vui\.components;\n@layer vui\.theme;/, slug)
  }
})

test('every theme comes with its shadcn bridge, resolved values and native files', () => {
  for (const { slug, light, dark } of themes) {
    for (const file of ['shadcn.css', 'tokens.json', 'tokens.js', 'tokens.d.ts', 'swift/VuiTokens.swift', 'android/VuiTokens.kt', `figma/${light.slug}.tokens.json`, `figma/${dark.slug}.tokens.json`]) {
      assert.ok(existsSync(new URL(`dist/themes/${slug}/${file}`, root)), `${slug}/${file}`)
    }
  }
})

test('the paths published before themes existed still resolve', () => {
  const { exports } = JSON.parse(read('package.json'))
  for (const key of ['./tokens/semantic.light.json', './tokens/semantic.dark.json', './tokens.css', './vui.css', './shadcn.css']) {
    assert.ok(existsSync(new URL(exports[key], root)), key)
  }
})
