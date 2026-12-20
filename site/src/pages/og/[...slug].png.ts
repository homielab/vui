import type { APIRoute, GetStaticPaths } from 'astro'
import { getCollection } from 'astro:content'

import { ogPng } from '../../og.mjs'

/** One picture per docs page, at /og/<page id>.png (see src/og.mjs and src/route-data.ts). */
export const getStaticPaths: GetStaticPaths = async () =>
  (await getCollection('docs')).map(({ id, data }) => ({
    params: { slug: id },
    props: { title: data.title, description: data.description }
  }))

export const GET: APIRoute = async ({ props }) =>
  new Response(await ogPng(props as { title: string; description?: string }), { headers: { 'Content-Type': 'image/png' } })
