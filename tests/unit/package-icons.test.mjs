// @homielab/vui-icons as people install it: packed as for npm, unpacked beside React in a
// node_modules folder, imported from there. Needs packages/icons/dist/ built (bun run build:icon-package).
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdir, mkdtemp, readdir, readFile, rm, symlink, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { after, before, test } from 'node:test'
import { fileURLToPath, pathToFileURL } from 'node:url'

import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'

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
  for (const name of ['react', 'react-dom', 'scheduler', 'csstype']) await symlink(path.join(root, 'node_modules', name), path.join(dir, 'node_modules', name))
  await mkdir(path.join(dir, 'node_modules/@types'))
  await symlink(path.join(root, 'node_modules/@types/react'), path.join(dir, 'node_modules/@types/react'))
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
    assert.ok(icons[`${pascal(name)}Icon`]?.displayName, name)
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
  const svg = (props, ...children) => {
    const html = renderToStaticMarkup(createElement(icons.Search, props, ...children))
    return Object.fromEntries([...html.match(/^<svg[^>]*>/)[0].matchAll(/ ([\w-]+)="([^"]*)"/g)].map(([, name, value]) => [name, value]))
  }
  const bare = svg({})
  assert.deepEqual([bare.width, bare.stroke, bare['aria-hidden'], bare.role], ['24', 'currentColor', 'true', undefined])
  const named = svg({ size: 16, color: 'red', label: 'Tìm', className: 'x' })
  assert.deepEqual([named.height, named.stroke, named['aria-label'], named['aria-hidden'], named.role, named.class], ['16', 'red', 'Tìm', undefined, 'img', 'x'])
  assert.ok(Number(named['stroke-width']) > Number(svg({ size: 32 })['stroke-width']), 'small icons get a heavier line')
  assert.equal(svg({ size: 16, strokeWidth: 1 })['stroke-width'], '1')
  assert.equal(svg({ size: 48, strokeWidth: 2, absoluteStrokeWidth: true })['stroke-width'], '1')
  // Anything that gives the icon a meaning keeps it readable
  for (const html of [svg({ role: 'img' }), svg({ title: 'Tìm' }), svg({ 'aria-label': 'Tìm' }), svg({}, createElement('title', null, 'Tìm'))]) {
    assert.equal(html['aria-hidden'], undefined)
  }
})

test('an icon passes its ref on, in React 18 too', () => {
  assert.equal(icons.Search.$$typeof, Symbol.for('react.forward_ref'))
})

test('the types hold up in an app', async () => {
  const file = path.join(dir, 'app.tsx')
  await writeFile(
    file,
    `import { useRef, type ComponentType, type SVGProps } from 'react'
import { Home, Search, SearchIcon, createIcon, type LucideIcon, type LucideProps } from '@homielab/vui-icons'
export const all: Record<string, LucideIcon> = { Home, Own: createIcon('Own', 'M5 5h14') }
export const generic: ComponentType<{ className?: string }> = Search
export const svg: ComponentType<SVGProps<SVGSVGElement>> = SearchIcon
const props: LucideProps = { size: '1em', strokeWidth: 2 }
export function App() {
  const ref = useRef<SVGSVGElement>(null)
  return <Home ref={ref} {...props} onClick={() => {}} />
}
// @ts-expect-error a size is a number or a string
export const wrong = <Home size={{}} />
`
  )
  const flags = ['--noEmit', '--strict', '--jsx', 'react-jsx', '--target', 'es2022', '--module', 'nodenext', '--types', 'react']
  execFileSync(path.join(root, 'node_modules/.bin/tsc'), [...flags, file], { cwd: dir, encoding: 'utf8', stdio: 'pipe' })
})

test('the docs only point to names that exist', async () => {
  for (const page of ['components/icon.mdx', 'en/components/icon.mdx']) {
    const text = await readFile(path.join(root, 'site/src/content/docs', page), 'utf8')
    const lines = [...text.matchAll(/^- (`.+`) → `(\w+)`$/gm)]
    assert.ok(lines.length > 0, page)
    for (const [, from, to] of lines) {
      for (const [, name] of from.matchAll(/`(\w+)`/g)) assert.ok(icons[name] && icons[name] === icons[to], `${page}: ${name} → ${to}`)
    }
  }
})

test('a bundle holds only the icons it imports', async () => {
  const entry = path.join(dir, 'one.js')
  await writeFile(entry, "import { Trash } from '@homielab/vui-icons'\nconsole.log(Trash)\n")
  const code = execFileSync('bun', ['build', entry, '--external', 'react'], { encoding: 'utf8' })
  assert.match(code, /Trash2Icon/)
  assert.doesNotMatch(code, /SearchIcon/)
})
