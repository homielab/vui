// frame.css of @homielab/vui-admin through Tailwind CSS v4, which writes a file again each time
// another one imports it: what a component changes about a shared class must still hold.
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'
import { compile } from 'tailwindcss'

import { parseCss, specificity } from './css-rules.mjs'

const root = fileURLToPath(new URL('../../', import.meta.url))
const file = (id, base) =>
  id === 'tailwindcss'
    ? fileURLToPath(import.meta.resolve('tailwindcss/index.css'))
    : id === '@homielab/vui-admin/frame.css'
      ? path.join(root, 'packages/admin/dist/frame.css')
      : id.startsWith('@homielab/vui/')
        ? path.join(root, 'dist', id.slice('@homielab/vui/'.length))
        : path.resolve(base, id)

test('the menu button of the frame stays hidden on wide screens, however often button.css comes again', async () => {
  const entry = `@layer theme, base, vui, components, utilities;
@import 'tailwindcss';
@import '@homielab/vui/tokens.css';
@import '@homielab/vui-admin/frame.css';
@import '@homielab/vui/components/file-input.css';`
  const compiler = await compile(entry, {
    base: root,
    loadStylesheet: async (id, base) => {
      const at = file(id, base)
      return {
        path: at,
        base: path.dirname(at),
        content: await readFile(at, 'utf8')
      }
    }
  })
  const { entries } = parseCss(compiler.build([]))
  // What decides `display` of <button class="vui-btn vui-navbar-toggle"> outside the narrow bar
  const deciding = entries
    .filter(
      ({ sel, ctx }) =>
        /^(\.vui-(btn|navbar-toggle))+$/.test(sel) &&
        !ctx.includes('@container')
    )
    .flatMap(({ sel, decls }, i) =>
      decls
        .filter((d) => d.startsWith('display:'))
        .map((d) => ({ d, weight: specificity(sel)[1], i }))
    )
  assert.ok(
    deciding.filter(({ d }) => d === 'display:inline-flex').length > 1,
    'button.css comes more than once'
  )
  assert.equal(
    deciding.sort((a, b) => a.weight - b.weight || a.i - b.i).at(-1).d,
    'display:none'
  )
})
