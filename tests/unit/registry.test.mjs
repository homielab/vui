// The registry pulls in the CSS it was written for: `shadcn add` installs
// @homielab/vui at this release through the vui-lib helpers every component uses.
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { test } from 'node:test'

const read = async (path) => JSON.parse(await readFile(new URL(`../../${path}`, import.meta.url), 'utf8'))

test('vui-lib depends on @homielab/vui at the version in package.json', async () => {
  const [{ version }, registry] = await Promise.all([read('package.json'), read('registry/registry.json')])
  const lib = registry.items.find((item) => item.name === 'vui-lib')
  assert.ok(lib.dependencies?.includes(`@homielab/vui@^${version}`), `set vui-lib's dependency to @homielab/vui@^${version}`)
})
