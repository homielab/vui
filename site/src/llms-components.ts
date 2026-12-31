// The docs' own components as Markdown, for /llms-full.txt and the .md copy of each page.
import { getCollection } from 'astro:content'

import { markdownComponents, previewVars } from './llms-render.ts'
import { registryTable } from './registry.mjs'
import { scriptedMarkdown } from './scripted.ts'

export { previewVars }

// English demo sources, by name (what <ReactDemo name="…"> prints under the live example)
const demos = import.meta.glob<string>('./demos/en/*.tsx', { query: '?raw', import: 'default', eager: true })

export const components = markdownComponents({
  demo: (name) => demos[`./demos/en/${name}.tsx`],
  releases: (await getCollection('releases')).sort((a, b) => a.data.order - b.data.order).map(({ data }) => data),
  registryTable: () => registryTable(),
  scripted: (site) => scriptedMarkdown('en', site)
})
