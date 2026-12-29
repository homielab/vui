// @homielab/vui-react as people install it: packed as for npm, unpacked beside its peers in a
// node_modules folder, then imported, bundled and type-checked from there. Needs dist/ and
// packages/react/dist/ built (bun run build, bun run build:react-package).
import assert from 'node:assert/strict'
import { execFile, execFileSync } from 'node:child_process'
import { mkdir, mkdtemp, readdir, readFile, rm, symlink, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { after, before, test } from 'node:test'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { promisify } from 'node:util'

const run = promisify(execFile)
const root = fileURLToPath(new URL('../..', import.meta.url))
const json = async (file) => JSON.parse(await readFile(path.join(root, file), 'utf8'))
const registry = await json('registry/registry.json')
const components = registry.items.filter((item) => item.type === 'registry:ui').map((item) => item.name)
let dir
let installed

/** What `import * as x from spec` gives an app that installed the package. */
async function load(spec) {
  const file = path.join(dir, `${spec.replace(/\W/g, '_')}.mjs`)
  await writeFile(file, `export * from '${spec}'\n`)
  return import(pathToFileURL(file))
}

before(async () => {
  dir = await mkdtemp(path.join(tmpdir(), 'vui-react-pack-'))
  execFileSync('bun', ['pm', 'pack', '--ignore-scripts', '--quiet', '--destination', dir], { cwd: path.join(root, 'packages/react') })
  const tarball = (await readdir(dir)).find((f) => f.endsWith('.tgz'))
  const modules = path.join(dir, 'node_modules')
  installed = path.join(modules, '@homielab/vui-react')
  await mkdir(installed, { recursive: true })
  await mkdir(path.join(modules, '@types'))
  await mkdir(path.join(modules, '@base-ui'))
  execFileSync('tar', ['-xzf', path.join(dir, tarball), '-C', installed, '--strip-components=1'])
  await symlink(root, path.join(modules, '@homielab/vui'))
  for (const name of ['react', 'react-dom', '@base-ui/react', '@types/react', '@types/react-dom']) {
    await symlink(path.join(root, 'node_modules', name), path.join(modules, name))
  }
  await writeFile(path.join(dir, 'package.json'), '{ "type": "module" }')
})

after(() => rm(dir, { recursive: true, force: true }))

test('it is released with @homielab/vui, at its version', async () => {
  const [{ version }, own] = await Promise.all([json('package.json'), json('packages/react/package.json')])
  assert.equal(own.version, version)
  assert.equal(own.peerDependencies['@homielab/vui'], `^${version}`)
})

test('every component of the registry is exported, by its own path and from the root', async () => {
  const all = await load('@homielab/vui-react')
  for (const name of components) {
    const own = Object.entries(await load(`@homielab/vui-react/${name}`))
    assert.ok(own.length, `${name} exports nothing`)
    for (const [key, value] of own) assert.equal(all[key], value, `${name}: ${key} is not exported from the root`)
  }
  for (const name of ['VuiProvider', 'useVuiLocale', 'buttonProps', 'cx', 'SearchIcon']) assert.ok(all[name], name)
})

test("'use client' stays on the files that have it, and only there", async () => {
  const directive = /^(?:\s|\/\/.*\n|\/\*[\s\S]*?\*\/)*['"]use client['"]/
  for (const folder of ['ui', 'lib']) {
    for (const file of (await readdir(path.join(installed, 'dist', folder))).filter((f) => f.endsWith('.js'))) {
      const name = file.replace('.js', '')
      const source = await readFile(path.join(root, `registry/vui/${folder}/${name}.tsx`), 'utf8').catch(() =>
        readFile(path.join(root, `registry/vui/${folder}/${name}.ts`), 'utf8')
      )
      const code = await readFile(path.join(installed, 'dist', folder, file), 'utf8')
      assert.equal(directive.test(code), directive.test(source), `${folder}/${file}`)
    }
  }
  assert.doesNotMatch(await readFile(path.join(installed, 'dist/index.js'), 'utf8'), /use client/)
})

test('helpers of @homielab/vui are imported from it, not packed again', async () => {
  const files = await readdir(path.join(installed, 'dist'), { recursive: true })
  assert.deepEqual(files.filter((f) => /lib\/(lunar|vi|vnd|vn-.*|vietqr)\./.test(f)), [])
  assert.match(await readFile(path.join(installed, 'dist/ui/address-select.js'), 'utf8'), /from '@homielab\/vui\/vn-address'/)
})

test('an app type-checks with it, and its bundle holds only what it imports', async () => {
  const app = path.join(dir, 'app.tsx')
  await writeFile(
    app,
    `import { Button, Dialog, DialogContent, DialogTitle, DialogTrigger, VuiProvider } from '@homielab/vui-react'
import { Button as Same } from '@homielab/vui-react/button'

export const App = () => (
  <VuiProvider locale='en'>
    <Dialog>
      <DialogTrigger render={<Button variant='secondary'>Open</Button>} />
      <DialogContent><DialogTitle>Title</DialogTitle><Same>OK</Same></DialogContent>
    </Dialog>
    {/* @ts-expect-error the types are real: there is no such variant */}
    <Button variant='nope'>No</Button>
  </VuiProvider>
)
`
  )
  const compiler = { target: 'ES2022', lib: ['ES2022', 'DOM', 'DOM.Iterable'], module: 'ESNext', moduleResolution: 'Bundler', jsx: 'react-jsx', strict: true, noEmit: true, skipLibCheck: true, types: [] }
  await writeFile(path.join(dir, 'tsconfig.json'), JSON.stringify({ compilerOptions: compiler, files: ['app.tsx'] }))
  const [, bundle] = await Promise.all([
    run(path.join(root, 'node_modules/.bin/tsc'), ['-p', dir]).catch((error) => assert.fail(error.stdout || error.message)),
    run('bun', ['build', app, '--external', 'react', '--external', 'react-dom', '--external', '@base-ui/react'], { maxBuffer: 1e8 })
  ])
  assert.match(bundle.stdout, /vui-dialog/)
  assert.doesNotMatch(bundle.stdout, /vui-calendar|vui-tree|SearchIcon/)
})
