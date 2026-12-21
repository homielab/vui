// Docs pages for search engines: titles, descriptions, JSON-LD and the
// Related table. The built site is checked by `bun run --cwd site check:seo`.
import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { test } from 'node:test'

import { COMPONENTS, RELATED } from '../../site/src/navigation.mjs'
import { NAV } from '../../site/src/navigation.mjs'
import { isTool, jsonLd, jsonLdProblems, pageTitle } from '../../site/src/seo.mjs'

const root = new URL('../../site/src/content/docs/', import.meta.url).pathname
const files = readdirSync(root, { recursive: true }).filter((f) => f.endsWith('.mdx'))
const pages = files.map((f) => {
  const text = readFileSync(join(root, f), 'utf8')
  const fm = text.match(/^---\n([\s\S]*?)\n---/)?.[1] ?? ''
  const field = (re) => fm.match(re)?.[1]?.replace(/^"|"$/g, '') ?? ''
  const id = f.replace(/\.mdx$/, '').replace(/(^|\/)index$/, '$1').replace(/\/$/, '') || 'index'
  const lang = id === 'en' || id.startsWith('en/') ? 'en' : 'vi'
  const title = field(/^title: (.*)$/m)
  const head = field(/^ {4}content: (.*)$/m)
  return { id, lang, title, description: field(/^description: (.*)$/m), htmlTitle: head || pageTitle(id, title, lang) }
})

test('every docs page has a description of 50–160 characters', () => {
  const bad = pages.filter((p) => p.description.length < 50 || p.description.length > 160).map((p) => `${p.id} (${p.description.length})`)
  assert.deepEqual(bad, [])
})

test('no two docs pages share a <title> or a description', () => {
  for (const key of ['htmlTitle', 'description']) {
    const seen = new Map()
    const dupes = []
    for (const p of pages) {
      if (seen.has(p[key])) dupes.push(`${p.id} = ${seen.get(p[key])}`)
      seen.set(p[key], p.id)
    }
    assert.deepEqual(dupes, [], key)
  }
})

test('JSON-LD of the home page and of a docs page is valid', () => {
  const site = 'https://vui.homielab.com'
  const image = `${site}/og/index.png`
  for (const [id, lang] of [['index', 'vi'], ['en', 'en'], ['colors', 'vi'], ['en/components/button', 'en'], ['tools/vietqr', 'vi'], ['en/tools/vietqr', 'en']]) {
    const nodes = jsonLd({ id, title: 'Title', description: 'Description', lang, site, image })
    assert.equal(nodes.length, 2)
    for (const node of JSON.parse(JSON.stringify(nodes))) assert.deepEqual(jsonLdProblems(node), [], `${id} ${node['@type']}`)
  }
  assert.deepEqual(jsonLd({ id: 'index', title: 'T', description: 'D', lang: 'vi', site, image }).map((n) => n['@type']), ['WebSite', 'SoftwareSourceCode'])
  assert.deepEqual(jsonLd({ id: 'en/colors', title: 'T', description: 'D', lang: 'en', site, image }).map((n) => n['@type']), ['TechArticle', 'BreadcrumbList'])
  assert.ok(jsonLdProblems({ '@context': 'https://schema.org', '@type': 'TechArticle', headline: 'T' }).length > 0)
})

test('a tool page is a free WebApplication, in both languages and in the sidebar', () => {
  const site = 'https://vui.homielab.com'
  const tools = pages.filter((p) => isTool(p.id))
  assert.ok(tools.length > 0)
  const listed = NAV.flatMap(({ items }) => items.map(([slug]) => slug))
  for (const { id, lang, title, description } of tools) {
    const [app, breadcrumb] = jsonLd({ id, title, description, lang, site, image: `${site}/og/${id}.png` })
    assert.equal(app['@type'], 'WebApplication', id)
    assert.equal(app.offers.price, '0', id)
    assert.equal(app.url, `${site}/${id}/`)
    assert.equal(breadcrumb['@type'], 'BreadcrumbList')
    const slug = id.replace(/^en\//, '')
    assert.ok(listed.includes(slug), `${slug} is not in NAV`)
    assert.ok(pages.some((p) => p.id === (lang === 'en' ? slug : `en/${slug}`)), `${id} has no page in the other language`)
  }
  assert.equal(isTool('components/vietqr'), false)
})

test('every component has three related components that exist', () => {
  assert.deepEqual(Object.keys(RELATED).sort(), [...COMPONENTS].sort())
  for (const [slug, related] of Object.entries(RELATED)) {
    assert.equal(new Set(related).size, 3, slug)
    for (const r of related) {
      assert.notEqual(r, slug)
      assert.ok(COMPONENTS.includes(r), `${slug} → ${r}`)
    }
  }
})
