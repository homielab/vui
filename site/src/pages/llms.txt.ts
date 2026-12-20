import type { APIRoute } from 'astro'
import { getCollection } from 'astro:content'

import { llmsTxt } from '../llms.mjs'

export const GET: APIRoute = async ({ site }) =>
  new Response(llmsTxt(await getCollection('docs'), site), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } })
