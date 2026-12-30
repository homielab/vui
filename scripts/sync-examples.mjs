// Copies the registry components the starter projects in examples/ use, so they
// match the current registry. Each file in an example's components/ui/ and lib/
// is replaced by its registry source, with the imports rewritten the way
// `shadcn add` writes them (@/registry/vui/ui/x → @/components/ui/x, files of
// type registry:lib → @/lib/x) and 'use client' dropped when components.json
// says rsc: false. Local files a component newly imports are copied too.
// examples/html loads the CSS from a CDN: the version being released and the hash of each file,
// from dist/, so a changed file is refused by the browser.
// Run before each release, after the build: `bun run sync:examples`; `--check` only reports.
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { existsSync } from 'node:fs'
import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../', import.meta.url))
const check = process.argv.includes('--check')
const registry = JSON.parse(await readFile(path.join(root, 'registry/registry.json'), 'utf8'))

// Registry source (path without extension, e.g. registry/vui/ui/lotus-paths) → where it lands in a project
const targets = new Map()
for (const item of registry.items) {
  for (const file of item.files ?? []) {
    const key = file.path.replace(/\.tsx?$/, '')
    if (targets.has(key)) continue
    const dir = file.type === 'registry:lib' ? 'lib' : file.type === 'registry:ui' ? 'components/ui' : 'components'
    targets.set(key, { source: file.path, target: `${dir}/${path.basename(file.path)}` })
  }
}
const byTarget = new Map([...targets.values()].map((t) => [t.target, t]))

const IMPORT = /(from\s+|import\s*\(\s*|import\s+)'([^']+)'/g

function transform(code, rsc) {
  code = code.replace(IMPORT, (all, lead, spec) => {
    if (!spec.startsWith('@/registry/')) return all
    const t = targets.get(spec.slice(2))
    if (!t) throw new Error(`no registry file for ${spec}`)
    return `${lead}'@/${t.target.replace(/\.tsx?$/, '')}'`
  })
  if (!rsc) code = code.replace(/^'use client'\n+/, '')
  return code
}

const packageName = (spec) => spec.split('/').slice(0, spec.startsWith('@') ? 2 : 1).join('/')

let failed = false
for (const name of (await readdir(path.join(root, 'examples'))).sort()) {
  const dir = path.join(root, 'examples', name)
  if (!existsSync(path.join(dir, 'components.json'))) continue
  const { rsc } = JSON.parse(await readFile(path.join(dir, 'components.json'), 'utf8'))
  const base = existsSync(path.join(dir, 'src')) ? path.join(dir, 'src') : dir
  const pkg = JSON.parse(await readFile(path.join(dir, 'package.json'), 'utf8'))
  const deps = new Set(Object.keys({ ...pkg.dependencies, ...pkg.devDependencies }))

  const queue = []
  for (const sub of ['components/ui', 'lib']) {
    if (!existsSync(path.join(base, sub))) continue
    for (const file of await readdir(path.join(base, sub))) {
      const t = byTarget.get(`${sub}/${file}`)
      if (t) queue.push(t)
      else console.warn(`${name}: ${sub}/${file} is not in the registry, left as it is`)
    }
  }

  const done = new Set()
  let changed = 0
  while (queue.length) {
    const t = queue.shift()
    if (done.has(t.target)) continue
    done.add(t.target)
    const code = transform(await readFile(path.join(root, t.source), 'utf8'), rsc)
    for (const [, , spec] of code.matchAll(IMPORT)) {
      if (spec.startsWith('@/')) {
        const next = [...targets.values()].find((x) => x.target.replace(/\.tsx?$/, '') === spec.slice(2))
        if (next) queue.push(next)
      } else if (!spec.startsWith('.') && !spec.startsWith('node:') && !deps.has(packageName(spec))) {
        console.error(`${name}: ${t.target} imports ${packageName(spec)}, missing from package.json`)
        failed = true
      }
    }
    const out = path.join(base, t.target)
    const old = existsSync(out) ? await readFile(out, 'utf8') : null
    if (old === code) continue
    changed++
    console.log(`${name}: ${old === null ? 'new' : 'updated'} ${path.relative(dir, out)}`)
    if (!check) {
      await mkdir(path.dirname(out), { recursive: true })
      await writeFile(out, code)
    }
  }
  if (check && changed) failed = true
  console.log(`${name}: ${done.size} files, ${changed} ${check ? 'out of date' : 'changed'}`)
}

// Once a version is tagged its files on the CDN are fixed, while dist/ moves on: then only the version is compared.
// So too in a clone without tags (CI on main), which cannot tell.
const { version } = JSON.parse(await readFile(path.join(root, 'package.json'), 'utf8'))
const git = (...args) => execFileSync('git', args, { cwd: root, encoding: 'utf8' }).trim()
const tags = git('tag', '--list', 'v*').split('\n')
const atHead = git('tag', '--points-at', 'HEAD').split('\n')
const released = (tags[0] === '' || tags.includes(`v${version}`)) && !atHead.includes(`v${version}`)
const page = path.join(root, 'examples/html/index.html')
const html = await readFile(page, 'utf8')
const CDN = /@homielab\/vui@([\d.]+)\/(dist\/[\w.]+)"(\s+)integrity="[^"]*"/g
const links = [...html.matchAll(CDN)]
if (links.length === 0) throw new Error('examples/html: no link to @homielab/vui with an integrity')
if (!released || links.some(([, used]) => used !== version)) {
  const hashes = new Map()
  for (const [, , file] of links) hashes.set(file, createHash('sha384').update(await readFile(path.join(root, file))).digest('base64'))
  const next = html.replace(CDN, (_, used, file, space) => `@homielab/vui@${version}/${file}"${space}integrity="sha384-${hashes.get(file)}"`)
  console.log(`html: ${next === html ? 'up to date' : check ? 'out of date' : 'updated'}`)
  if (next !== html && check) failed = true
  if (next !== html && !check) await writeFile(page, next)
}
if (failed) process.exit(1)
