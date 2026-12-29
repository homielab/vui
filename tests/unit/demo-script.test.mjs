import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { test } from 'node:test'
import { createContext, runInContext } from 'node:vm'

import { scopedScript } from '../../site/src/demo-script.mjs'

test('demo scripts on one page can declare the same names', () => {
  const page = createContext({ ran: [] })
  // The last line is a comment: it must not swallow the end of the block
  const demo = (name) => `const fold = '${name}'\nclass Row {}\nfunction wire() { ran.push(fold) }\nwire()\n// done`
  for (const name of ['first', 'second']) runInContext(scopedScript(demo(name)), page)
  assert.deepEqual([...page.ran], ['first', 'second'])
  assert.equal(runInContext('typeof fold', page), 'undefined')
})

test('the preview puts every demo script in its own scope', async () => {
  const preview = await readFile(new URL('../../site/src/components/Preview.astro', import.meta.url), 'utf8')
  const scripts = preview.match(/<script\b[^>]*set:html=\{[^}]*\}/g)
  assert.ok(scripts?.length)
  for (const script of scripts) assert.match(script, /set:html=\{scopedScript\(script\)\}/)
})
