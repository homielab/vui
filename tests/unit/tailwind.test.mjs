// Compiles dist/tailwind.css with Tailwind v4 the way the docs say to load it,
// and checks: every token group Tailwind has a namespace for is mapped, every
// @theme key makes a utility that points at its --vui-* variable, utilities
// win over vui-* classes by layer order, and dark: follows data-theme.
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'
import { compile } from 'tailwindcss'

const root = fileURLToPath(new URL('../../', import.meta.url))
const tokens = JSON.parse(await readFile(path.join(root, 'dist/tokens.json'), 'utf8')).themes.light
const tailwindCss = await readFile(path.join(root, 'dist/tailwind.css'), 'utf8')

// @theme keys: --color-ink: var(--vui-color-text-default) → { 'color-ink': 'vui-color-text-default' }
const theme = Object.fromEntries(
  [...tailwindCss.matchAll(/^\s*--([a-z0-9-]+): var\(--(vui-[a-z0-9-]+)\);/gm)]
    .filter(([, key]) => !key.includes('--'))
    .map(([, key, token]) => [key, token])
)

// VUI token prefix → Tailwind namespace (tailwindcss/theme.css) and a utility that reads it.
const NAMESPACES = [
  { token: 'vui-font-family-', key: 'font-', utility: 'font-' },
  { token: 'vui-font-weight-', key: 'font-weight-', utility: 'font-' },
  { token: 'vui-font-size-', key: 'text-', utility: 'text-' },
  { token: 'vui-font-line-height-', key: 'leading-', utility: 'leading-' },
  { token: 'vui-radius-', key: 'radius-', utility: 'rounded-' },
  { token: 'vui-ease-', key: 'ease-', utility: 'ease-' },
  { token: 'vui-shadow-', key: 'shadow-', utility: 'shadow-' },
  { token: 'vui-size-control-', key: 'spacing-control-', utility: 'h-control-' }
]
const utilityFor = (key) => {
  if (key.startsWith('color-')) return `bg-${key.slice(6)}`
  const ns = NAMESPACES.filter((n) => key.startsWith(n.key)).sort((a, b) => b.key.length - a.key.length)[0]
  assert.ok(ns, `@theme key --${key} has no known namespace`)
  return ns.utility + key.slice(ns.key.length)
}

const entry = `@layer theme, base, vui, components, utilities;
@import 'tailwindcss';
@import '@homielab/vui/vui.css';
@import '@homielab/vui/patterns.css';
@import '@homielab/vui/tailwind.css';`
const files = {
  tailwindcss: fileURLToPath(import.meta.resolve('tailwindcss/index.css')),
  '@homielab/vui/vui.css': path.join(root, 'dist/vui.css'),
  '@homielab/vui/patterns.css': path.join(root, 'dist/patterns.css'),
  '@homielab/vui/tailwind.css': path.join(root, 'dist/tailwind.css')
}
const compiler = await compile(entry, {
  base: root,
  loadStylesheet: async (id, base) => {
    const file = files[id] ?? path.resolve(base, id)
    return { path: file, base: path.dirname(file), content: await readFile(file, 'utf8') }
  }
})
const candidates = Object.keys(theme).map(utilityFor)
const css = compiler.build([...candidates, 'vui-btn', 'px-8', 'dark:bg-raised'])

const escape = (cls) => cls.replace(/[:/.]/g, (c) => `\\${c}`)
const ruleIndex = (selector) => {
  const i = css.indexOf(`${selector} {`)
  assert.ok(i >= 0, `no rule for ${selector}`)
  return i
}
const ruleBody = (selector) => {
  const i = ruleIndex(selector)
  return css.slice(i, css.indexOf('}', i))
}
// The @layer blocks around a position, outermost first.
const layersAt = (index) => {
  const stack = []
  let start = 0
  let quote = null
  for (let i = 0; i < index; i++) {
    const ch = css[i]
    if (quote) {
      if (ch === '\\') i++
      else if (ch === quote) quote = null
    } else if (ch === '"' || ch === "'") quote = ch
    else if (ch === '{') {
      stack.push(css.slice(start, i).trim())
      start = i + 1
    } else if (ch === '}') {
      stack.pop()
      start = i + 1
    } else if (ch === ';') start = i + 1
  }
  return stack.filter((h) => h.startsWith('@layer ')).map((h) => h.slice(7).trim())
}

