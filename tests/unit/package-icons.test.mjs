// @homielab/vui-icons as people install it: packed as for npm, unpacked beside React in a
// node_modules folder, imported from there. Needs packages/icons/dist/ built (bun run build:icon-package).
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdir, mkdtemp, readdir, readFile, rm, symlink, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { after, before, test } from 'node:test'
import { fileURLToPath, pathToFileURL } from 'node:url'

const root = fileURLToPath(new URL('../..', import.meta.url))
const json = async (file) => JSON.parse(await readFile(path.join(root, file), 'utf8'))
const svgNames = async (folder) => (await readdir(path.join(root, folder))).filter((f) => f.endsWith('.svg')).map((f) => f.replace('.svg', ''))
// Interface icons and Vietnamese life icons share one set of names
const names = [...(await svgNames('src/icons/ui')), ...(await svgNames('src/icons'))]
let dir
let installed
let icons

before(async () => {
  dir = await mkdtemp(path.join(tmpdir(), 'vui-icons-pack-'))
  execFileSync('bun', ['pm', 'pack', '--ignore-scripts', '--quiet', '--destination', dir], { cwd: path.join(root, 'packages/icons') })
  const tarball = (await readdir(dir)).find((f) => f.endsWith('.tgz'))
  installed = path.join(dir, 'node_modules/@homielab/vui-icons')
  await mkdir(installed, { recursive: true })
  execFileSync('tar', ['-xzf', path.join(dir, tarball), '-C', installed, '--strip-components=1'])
  await symlink(path.join(root, 'node_modules/react'), path.join(dir, 'node_modules/react'))
  icons = await import(pathToFileURL(path.join(installed, 'dist/index.js')))
})

after(() => rm(dir, { recursive: true, force: true }))

const pascal = (name) => name.replace(/(?:^|-)(\w)/g, (_, c) => c.toUpperCase())

test('it is released at the version of @homielab/vui', async () => {
  assert.equal((await json('packages/icons/package.json')).version, (await json('package.json')).version)
})

test('every icon has a component, a type and an SVG file; every other name leads to its icon', async () => {
  const types = await readFile(path.join(installed, 'dist/index.d.ts'), 'utf8')
  const svgs = await readdir(path.join(installed, 'dist/svg'))
  assert.equal(new Set(names).size, names.length, 'an interface icon and a life icon share a name')
  assert.deepEqual(svgs.map((f) => f.replace('.svg', '')).sort(), [...names].sort())
  for (const name of names) {
    assert.equal(typeof icons[`${pascal(name)}Icon`], 'function', name)
    assert.equal(icons[pascal(name)], icons[`${pascal(name)}Icon`], name)
  }
  for (const [alias, name] of Object.entries(await json('src/icons/ui-aliases.json'))) {
    assert.ok(icons[alias], alias)
    assert.equal(icons[alias], icons[`${pascal(name)}Icon`], alias)
    assert.equal(icons[`${alias}Icon`], icons[alias], alias)
  }
  for (const name of Object.keys(icons)) assert.match(types, new RegExp(`\\b${name}\\b`), `${name} has no type`)
})

test('an icon sizes itself without CSS, takes svg attributes, and is hidden unless named', () => {
  const props = (given) => icons.Search(given).props
  assert.deepEqual([props({}).width, props({}).stroke, props({})['aria-hidden'], props({}).role], [24, 'currentColor', true, undefined])
  const named = props({ size: 16, color: 'red', label: 'Tìm', className: 'x' })
  assert.deepEqual([named.height, named.stroke, named['aria-label'], named['aria-hidden'], named.role, named.className], [16, 'red', 'Tìm', undefined, 'img', 'x'])
  assert.ok(named.strokeWidth > props({ size: 32 }).strokeWidth, 'small icons get a heavier line')
  assert.equal(props({ size: 16, strokeWidth: 1 }).strokeWidth, 1)
})

test('a bundle holds only the icons it imports', async () => {
  const entry = path.join(dir, 'one.js')
  await writeFile(entry, "import { Trash } from '@homielab/vui-icons'\nconsole.log(Trash)\n")
  const code = execFileSync('bun', ['build', entry, '--external', 'react'], { encoding: 'utf8' })
  assert.match(code, /Trash2Icon/)
  assert.doesNotMatch(code, /SearchIcon/)
})
