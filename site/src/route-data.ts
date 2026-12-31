import { defineRouteMiddleware } from '@astrojs/starlight/route-data'
import { getCollection } from 'astro:content'

import { filmLd } from './films.mjs'
import { relatedTitle, relatedSlugs } from './navigation.mjs'
import { jsonLd, pageTitle } from './seo.mjs'

const OTHER_LOCALE: Record<string, string> = { vi: 'en', en: 'vi' }

/**
 * Adds to each page's head its share picture (src/pages/og), the other
 * language, its <title> and its structured data (src/seo.mjs); puts the
 * Related section (src/components/MarkdownContent.astro) and the versions of the
 * What's new page (src/components/Changelog.astro) in the contents.
 */
export const onRequest = defineRouteMiddleware(async (context) => {
  const route = context.locals.starlightRoute
  const { entry, head, lang } = route
  // The home page's id is empty here and "index" in the collection; 404 has no picture of
  // its own and takes the home page's
  const id = entry.id && entry.id !== '404' ? entry.id : 'index'
  const image = new URL(`/og/${id}.png`, context.site).href
  const meta = (key: 'property' | 'name', name: string, content: string) =>
    head.push({ tag: 'meta', attrs: { [key]: name, content } })

  meta('property', 'og:image', image)
  meta('property', 'og:image:type', 'image/png')
  meta('property', 'og:image:width', '1200')
  meta('property', 'og:image:height', '630')
  meta('property', 'og:image:alt', entry.data.title)
  meta('name', 'twitter:image', image)
  if (OTHER_LOCALE[lang]) meta('property', 'og:locale:alternate', OTHER_LOCALE[lang])

  if (entry.id === '404') {
    for (let i = head.length - 1; i >= 0; i--) {
      if (head[i].tag === 'link' && head[i].attrs?.rel === 'alternate' && 'hreflang' in (head[i].attrs ?? {})) {
        head.splice(i, 1)
      }
    }
    return
  }
  // The page as Markdown, for AI agents (src/pages/[...slug].md.ts, English only)
  const slug = id.replace(/^en\//, '')
  head.push({ tag: 'link', attrs: { rel: 'alternate', type: 'text/markdown', title: 'Markdown', href: slug === 'index' || slug === 'en' ? '/en.md' : `/en/${slug}.md` } })
  // Component pages share their title in both languages; their <title> tells them apart
  const title = head.find((h) => h.tag === 'title')
  if (title && /^(en\/)?components\//.test(id)) title.content = pageTitle(id, entry.data.title, lang)
  const { description = '' } = entry.data
  const nodes = [...jsonLd({ id, title: entry.data.title, description, lang, site: context.site, image }), ...filmLd(id, lang, context.site)]
  for (const node of nodes) {
    head.push({ tag: 'script', attrs: { type: 'application/ld+json' }, content: JSON.stringify(node) })
  }

  if (route.toc && /^(en\/)?changelog$/.test(entry.id)) {
    const releases = (await getCollection('releases')).sort((a, b) => a.data.order - b.data.order)
    route.toc.items.push(...releases.map(({ data }) => ({ depth: 2, slug: data.anchor, text: data.version, children: [] })))
  }

  if (route.toc && relatedSlugs(entry.id).length) {
    route.toc.items.push({ depth: 2, slug: 'related', text: relatedTitle(lang), children: [] })
  }
})
