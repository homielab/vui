// Words of the registry's own must come in both languages. The behaviour is in tests/ui/locale.test.tsx;
// this reads the sources, so a new component can't bring Vietnamese-only words unnoticed.
import assert from 'node:assert/strict'
import { readdir, readFile } from 'node:fs/promises'
import { test } from 'node:test'
import ts from 'typescript'

const root = new URL('../../', import.meta.url)
const read = (path) => readFile(new URL(path, root), 'utf8')
const vietnamese = (text) => /\p{Mn}|đ/iu.test(text.normalize('NFD'))
const { items } = JSON.parse(await read('registry/registry.json'))
const filesOf = (type) => items.filter((item) => item.type === type).flatMap((item) => item.files.map((file) => file.path))

/** What may stay Vietnamese in English: a holiday's name, and a sample person. */
const NAMES = /Tết|Vạn Văn Phúc/g
/** Blocks that are samples to copy and rewrite: their words are the sample. A new block goes here or speaks both languages. */
const SAMPLES = [
  'account-settings', 'app-shell', 'bank-transfer', 'cta', 'dashboard', 'data-table', 'features', 'footer', 'hero', 'invoice',
  'landing', 'member-list', 'pricing', 'shipping-address', 'sign-in', 'testimonials'
]

/** The Vietnamese text in a file, but for a `vi` that stands next to an `en`: `{ vi, en }`, `<LocaleText vi en>`. */
async function vietnameseOnly(path) {
  const source = ts.createSourceFile(path, await read(path), ts.ScriptTarget.Latest, true)
  const found = []
  const walk = (node) => {
    if (ts.isTypeNode(node)) return
    const isPair = (ts.isPropertyAssignment(node) || ts.isJsxAttribute(node)) && node.name.getText() === 'vi'
    if (isPair && node.parent.properties.some((other) => other.name?.getText() === 'en')) return
    if (ts.isLiteralExpression(node) || ts.isJsxText(node) || ts.isTemplateHead(node) || ts.isTemplateMiddleOrTemplateTail(node)) {
      if (vietnamese(node.text.replace(NAMES, ''))) found.push(`${path}: ${node.text.trim()}`)
    }
    ts.forEachChild(node, walk)
  }
  walk(source)
  return found
}

test('no component, and no English text, has words in Vietnamese only', async () => {
  const files = [...filesOf('registry:ui'), 'registry/vui/lib/messages.ts', 'registry/vui/lib/locale.tsx']
  assert.deepEqual((await Promise.all(files.map(vietnameseOnly))).flat(), [])
})

test('blocks speak both languages, or are listed as samples', async () => {
  const mixed = []
  for (const path of filesOf('registry:block')) if ((await vietnameseOnly(path)).length) mixed.push(path.split('/').pop().replace('.tsx', ''))
  assert.deepEqual(mixed.sort(), SAMPLES)
})

test('every component and block with words of its own is rendered in English by a test', async () => {
  const tests = (await readdir(new URL('tests/ui/', root))).filter((name) => name.endsWith('.test.tsx'))
  const english = (await Promise.all(tests.map((name) => read(`tests/ui/${name}`)))).filter((source) => source.includes("<VuiProvider locale='en'>")).join('\n')
  const missing = []
  for (const path of [...filesOf('registry:ui'), ...filesOf('registry:block')]) {
    if (/from '@\/registry\/vui\/lib\/(locale|messages)'/.test(await read(path)) && !english.includes(`/${path.replace(/\.tsx$/, '')}'`)) missing.push(path)
  }
  assert.deepEqual(missing, [])
})
