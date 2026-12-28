import type { APIRoute, GetStaticPaths } from 'astro'
import { getCollection } from 'astro:content'

import { components, previewVars } from '../llms-components.ts'
import { pageMarkdown } from '../llms.mjs'

/** Every English docs page as Markdown, at its own address plus .md: /en/components/button.md */
export const getStaticPaths: GetStaticPaths = async () =>
  (await getCollection('docs', ({ id }) => id === 'en' || id.startsWith('en/'))).map((entry) => ({ params: { slug: entry.id }, props: { entry } }))

export const GET: APIRoute = ({ props, site }) =>
  new Response(pageMarkdown(props.entry, site, components, previewVars), { headers: { 'Content-Type': 'text/markdown; charset=utf-8' } })
