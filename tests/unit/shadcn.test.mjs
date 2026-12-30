// Checks dist/shadcn.css: every shadcn variable is mapped to an existing token,
// every pair meets WCAG 2.2 AA contrast in both themes, and .dark switches to Sơn mài.
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { test } from 'node:test'

const css = await readFile(new URL('../../dist/shadcn.css', import.meta.url), 'utf8')
const tokens = JSON.parse(await readFile(new URL('../../dist/tokens.json', import.meta.url), 'utf8'))
const { light, dark } = tokens.themes

function luminance(hex) {
  const n = hex.replace('#', '')
  const [r, g, b] = [0, 2, 4].map((i) => {
    const c = parseInt(n.slice(i, i + 2), 16) / 255
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

function contrast(a, b) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}

const clean = css.replace(/\/\*[\s\S]*?\*\//g, '')
const rootMatch = clean.match(/:root\s*\{([^}]*)\}/)
assert.ok(rootMatch, 'first :root block exists')

const map = Object.fromEntries(
  [...rootMatch[1].matchAll(/--([a-z0-9-]+)\s*:\s*var\(--([a-z0-9-]+)\)\s*;/g)]
    .map(([, shadcnVar, vuiName]) => [shadcnVar, vuiName])
)

const EXPECTED_VARS = [
  'radius',
  'background',
  'foreground',
  'card',
  'card-foreground',
  'popover',
  'popover-foreground',
  'primary',
  'primary-foreground',
  'secondary',
  'secondary-foreground',
  'muted',
  'muted-foreground',
  'accent',
  'accent-foreground',
  'destructive',
  'destructive-foreground',
  'border',
  'input',
  'ring',
  'chart-1',
  'chart-2',
  'chart-3',
  'chart-4',
  'chart-5',
  'sidebar',
  'sidebar-foreground',
  'sidebar-primary',
  'sidebar-primary-foreground',
  'sidebar-accent',
  'sidebar-accent-foreground',
  'sidebar-border',
  'sidebar-ring'
]

test('sets every variable of the default shadcn theme', () => {
  for (const name of EXPECTED_VARS) {
    assert.ok(map[name], `missing --${name}`)
  }
})

test('every var(--vui-…) in shadcn.css exists in the tokens', () => {
  const refs = new Set([...clean.matchAll(/var\(--(vui-[a-z0-9-]+)\)/g)].map((m) => m[1]))
  assert.ok(refs.size > 0)
  for (const name of refs) {
    assert.ok(name in light, `missing light token --${name}`)
    if (name.startsWith('vui-color-')) {
      assert.ok(name in dark, `missing dark token --${name}`)
    }
  }
})

const colour = (theme, shadcnVar) => {
  const token = map[shadcnVar]
  assert.ok(token, `missing mapping for --${shadcnVar}`)
  const value = theme[token]
  assert.ok(value && /^#[0-9a-f]{6}$/i.test(value), `expected hex colour for --${shadcnVar} (${token}), got ${value}`)
  return value
}

const fgBgPairs = [
  ['foreground', 'background'],
  ...Object.keys(map)
    .filter((k) => k.endsWith('-foreground') && map[k.slice(0, -'-foreground'.length)])
    .map((k) => [k, k.slice(0, -'-foreground'.length)])
]

const damSen = JSON.parse(await readFile(new URL('../../dist/themes/dam-sen/tokens.json', import.meta.url), 'utf8')).themes
for (const [themeName, theme] of [
  ['light', light],
  ['dark', dark],
  ['dam-sen light', damSen.light],
  ['dam-sen dark', damSen.dark]
]) {
  test(`${themeName}: every X / X-foreground pair reaches 4.5:1`, () => {
    for (const [fg, bg] of fgBgPairs) {
      const ratio = contrast(colour(theme, fg), colour(theme, bg))
      assert.ok(ratio >= 4.5, `${fg} on ${bg}: ${ratio.toFixed(2)}`)
    }
  })

  test(`${themeName}: muted-foreground reaches 4.5:1 on background and card`, () => {
    for (const bg of ['background', 'card']) {
      const ratio = contrast(colour(theme, 'muted-foreground'), colour(theme, bg))
      assert.ok(ratio >= 4.5, `muted-foreground on ${bg}: ${ratio.toFixed(2)}`)
    }
  })

  test(`${themeName}: the chosen and hovered sidebar item stands out from the sidebar`, () => {
    const ratio = contrast(colour(theme, 'sidebar-accent'), colour(theme, 'sidebar'))
    assert.ok(ratio >= 1.15, `sidebar-accent on sidebar: ${ratio.toFixed(2)}`)
  })

  test(`${themeName}: ring and input reach 3:1 on background`, () => {
    for (const fg of ['ring', 'input']) {
      const ratio = contrast(colour(theme, fg), colour(theme, 'background'))
      assert.ok(ratio >= 3, `${fg} on background: ${ratio.toFixed(2)}`)
    }
  })
}

test('.dark block sets --vui-color-bg-canvas to the dark value', () => {
  const darkBlock = clean.match(/\.dark[^{]*\{([^}]*)\}/)?.[1]
  assert.ok(darkBlock, '.dark block exists')
  const raw = darkBlock.match(/--vui-color-bg-canvas\s*:\s*([^;]+);/)?.[1]?.trim()
  assert.ok(raw, '--vui-color-bg-canvas declared in .dark block')
  const ref = raw.match(/^var\(--([a-z0-9-]+)\)$/)?.[1]
  const resolved = ref ? dark[ref] : raw
  assert.equal(resolved, dark['vui-color-bg-canvas'])
})

test('more contrast and forced colours still win over the bridge theme blocks', () => {
  const after = css.slice(css.lastIndexOf('color-scheme: light'))
  for (const [query, token] of [['prefers-contrast: more', '--vui-color-text-muted'], ['forced-colors: active', '--vui-color-focus']]) {
    const block = after.slice(after.indexOf(query))
    assert.ok(after.includes(query), `${query} block comes after the theme blocks`)
    assert.match(block, /\.dark:not\(\[data-theme='light'\]\)/)
    assert.ok(block.includes(token), `${token} set under ${query}`)
  }
})
