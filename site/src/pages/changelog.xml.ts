import type { APIRoute } from 'astro'
import { getCollection } from 'astro:content'

import { changelogRss } from '../changelog.mjs'

export const GET: APIRoute = async ({ site }) => {
  const releases = (await getCollection('releases')).map(({ data }) => data).sort((a, b) => a.order - b.order)
  return new Response(changelogRss(releases, site!), { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } })
}
