// Checks the built site (dist/) for search engines: every page has a unique
// <title> and description (50–160 characters), valid JSON-LD (src/seo.mjs;
// WebApplication on the tool pages),
// and is in the sitemap with both languages linked by hreflang.
// Run after `bun run build`: `bun run check:seo`.
import { readdirSync, readFileSync } from 'node:fs'
import { join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'

import { isTool, jsonLdProblems } from '../src/seo.mjs'

const dist = fileURLToPath(new URL('../dist/', import.meta.url))
const SITE = 'https://vui.homielab.com'
const problems = []
const seen = { title: new Map(), description: new Map() }
const decode = (s) => s.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>')

const pages = []
const walk = (dir) => {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name)
    if (e.isDirectory() && !['_astro', 'pagefind'].includes(e.name)) walk(p)
    else if (e.name === 'index.html') pages.push(p)
  }
}
walk(dist)

let jsonLdCount = 0
for (const file of pages) {
  const html = readFileSync(file, 'utf8')
  const url = `${SITE}/${relative(dist, file).replace(/index\.html$/, '')}`
  const title = decode(html.match(/<title>([^<]*)<\/title>/)?.[1] ?? '')
  const description = decode(html.match(/<meta name="description" content="([^"]*)"/)?.[1] ?? '')
  if (!title) problems.push(`${url}: no <title>`)
  if (description.length < 50 || description.length > 160) problems.push(`${url}: description is ${description.length} characters`)
  for (const [key, value] of [['title', title], ['description', description]]) {
    if (seen[key].has(value)) problems.push(`${url}: same ${key} as ${seen[key].get(value)}`)
    else seen[key].set(value, url)
  }
  const blocks = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)]
  if (blocks.length === 0) problems.push(`${url}: no JSON-LD`)
  for (const [, raw] of blocks) {
    jsonLdCount++
    let node
    try {
      node = JSON.parse(raw)
    } catch (e) {
      problems.push(`${url}: JSON-LD does not parse (${e.message})`)
      continue
    }
    for (const p of jsonLdProblems(node)) problems.push(`${url}: ${p}`)
    if (['TechArticle', 'WebApplication'].includes(node['@type']) && node.url !== url) problems.push(`${url}: ${node['@type']}.url is ${node.url}`)
  }
  // A tool page is a WebApplication, every other page but the home pages a TechArticle
  const id = relative(dist, file).replace(/\/?index\.html$/, '')
  const types = blocks.map(([, raw]) => raw.match(/"@type":"(\w+)"/)?.[1])
  if (isTool(id) !== types.includes('WebApplication')) problems.push(`${url}: ${isTool(id) ? 'a tool page without WebApplication' : 'WebApplication on a page that is not a tool'}`)
}

// Sitemap: every page, each with a vi and an en alternate
const sitemap = readFileSync(join(dist, 'sitemap-0.xml'), 'utf8')
const urls = new Map([...sitemap.matchAll(/<url><loc>([^<]+)<\/loc>(.*?)<\/url>/g)].map(([, loc, rest]) => [loc, rest]))
for (const file of pages) {
  const url = `${SITE}/${relative(dist, file).replace(/index\.html$/, '')}`
  const rest = urls.get(url)
  if (rest === undefined) problems.push(`${url}: not in the sitemap`)
  else if (!/hreflang="vi"/.test(rest) || !/hreflang="en"/.test(rest)) problems.push(`${url}: sitemap entry lacks hreflang vi + en`)
}

console.log(`${pages.length} pages, ${jsonLdCount} JSON-LD blocks, ${urls.size} sitemap URLs`)
if (problems.length) {
  console.error(problems.join('\n'))
  process.exit(1)
}
console.log('SEO check passed')