test('every token group with a Tailwind namespace is mapped under the token name', () => {
  for (const name of Object.keys(tokens)) {
    const ns = NAMESPACES.find((n) => name.startsWith(n.token))
    if (!ns) continue
    const key = ns.key + name.slice(ns.token.length)
    assert.equal(theme[key], name, `@theme needs --${key}: var(--${name})`)
  }
})

test('every colour token has a utility', () => {
  const mapped = new Set(Object.values(theme))
  const colours = Object.keys(tokens).filter((n) => n.startsWith('vui-color-') && !n.startsWith('vui-color-paper-'))
  for (const name of colours) assert.ok(mapped.has(name), `no @theme colour for --${name}`)
})

test('every @theme key makes a utility that reads its --vui-* variable', () => {
  for (const [key, token] of Object.entries(theme)) {
    const body = ruleBody(`.${escape(utilityFor(key))}`)
    assert.ok(body.includes(`var(--${token})`), `${utilityFor(key)} should use var(--${token}):\n${body}`)
  }
})

test('utilities win over vui-* classes by layer order', () => {
  const order = css.match(/@layer theme, base, vui, components, utilities;/)
  assert.ok(order, 'layer order statement missing')
  assert.equal(layersAt(ruleIndex('.vui-btn'))[0], 'vui.components')
  assert.deepEqual(layersAt(ruleIndex('.px-8')), ['utilities'])
})

test('dark: follows data-theme="dark", but not inside a light region nested in it', () => {
  const i = css.indexOf('.dark\\:bg-raised:')
  assert.ok(i >= 0, 'dark:bg-raised not generated')
  const selector = css.slice(i, css.indexOf('{', i))
  assert.match(selector, /\[data-theme='dark'\]/)
  assert.match(selector, /:not\([^)]*\[data-theme='dark'\] \[data-theme='light'\]/)
})

test('the per-component example through Tailwind and a minifier stays near the same components taken once', async () => {
  const { transform } = await import('lightningcss')
  const { gzipSync } = await import('node:zlib')
  const sizes = JSON.parse(await readFile(path.join(root, 'dist/components/sizes.json'), 'utf8')).example
  const lines = ['tokens', 'base', ...sizes.components.map((name) => `components/${name}`)]
  const example = await compile(lines.map((file) => `@import '@homielab/vui/${file}.css';`).join('\n'), {
    base: root,
    loadStylesheet: async (id, base) => {
      const file = id.startsWith('@homielab/vui/')
        ? path.join(root, 'dist', id.slice('@homielab/vui/'.length))
        : path.resolve(base, id)
      return { path: file, base: path.dirname(file), content: await readFile(file, 'utf8') }
    }
  })
  const out = transform({ filename: 'example.css', code: Buffer.from(example.build([])), minify: true }).code
  // What ships: no larger than the unminified bundle + 10%, and within 10% of the minified bundle once gzipped
  assert.ok(out.length <= sizes.once.bytes * 1.1, `${out.length} bytes, bundle is ${sizes.once.bytes}`)
  const gzip = gzipSync(out).length
  assert.ok(gzip <= sizes.once.minified.gzip * 1.1, `${gzip} bytes gzipped, bundle is ${sizes.once.minified.gzip}`)
  // The docs table shows the build's figures: they describe this output
  assert.ok(Math.abs(out.length - sizes.tailwind.minified.bytes) <= out.length * 0.02)
})
