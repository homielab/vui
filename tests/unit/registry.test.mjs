// The registry pulls in the CSS it was written for: `shadcn add` installs
// @homielab/vui at this release through the vui-lib helpers every component uses.
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { posix } from 'node:path'
import { test } from 'node:test'

const read = async (path) => JSON.parse(await readFile(new URL(`../../${path}`, import.meta.url), 'utf8'))

test('vui-lib depends on @homielab/vui at the version in package.json', async () => {
  const [{ version }, registry] = await Promise.all([read('package.json'), read('registry/registry.json')])
  const lib = registry.items.find((item) => item.name === 'vui-lib')
  assert.ok(lib.dependencies?.includes(`@homielab/vui@^${version}`), `set vui-lib's dependency to @homielab/vui@^${version}`)
})

// `shadcn add` installs only what an item lists: a missing package breaks the install, an extra
// item installs code nobody imports
test('each registry item lists the packages and items its files import, and no others', async () => {
  const registry = await read('registry/registry.json')
  const owner = new Map()
  for (const item of registry.items) for (const file of item.files ?? []) owner.set(file.path.replace(/\.tsx?$/, ''), item.name)
  const problems = []
  for (const item of registry.items) {
    const packages = new Set()
    const items = new Set()
    for (const file of item.files ?? []) {
      if (!/\.tsx?$/.test(file.path)) continue
      const source = await readFile(new URL(`../../${file.path}`, import.meta.url), 'utf8')
      for (const [, from] of source.matchAll(/^\s*(?:import|export)\s[^'"]*?from\s+'([^']+)'/gm)) {
        if (from.startsWith('@/') || from.startsWith('.')) {
          const path = from.startsWith('.') ? posix.join(posix.dirname(file.path), from) : from.slice(2)
          const name = owner.get(path)
          if (name && name !== item.name) items.add(`@vui/${name}`)
        } else if (!from.startsWith('node:') && from !== 'react' && !from.startsWith('react/') && !from.startsWith('react-dom')) {
          packages.add(from.startsWith('@') ? from.split('/').slice(0, 2).join('/') : from.split('/')[0])
        }
      }
    }
    const listed = new Set((item.dependencies ?? []).map((dep) => dep.replace(/(?<=.)@[^/]*$/, '')))
    for (const name of packages) if (!listed.has(name)) problems.push(`${item.name}: add "${name}" to dependencies`)
    for (const name of items) if (!item.registryDependencies?.includes(name)) problems.push(`${item.name}: add "${name}" to registryDependencies`)
    for (const name of item.registryDependencies ?? []) if (!items.has(name)) problems.push(`${item.name}: "${name}" is not imported`)
  }
  assert.deepEqual(problems, [])
})
