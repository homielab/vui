// A misspelled token fails silently: the browser drops the declaration.
// Every var(--vui-…) without a fallback, in the CSS and on the docs site, has to
// name a token or a custom property the code sets itself.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { extname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../../', import.meta.url))
const TEXT = new Set(['.css', '.astro', '.mdx', '.md', '.ts', '.tsx', '.mjs', '.js', '.html'])
const under = (dir) =>
  readdirSync(join(root, dir), { recursive: true, withFileTypes: true })
    .filter((f) => f.isFile() && TEXT.has(extname(f.name)))
    .map((f) => join(f.parentPath, f.name).slice(root.length))
const read = (file) => readFileSync(join(root, file), 'utf8')

const used = [...under('src'), ...under('site/src')].map((file) => [file, read(file)])
// Components set some properties inline, so their source counts too
const sources = [...used.map(([, text]) => text), ...under('registry').map(read), read('dist/tokens.css')]

// `--vui-x: 1`, `'--vui-x': 1`, `setProperty('--vui-x'`, `@property --vui-x`
const DECLARED = /(--vui-[\w-]+)['"]?\]?\s*:|(?:setProperty\(\s*['"`]|@property\s+)(--vui-[\w-]+)/g

function unknownTokens(files, declared) {
  return files.flatMap(([file, text]) =>
    [...text.matchAll(/var\(\s*(--vui-[\w-]+)\s*\)/g)]
      .filter(([, name]) => !declared.has(name))
      .map(([, name]) => `${file}: ${name}`)
  )
}

const declared = new Set(sources.flatMap((text) => [...text.matchAll(DECLARED)].map((m) => m[1] ?? m[2])))

test('every --vui-* property used without a fallback exists', () => {
  assert.deepEqual(unknownTokens(used, declared), [])
})

test('a misspelled token is reported with its file', () => {
  const css = 'a { color: var(--vui-color-text-defualt); margin: var(--vui-nope, 0) }'
  assert.deepEqual(unknownTokens([['a.css', css]], declared), ['a.css: --vui-color-text-defualt'])
})
