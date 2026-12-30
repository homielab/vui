import assert from 'node:assert/strict'
import { test } from 'node:test'

import { originPhoto, pageMarkdown, skillMarkdown, toMarkdown } from '../../site/src/llms.mjs'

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

test('a page as Markdown links to the Markdown copies of other pages', () => {
  const entry = { id: 'en/x', data: { title: 'X' }, body: '[a](/en/react/#install) [b](/r/button.json) [c](https://other.dev/en/x/)' }
  const out = pageMarkdown(entry, new URL('https://vui.test'))
  assert.match(out, /\[a\]\(https:\/\/vui\.test\/en\/react\.md#install\)/)
  assert.match(out, /\[b\]\(https:\/\/vui\.test\/r\/button\.json\)/)
  assert.match(out, /\[c\]\(https:\/\/other\.dev\/en\/x\/\)/)
})

test('the skill on the web names its reference files by full address', () => {
  const out = skillMarkdown('read `references/tokens.md`, [Lotus](components.md#lotus)', new URL('https://vui.test'))
  assert.equal(out, 'read https://vui.test/skill/references/tokens.md, [Lotus](https://vui.test/skill/references/components.md#lotus)')
})

test('a photo keeps the quotes in its text, and reads each attribute by its whole name', () => {
  const out = originPhoto(`src="/a.webp" data-alt="no" alt='A sign: "Chợ quê", by day' credit="Lan's photo"`)
  assert.equal(out, `![A sign: "Chợ quê", by day](/a.webp)\n\nLan's photo`)
})
