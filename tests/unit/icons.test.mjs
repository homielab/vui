// The two icon sets, Vietnamese life (dist/icons/) and interface (dist/icons/ui/), run
// `bun run build` first: one grid, one stroke, the text colour, and the same list in the
// component and on the docs page.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'

import { VN_ICON_PATHS } from '../../registry/vui/ui/vn-icon-paths.ts'
import { UI_ICONS, iconComponent } from '../../site/src/data/ui-icons.ts'
import { findIcons } from '../../site/src/tools/find-icons.ts'
import { VN_ICON_STORIES } from '../../site/src/data/vn-icons.ts'

const dir = new URL('../../dist/icons/', import.meta.url)
const svgs = (folder) => readdirSync(folder).filter((file) => file.endsWith('.svg')).sort()
const files = svgs(dir)
const names = files.map((file) => file.replace(/\.svg$/, ''))
const uiDir = new URL('ui/', dir)
const uiNames = svgs(uiDir).map((file) => file.replace(/\.svg$/, '')).sort()

/** The drawing of every icon in a folder, after checking that all share one frame. */
function drawings(folder) {
  const found = {}
  const frames = new Set()
  for (const file of svgs(folder)) {
    const svg = readFileSync(new URL(file, folder), 'utf8').trim()
    const [, frame, d] = svg.match(/^(<svg [^>]+>)<path d="([^"]+)"\/><\/svg>$/) ?? []
    assert.ok(d, `${file}: not one <path> with only a d`)
    frames.add(frame)
    found[file.replace(/\.svg$/, '')] = d
  }
  return { found, frames }
}

test('every icon is one path in currentColor on the same grid, with the same stroke', () => {
  const life = drawings(dir)
  const ui = drawings(uiDir)
  assert.ok(names.length > 0 && uiNames.length > 0)
  assert.deepEqual(VN_ICON_PATHS, life.found, 'run bun run build:icons')
  const generated = readFileSync(new URL('../../registry/vui/ui/icons.ts', import.meta.url), 'utf8')
  const components = [...generated.matchAll(/^export const (\w+) = \/\* @__PURE__ \*\/ createIcon\('(\w+)', '([^']+)'\)$/gm)]
  assert.deepEqual(
    components.map(([, name, label, d]) => [name, label, d]),
    Object.entries(ui.found).map(([name, d]) => [iconComponent(name), iconComponent(name), d]),
    'run bun run build:icons'
  )
  const frames = new Set([...life.frames, ...ui.frames])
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

test('every interface icon has its words, and no two share a name or a drawing', () => {
  assert.deepEqual(UI_ICONS.map((icon) => icon.name).sort(), uiNames)
  for (const lang of ['vi', 'en']) {
    const titles = UI_ICONS.map((icon) => icon[lang].split(', ')[0])
    assert.deepEqual(titles.filter((title, i) => titles.indexOf(title) !== i), [], `two icons share a ${lang} title`)
  }
  assert.equal(new Set(Object.values(drawings(uiDir).found)).size, uiNames.length)
})

test('icon search: marks or none, other names, spaces, and no match on the word Icon', () => {
  const names = (query) => findIcons(query).map((icon) => icon.name)
  assert.ok(names('cờ').includes('flag') && !names('cờ').includes('copy'), 'marks typed count')
  assert.deepEqual(names('GIO  HANG'), names('giỏ hàng'))
  assert.ok(names('giỏ hàng').includes('shopping-cart'))
  assert.deepEqual(names('Trash2Icon'), ['trash-2'])
  assert.ok(names('AlertCircle').includes('circle-alert') && names('UserRound').includes('user'))
  assert.equal(names('  ').length, UI_ICONS.length)
  assert.deepEqual(names('zzz'), [])
})
