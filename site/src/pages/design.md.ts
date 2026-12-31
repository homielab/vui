import type { APIRoute } from 'astro'

import design from '../../../dist/DESIGN.md?raw'

/** The look in one file for design agents (scripts/design-md.mjs). */
export const GET: APIRoute = () =>
  new Response(design, {
    headers: { 'Content-Type': 'text/markdown; charset=utf-8' }
  })
