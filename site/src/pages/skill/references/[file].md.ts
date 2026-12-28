import type { APIRoute, GetStaticPaths } from 'astro'

import { skillMarkdown } from '../../../llms.mjs'

const files = import.meta.glob<string>('../../../../../skills/vui/references/*.md', { query: '?raw', import: 'default', eager: true })

/** The files /skill.md links to. */
export const getStaticPaths: GetStaticPaths = () =>
  Object.entries(files).map(([path, text]) => ({ params: { file: path.match(/([^/]+)\.md$/)![1] }, props: { text } }))

export const GET: APIRoute = ({ props, site }) =>
  new Response(skillMarkdown(props.text, site), { headers: { 'Content-Type': 'text/markdown; charset=utf-8' } })
