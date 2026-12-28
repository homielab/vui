import type { APIRoute } from 'astro'
import { getCollection } from 'astro:content'

import { components, previewVars } from '../llms-components.ts'
import { llmsFullTxt } from '../llms.mjs'

export const GET: APIRoute = async ({ site }) =>
  new Response(llmsFullTxt(await getCollection('docs'), site, components, previewVars), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' }
  })
