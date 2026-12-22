import { readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'

import { docsLoader } from '@astrojs/starlight/loaders'
import { docsSchema } from '@astrojs/starlight/schema'
import type { Loader } from 'astro/loaders'
import { defineCollection } from 'astro:content'
import { z } from 'astro/zod'

import { parseChangelog } from './changelog.mjs'

/** The versions in the repo's CHANGELOG.md, each section rendered to HTML. */
const changelogLoader: Loader = {
  name: 'changelog',
  async load({ config, store, parseData, renderMarkdown, watcher }) {
    const file = fileURLToPath(new URL('../CHANGELOG.md', config.root))
    const load = async () => {
      const releases = parseChangelog(await readFile(file, 'utf8'))
      store.clear()
      for (const [order, { sections, ...release }] of releases.entries()) {
        const html = await Promise.all(sections.map(async (s) => ({ title: s.title, html: (await renderMarkdown(s.markdown)).html })))
        const data = await parseData({ id: release.version, data: { ...release, order, sections: html } })
        store.set({ id: release.version, data })
      }
    }
    await load()
    watcher?.add(file)
    watcher?.on('change', (changed) => changed === file && load())
  }
}

export const collections = {
  docs: defineCollection({ loader: docsLoader(), schema: docsSchema() }),
  releases: defineCollection({
    loader: changelogLoader,
    schema: z.object({
      version: z.string(),
      date: z.string(),
      anchor: z.string(),
      url: z.string().nullable(),
      /** Place in the file: 0 is the newest */
      order: z.number(),
      sections: z.array(z.object({ title: z.string().nullable(), html: z.string() }))
    })
  })
}
