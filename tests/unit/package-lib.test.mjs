// The helpers published without React (@homielab/vui/lunar, /vi, /vnd, /vn-id, /vietqr,
// /vn-address): the package is packed as for npm, unpacked into a node_modules folder, and each
// subpath is imported from there by Node and called once. Needs dist/ built.
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdir, mkdtemp, readdir, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { after, before, test } from 'node:test'
import { fileURLToPath } from 'node:url'

import { LIB_ENTRIES } from '../../scripts/build-lib.mjs'

const root = fileURLToPath(new URL('../..', import.meta.url))
const pkg = JSON.parse(await readFile(path.join(root, 'package.json'), 'utf8'))
let dir
let installed

before(async () => {
  dir = await mkdtemp(path.join(tmpdir(), 'vui-pack-'))
  // --ignore-scripts: `prepare` would rebuild dist/ under the other tests
  execFileSync('bun', ['pm', 'pack', '--ignore-scripts', '--quiet', '--destination', dir], { cwd: root })
  const tarball = (await readdir(dir)).find((f) => f.endsWith('.tgz'))
  installed = path.join(dir, 'node_modules', pkg.name)
  await mkdir(installed, { recursive: true })
  execFileSync('tar', ['-xzf', path.join(dir, tarball), '-C', installed, '--strip-components=1'])
})

after(() => rm(dir, { recursive: true, force: true }))

/** Runs a module inside the temp project, so `@homielab/vui/...` resolves like in an app. */
const run = async (name, code) => {
  const file = path.join(dir, name)
  await writeFile(file, code)
  return JSON.parse(execFileSync(process.execPath, [file], { encoding: 'utf8' }))
}

test('every lib module has a subpath export with types, and is in the tarball', async () => {
  const files = await readdir(path.join(installed, 'dist/lib'))
  for (const name of LIB_ENTRIES) {
    assert.deepEqual(pkg.exports[`./${name}`], {
      types: `./dist/lib/${name}.d.ts`,
      default: `./dist/lib/${name}.js`
    })
    assert.ok(files.includes(`${name}.js`), `${name}.js`)
    assert.ok(files.includes(`${name}.d.ts`), `${name}.d.ts`)
  }
})

test('each subpath imports from the packed package and works', async () => {
  const out = await run(
    'use.mjs',
    `import { toLunar } from '${pkg.name}/lunar'
import { boDau } from '${pkg.name}/vi'
import { docSoTienVND } from '${pkg.name}/vnd'
import { parsePhoneVN } from '${pkg.name}/vn-id'
import { vietQRPayload } from '${pkg.name}/vietqr'
import { PROVINCES, loadWards } from '${pkg.name}/vn-address'
console.log(JSON.stringify({
  lunar: toLunar({ year: 2027, month: 2, day: 6 }),
  vi: boDau('Nguyễn Thị Ánh'),
  vnd: docSoTienVND(21),
  phone: parsePhoneVN('0912 345 678')?.international,
  qr: vietQRPayload({ bin: '970415', account: '113366668888' }),
  provinces: PROVINCES.length,
  wards: (await loadWards(PROVINCES[0].code)).length
}))`
  )
  assert.deepEqual([out.lunar.day, out.lunar.month, out.lunar.year], [1, 1, 2027])
  assert.equal(out.vi, 'Nguyen Thi Anh')
  assert.equal(out.vnd, 'Hai mươi mốt đồng')
  assert.equal(out.phone, '+84912345678')
  assert.match(out.qr, /^000201.*970415.*113366668888/)
  assert.ok(out.provinces > 0 && out.wards > 0)
})

test('/vn-address loads no ward file until a province is asked for', async () => {
  // Everything reachable through static imports, the way Node loads the module
  const seen = new Set()
  const visit = async (file) => {
    if (seen.has(file)) return
    seen.add(file)
    const code = await readFile(file, 'utf8')
    for (const [, spec] of code.matchAll(/^\s*(?:import|export)\b[^'"(]*?['"](\.[^'"]+)['"]/gm)) {
      await visit(path.resolve(path.dirname(file), spec))
    }
  }
  await visit(path.join(installed, 'dist/lib/vn-address.js'))
  const names = [...seen].map((f) => path.basename(f))
  assert.ok(names.includes('vn-provinces.js'))
  assert.deepEqual(names.filter((n) => n.startsWith('vn-wards-')), [])

  const provinces = await readFile(path.join(installed, 'dist/lib/vn-provinces.js'), 'utf8')
  const wardFiles = (await readdir(path.join(installed, 'dist/lib'))).filter((f) => /^vn-wards-.*\.js$/.test(f))
  assert.ok(wardFiles.length > 1)
  for (const file of wardFiles) assert.ok(provinces.includes(`import('./${file}')`), file)
})
