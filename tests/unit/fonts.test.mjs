import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'

const root = new URL('../../', import.meta.url)

test('the interface font is Vietnam UI Sans, then Be Vietnam Pro for projects that still load it', () => {
  const { font } = JSON.parse(readFileSync(new URL('src/tokens/primitive.json', root), 'utf8'))
  assert.deepEqual(font.family.sans.$value.slice(0, 2), ['Vietnam UI Sans', 'Be Vietnam Pro'])
})
