// The per-component files in dist/components/ (run `bun run build` first):
// together they are vui.css, each brings what it needs, and loading a few of
// them cascades as vui.css does.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { gzipSync } from 'node:zlib'

import { orderedPairs, parseCss } from './css-rules.mjs'

const dist = new URL('../../dist/', import.meta.url)
const read = (file) => readFileSync(new URL(file, dist), 'utf8')
const vui = parseCss(read('vui.css'))
const names = readdirSync(new URL('components/', dist))
  .filter((f) => f.endsWith('.css'))
  .map((f) => f.replace(/\.css$/, ''))
const files = Object.fromEntries(
  names.map((name) => {
    const { entries, statements } = parseCss(read(`components/${name}.css`))
    const imports = statements
      .map((s) => s.text.match(/^@import '\.\/(.+)\.css'$/)?.[1])
      .filter(Boolean)
    return [name, { entries, imports }]
  })
)
// A file and everything it imports, in the order a browser applies them
const closure = (name, seen = new Set()) => {
  for (const dep of files[name].imports) if (!seen.has(dep)) closure(dep, seen)
  seen.add(name)
  return seen
}
const counts = (entries) => {
  const map = new Map()
  for (const { key } of entries) map.set(key, (map.get(key) ?? 0) + 1)
  return map
}

test('vui.css stays small enough to load whole (gzip)', () => {
  const limit = 50_000
  const gzip = gzipSync(read('vui.css')).length
  assert.ok(gzip < limit, `vui.css is ${gzip} bytes gzipped, over ${limit}`)
})

test('the shipped component CSS carries no comments: they are half of its gzipped size', () => {
  for (const name of names) assert.doesNotMatch(read(`components/${name}.css`).replace(/^\/\*![^\n]*\n/, ''), /\/\*/, name)
})

test('tokens.css + base.css + every component file hold exactly the rules of vui.css', () => {
  const parts = [read('tokens.css'), read('base.css')].flatMap((css) => parseCss(css).entries)
  for (const name of names) parts.push(...files[name].entries)
  assert.deepEqual(counts(parts), counts(vui.entries))
})

test('every import resolves and every file shares the layer order of vui.css', () => {
  for (const name of names) {
    for (const dep of files[name].imports) assert.ok(files[dep], `${name}.css imports a missing ${dep}.css`)
    const css = read(`components/${name}.css`)
    assert.match(css, /^\/\*![^\n]*\n@layer vui\.base, vui\.components;\n/, name)
  }
})

// A file that overrides a rule of a file it imports: Tailwind CSS v4 and plain
// <link>s apply an import again each time a later file imports it, which
// would undo the override. Only these, each checked to come out the same:
const OVERRIDES = [
  // margin: 0 and margin-block-start: 0 agree
  '_choice > table',
  // one hint sits under a checkbox label, the other under a switch label
  '_field > switch',
  // only an inline date-picker popup without popover or Base UI, kept at 20rem
  'popover > date-picker',
  // :not(dialog, [data-open], [data-closed]) and dialog / [data-open] / [data-closed] never meet
  'dialog > drawer',
  // a close button is never disabled
  'button > dialog',
  'button > toast',
  // a floating button is never part of a join
  'join > fab',
  // the lotus on an envelope is decoration, never role="img"
  'lotus > li-xi'
]

// The classes that React components write on one element: 'vui-btn vui-navbar-toggle'
const sources = ['registry/vui/ui', 'packages/admin/src'].flatMap((dir) => {
  const at = new URL(`../../${dir}/`, import.meta.url)
  return readdirSync(at).map((file) => readFileSync(new URL(file, at), 'utf8'))
})
const together = sources
  .flatMap((code) => [...code.matchAll(/['"`]([^'"`\n]*\bvui-[^'"`\n]*)['"`]/g)].map((m) => m[1].match(/(?<![\w-])vui-[a-z0-9-]*[a-z0-9]/g) ?? []))
  .filter((classes) => classes.length > 1)

test('rules whose order matters come from one file, or a reviewed file and one it imports', () => {
  const owner = new Map()
  for (const name of names) {
    for (const { key } of files[name].entries) owner.set(key, owner.has(key) ? null : name)
  }
  const problems = []
  for (const [i, j] of orderedPairs(vui.entries, together)) {
    const [a, b] = [owner.get(vui.entries[i].key), owner.get(vui.entries[j].key)]
    if (!a || !b || a === b) continue
    const pair = `${a} > ${b}`
    if (OVERRIDES.includes(pair)) continue
    if (!closure(b).has(a)) problems.push(`${pair}: ${b}.css must @requires ${a}.css (${vui.entries[j].sel})`)
    else problems.push(`${pair}: ${vui.entries[j].sel} overrides ${vui.entries[i].sel}`)
  }
  assert.deepEqual(problems, [])
})

