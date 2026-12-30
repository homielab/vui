// How the docs' own components read as Markdown, for /llms-full.txt and the .md copy of each page.
import tokens from '@homielab/vui/tokens.json'
import { getCollection } from 'astro:content'

import light from '../../src/tokens/themes/mai-dinh/light.json'
import * as appScreens from './app-screens-example.mjs'
import * as address from './address-example.ts'
import * as charts from './chart-examples.tsx'
import * as commerce from './commerce-example.ts'
import * as hoaGiap from './hoa-giap-example.ts'
import * as landing from './landing-example.mjs'
import * as lunarBlocks from './lunar-blocks-example.ts'
import { propsMarkdown } from './props.mjs'
import { registryTable } from './registry.mjs'
import { paletteTable } from './palette.mjs'
import { UI_ICONS, iconComponent } from './data/ui-icons.ts'
import { VN_ICON_STORIES } from './data/vn-icons.ts'
import { scriptedMarkdown } from './scripted.ts'
import { wallpaperLinks } from './wallpapers.mjs'
import { hueTable, originPhoto, originSwatches, semanticTable } from './llms.mjs'

export const previewVars = { ...address, ...appScreens, ...charts, ...commerce, ...hoaGiap, ...landing, ...lunarBlocks }

// English demo sources, by name (what <ReactDemo name="…"> prints under the live example)
const demos = import.meta.glob<string>('./demos/en/*.tsx', { query: '?raw', import: 'default', eager: true })
const demo = (props: string) => {
  const name = props.match(/name="([^"]+)"/)?.[1]
  const source = demos[`./demos/en/${name}.tsx`]
  if (!source) throw new Error(`llms-full: no src/demos/en/${name}.tsx`)
  return `\`\`\`tsx\n${source.trim()}\n\`\`\``
}

const releases = (await getCollection('releases')).sort((a, b) => a.data.order - b.data.order)

export const components = {
  Banner: (props: string, site?: URL) => originPhoto(props.replace(/name="([^"]+)"/, (_, name) => `src="/banners/${name}-${/lang="en"/.test(props) ? 'en' : 'vi'}.webp"`), site),
  // Old versions name classes that are gone: only the list, with links
  Changelog: () => releases.map(({ data }) => `- ${data.version} (${data.date})${data.url ? `: ${data.url}` : ''}`).join('\n'),
  HueGallery: () => hueTable(tokens.themes),
  MotifOrigin: originPhoto,
  OriginPhoto: originPhoto,
  OriginSwatches: originSwatches,
  ReactDemo: demo,
  PropsTable: (props: string) => propsMarkdown(props.match(/name="([^"]+)"/)?.[1] ?? '', /lang="en"/.test(props) ? 'en' : 'vi'),
  RegistryTable: () => registryTable(),
  ScriptedComponents: (_props: string, site?: URL) => scriptedMarkdown('en', site),
  UiIconGrid: () =>
    ['| File, `@homielab/vui/icons/ui/<name>.svg` | React | For |', '| --- | --- | --- |', ...UI_ICONS.map(({ name, en }) => `| \`${name}\` | \`${iconComponent(name)}\` | ${en} |`)].join('\n'),
  VnIconGrid: () =>
    ['| `name` | Icon | Story |', '| --- | --- | --- |', ...VN_ICON_STORIES.map(({ name, vi, en }) => `| \`${name}\` | ${en[0]} (${vi[0]}) | ${en[1]} |`)].join('\n'),
  Wallpaper: (props: string, site?: URL) => wallpaperLinks(props.match(/design="([^"]+)"/)?.[1] ?? '', site),
  TraditionalPalette: () => paletteTable(tokens.themes),
  SemanticSwatches: (props: string) => semanticTable(light, tokens.themes, /group="chart"/.test(props))
}
