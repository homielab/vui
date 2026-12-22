// Gives each built docs page only the component CSS it uses. Runs after
// `astro build`: the site's own stylesheet carries tokens.css, not every
// component (astro.config.mjs), and this adds one hashed stylesheet per set of
// components, read from the `vui-*` classes in the page's HTML and in the
// scripts it loads (React demos render some classes only when opened).
//
// A class belongs to the component files whose selectors start with it
// (`.vui-btn:hover` → button.css; `.vui-dialog .vui-btn` → dialog.css), so a
// file comes in only when its own elements are on the page, with the files it
// @imports. Files keep the order they have in components.css.
import { createHash } from 'node:crypto'
import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'

// The repo's own build, as astro.config.mjs uses (not the copy in node_modules)
const componentsDir = path.resolve(import.meta.dirname, '../../dist/components')
const dist = path.resolve(import.meta.dirname, '../dist')
const astro = path.join(dist, '_astro')

// Component files: their @imports, inner CSS and the classes they own
const files = {}
for (const f of readdirSync(componentsDir).filter((f) => f.endsWith('.css')).sort()) {
  const text = readFileSync(path.join(componentsDir, f), 'utf8')
  const name = f.slice(0, -4)
  const requires = [...text.matchAll(/^@import '\.\/([^']+)\.css';$/gm)].map((m) => m[1])
  const css = text.replace(/^\/\*![^\n]*\n/, '').replace(/^@layer vui\.base, vui\.components;\n/m, '').replace(/^@import [^\n]*\n/gm, '')
  const owns = new Set()
  for (const [, prelude] of css.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/([^{};]+)\{/g)) {
    if (prelude.trim().startsWith('@')) continue
    for (const selector of prelude.split(',')) {
      const first = selector.match(/\.(vui-[a-z0-9-]+)/)
      if (first) owns.add(first[1])
    }
  }
  files[name] = { requires, css, owns }
}

// The order of components.css: what a file needs comes first
const order = []
const visit = (name) => {
  if (order.includes(name)) return
  for (const dep of files[name].requires) visit(dep)
  order.push(name)
}
Object.keys(files).forEach(visit)

const owners = new Map()
for (const [name, { owns }] of Object.entries(files)) {
  for (const cls of owns) owners.set(cls, [...(owners.get(cls) ?? []), name])
}

// Scripts a page loads, with their imports
const scriptCache = new Map()
const scriptClasses = (url, seen) => {
  if (seen.has(url)) return []
  seen.add(url)
  if (!scriptCache.has(url)) {
    const text = readFileSync(path.join(dist, url), 'utf8')
    const deps = [...text.matchAll(/["'`](\.{1,2}\/[^"'`]+?\.js)["'`]/g)].map((m) => path.posix.join(path.posix.dirname(url), m[1]))
    scriptCache.set(url, { classes: classesIn(text), deps })
  }
  const { classes, deps } = scriptCache.get(url)
  return [...classes, ...deps.flatMap((d) => scriptClasses(d, seen))]
}

// `vui-` names not preceded by a dash (so not custom properties); a name
// ending in "-" is the start of one built at run time (`vui-motif-${name}`)
function classesIn(text) {
  return new Set([...text.matchAll(/(?<![\w-])vui-[a-z0-9-]+/g)].map((m) => m[0]))
}

function filesFor(names) {
  const picked = new Set()
  const add = (name) => {
    if (picked.has(name)) return
    picked.add(name)
    files[name].requires.forEach(add)
  }
  for (const n of names) {
    if (n.endsWith('-')) {
      for (const [cls, fs] of owners) if (cls.startsWith(n)) fs.forEach(add)
    } else owners.get(n)?.forEach(add)
  }
  return order.filter((n) => picked.has(n))
}

const pages = []
const walk = (dir) => {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name)
    if (e.isDirectory() && !['_astro', 'pagefind'].includes(e.name)) walk(p)
    else if (e.name.endsWith('.html')) pages.push(p)
  }
}
walk(dist)

// Every stylesheet goes in <head>, so the page first paints with all its styles.
// Expressive Code links its own next to the first code block, in <body>: what
// is above it would paint before the styles arrive.
const STYLESHEET = /<link rel="stylesheet" href="\/_astro\/[^>]*>/g
const headStyles = (page, html, link) => {
  const at = html.indexOf('</head>')
  if (at < 0) throw new Error(`page-css: no </head> in ${page}`)
  const head = html.slice(0, at)
  const body = html.slice(at)
  const moved = [...new Set(body.match(STYLESHEET))].filter((l) => !head.includes(l))
  return head + moved.join('') + link + body.replace(STYLESHEET, '')
}

const written = new Map()
let total = 0
for (const page of pages) {
  const html = readFileSync(page, 'utf8')
  const names = new Set(classesIn(html))
  const urls = [...html.matchAll(/(?:src|component-url|renderer-url|before-hydration-url)="(\/_astro\/[^"]+\.js)"|(?:import|from)\s*["'](\/_astro\/[^"']+\.js)["']/g)].map((m) => m[1] ?? m[2])
  const seen = new Set()
  for (const url of urls) for (const n of scriptClasses(url, seen)) names.add(n)
  const used = filesFor(names)
  if (used.length === 0) {
    writeFileSync(page, headStyles(page, html, ''))
    continue
  }
  const key = used.join(' ')
  if (!written.has(key)) {
    // Each file's CSS is already wrapped in @layer vui.components
    const css = `@layer vui.base, vui.components;\n${used.map((n) => files[n].css.trim()).join('\n')}\n`
    const file = `vui.${createHash('sha256').update(css).digest('base64url').slice(0, 10)}.css`
    writeFileSync(path.join(astro, file), css)
    written.set(key, file)
  }
  const link = `<link rel="stylesheet" href="/_astro/${written.get(key)}">`
  writeFileSync(page, headStyles(page, html, link))
  total += used.length
}
console.log(`page-css: ${pages.length} pages, ${written.size} stylesheets, ${(total / pages.length).toFixed(1)} component files per page on average`)
