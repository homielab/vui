// The Vietnamese life icons (dist/icons/, run `bun run build` first): one grid, one
// stroke, the text colour, and the same list in the component and on the docs page.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'

import { VN_ICON_PATHS } from '../../registry/vui/ui/vn-icon-paths.ts'
import { VN_ICON_STORIES } from '../../site/src/data/vn-icons.ts'

const dir = new URL('../../dist/icons/', import.meta.url)
const files = readdirSync(dir).sort()
const names = files.map((file) => file.replace(/\.svg$/, ''))

test('every icon is one path in currentColor on the same grid, with the same stroke', () => {
  assert.ok(files.length > 0)
  const frames = new Set()
  for (const file of files) {
    const svg = readFileSync(new URL(file, dir), 'utf8').trim()
    const [, frame, d] = svg.match(/^(<svg [^>]+>)<path d="([^"]+)"\/><\/svg>$/) ?? []
    assert.ok(d, `${file}: not one <path> with only a d`)
    frames.add(frame)
    assert.equal(VN_ICON_PATHS[file.replace(/\.svg$/, '')], d, `${file}: run bun run build:icons`)
  }
  assert.equal(frames.size, 1, 'icons differ in viewBox, stroke or colour')
  const [frame] = frames
  assert.match(frame, / viewBox="0 0 24 24"/)
  assert.deepEqual([...frame.matchAll(/ (?:fill|stroke|color)="([^"]+)"/g)].map((m) => m[1]).sort(), ['currentColor', 'none'])
  // Chrome's PDF print drops transformed shapes
  assert.doesNotMatch(frame, /transform/)
})

test('names and titles are unique, and every icon has its story', () => {
  assert.deepEqual(VN_ICON_STORIES.map((icon) => icon.name).sort(), names)
  assert.deepEqual(Object.keys(VN_ICON_PATHS).sort(), names)
  for (const lang of ['vi', 'en']) {
    assert.equal(new Set(VN_ICON_STORIES.map((icon) => icon[lang][0])).size, names.length)
  }
  assert.equal(new Set(Object.values(VN_ICON_PATHS)).size, names.length, 'two icons share a drawing')
})
