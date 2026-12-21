import assert from 'node:assert/strict'
import { test } from 'node:test'

import { toMarkdown } from '../../site/src/llms.mjs'

test('drops MDX export blocks and keeps fenced export examples', () => {
  const mdx = [
    'import Preview from "../components/Preview.astro"',
    '',
    'export const wire = `for (const el of document.querySelectorAll(".x")) {',
    '  el.dataset.wired = ""',
    '}`',
    '',
    'export const list = [',
    '  ["a", "b"],',
    ']',
    '',
    'export const computed = `<ul>${list.map(([k]) => `<li>${k}</li>`).join("")}</ul>`',
    '',
    'Intro paragraph.',
    '',
    '```tsx',
    'export function Example() { return <div /> }',
    '```'
  ].join('\n')

  const out = toMarkdown(mdx)
  assert.doesNotMatch(out, /export const/)
  assert.doesNotMatch(out, /dataset\.wired/)
  assert.match(out, /Intro paragraph\./)
  assert.match(out, /export function Example\(\)/)
})

test('resolves <Preview code={name} /> from plain template exports and vars, drops interpolated ones', () => {
  const mdx = [
    'export const sample = `<div class="vui-card">',
    '  <p>Xin chào</p>',
    '</div>`',
    '',
    'export const dyn = `<p>${1 + 1}</p>`',
    '',
    '<Preview wide code={sample} />',
    '',
    '<Preview wide code={dyn} />',
    '',
    '<Preview wide stack code={external} />'
  ].join('\n')

  const out = toMarkdown(mdx, {}, undefined, { external: '<section>From module</section>' })
  assert.equal(
    out,
    [
      '```html',
      '<div class="vui-card">',
      '  <p>Xin chào</p>',
      '</div>',
      '```',
      '',
      '```html',
      '<section>From module</section>',
      '```'
    ].join('\n')
  )
})

test('one-line <ReactDemo> invokes the component handler like the multi-line form', () => {
  const mdx = '<ReactDemo name="resizable"><ResizableDemo client:visible /></ReactDemo>'
  const calls = []
  const out = toMarkdown(mdx, {
    ReactDemo: (props) => {
      calls.push(props.trim())
      return '```tsx\nexport default function Demo() {}\n```'
    }
  })
  assert.deepEqual(calls, ['name="resizable"'])
  assert.equal(out, '```tsx\nexport default function Demo() {}\n```')
})
