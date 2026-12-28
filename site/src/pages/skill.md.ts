import type { APIRoute } from 'astro'

import skill from '../../../skills/vui/SKILL.md?raw'
import { skillMarkdown } from '../llms.mjs'

/** The AI skill at one short address: the link in the prompts of src/prompt.mjs. */
export const GET: APIRoute = ({ site }) => new Response(skillMarkdown(skill, site), { headers: { 'Content-Type': 'text/markdown; charset=utf-8' } })