test('each React component’s CSS file brings every class it uses', () => {
  const registry = JSON.parse(readFileSync(new URL('../../registry/registry.json', import.meta.url), 'utf8'))
  // A class a file styles on its own: in the first compound of a selector. `.vui-calendar .vui-btn`
  // only adjusts a button inside the calendar, it does not make one
  const defined = (entries) =>
    new Set(
      entries.flatMap((e) =>
        e.sel.split(',').flatMap((part) => part.trim().split(/\s*[\s>+~]\s*/)[0].match(/(?<=\.)vui-[\w-]+/g) ?? [])
      )
    )
  const everywhere = defined(vui.entries)
  for (const item of registry.items) {
    if (!files[item.name]) continue
    const own = closure(item.name)
    const have = defined([...own].flatMap((n) => files[n].entries))
    for (const dep of item.registryDependencies ?? []) {
      const css = dep.replace('@vui/', '')
      if (files[css]) assert.ok(own.has(css), `${item.name}.css must @requires ${css} (a registry dependency)`)
    }
    for (const file of item.files) {
      const source = readFileSync(new URL(`../../${file.path}`, import.meta.url), 'utf8')
      const used = new Set(source.match(/(?<![\w-])vui-[a-z0-9-]*[a-z0-9]/g) ?? [])
      const missing = [...used].filter((c) => everywhere.has(c) && !have.has(c))
      assert.deepEqual(missing, [], `${item.name}.css lacks classes ${item.name}.tsx uses`)
    }
  }
})

test('the size table covers every component file', () => {
  const sizes = JSON.parse(read('components/sizes.json'))
  const components = names.filter((n) => !n.startsWith('_'))
  assert.deepEqual(Object.keys(sizes.components).sort(), components.sort())
  for (const [name, size] of Object.entries(sizes.components)) {
    assert.ok(size.gzip > 0 && size.gzip <= size.bytes, name)
  }
  assert.ok(existsSync(new URL('base.css', dist)))
})

test('component files are named like the component pages', () => {
  const pages = readdirSync(new URL('../../site/src/content/docs/components/', import.meta.url))
    .filter((f) => f.endsWith('.mdx'))
    .map((f) => f.replace(/\.mdx$/, ''))
  const components = names.filter((n) => !n.startsWith('_'))
  assert.deepEqual(components.filter((n) => !pages.includes(n)), [], 'CSS files without a page')
  // Motif's CSS is patterns.css
  assert.deepEqual(pages.filter((p) => !components.includes(p) && p !== 'motif'), [], 'pages without a CSS file')
})

test('a region with its own data-theme paints its page colours and its focus gap', () => {
  const css = read('vui.css').replace(/\/\*[\s\S]*?\*\//g, '')
  const region = [...css.matchAll(/([^{}]*\[data-theme\][^{}]*)\{([^}]*)\}/g)].map((m) => m[2])
  for (const prop of [/background(-color)?:\s*var\(--vui-color-bg-canvas\)/, /(?<![-\w])color:\s*var\(--vui-color-text-default\)/, /--vui-focus-gap:/]) {
    assert.ok(region.some((body) => prop.test(body)), `[data-theme] lacks ${prop}`)
  }
})

test('motion.css moves nothing for people who ask for less, on paper, or where a browser lacks scroll timelines', () => {
  const css = read('motion.css')
  const outside = css.replace(/@media screen and \(prefers-reduced-motion: no-preference\) \{[\s\S]*?(?=\n\s*@keyframes)/, '')
  assert.notEqual(outside, css)
  // Outside that block only the keyframes are left, so no element starts invisible
  assert.doesNotMatch(outside.replace(/@keyframes[\s\S]*/, ''), /animation|opacity/)
  assert.match(css, /@supports \(animation-timeline: view\(\)\) \{\s*\.vui-reveal/)
})

test('curves come from the tokens', () => {
  for (const name of names) assert.doesNotMatch(read(`components/${name}.css`), /cubic-bezier/, name)
})
