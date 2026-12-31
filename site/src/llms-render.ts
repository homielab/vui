// How the docs' own components read as Markdown. No Astro or Vite here: the site (llms-components.ts) and
// scripts/build-ai.mjs hand in what they read their own way.
import tokens from '../../dist/tokens.json' with { type: 'json' }

import light from '../../src/tokens/themes/mai-dinh/light.json' with { type: 'json' }
import * as appScreens from './app-screens-example.mjs'
import * as address from './address-example.ts'
import * as charts from './chart-examples.tsx'
import * as commerce from './commerce-example.ts'
import * as hoaGiap from './hoa-giap-example.ts'
import * as landing from './landing-example.mjs'
import * as lunarBlocks from './lunar-blocks-example.ts'
import { propsMarkdown } from './props.mjs'
import { FILMS, watchUrl } from './films.mjs'
import { paletteTable } from './palette.mjs'
import { UI_ICONS, iconComponent } from './data/ui-icons.ts'
import { VN_ICON_STORIES } from './data/vn-icons.ts'
import { wallpaperLinks } from './wallpapers.mjs'
import {
  hueTable,
  originPhoto,
  originSwatches,
  semanticTable
} from './llms.mjs'

export const previewVars = {
  ...address,
  ...appScreens,
  ...charts,
  ...commerce,
  ...hoaGiap,
  ...landing,
  ...lunarBlocks
}

export interface MarkdownSources {
  /** The source of an English demo (src/demos/en/<name>.tsx). */
  demo: (name: string) => string | undefined
  releases: { version: string; date: string; url: string | null }[]
  registryTable: () => string
  scripted: (site?: URL) => string
}

export const markdownComponents = ({
  demo,
  releases,
  registryTable,
  scripted
}: MarkdownSources) => ({
  Banner: (props: string, site?: URL) =>
    originPhoto(
      props.replace(
        /name="([^"]+)"/,
        (_, name) =>
          `src="/banners/${name}-${/lang="en"/.test(props) ? 'en' : 'vi'}.webp"`
      ),
      site
    ),
  // Old versions name classes that are gone: only the list, with links
  Changelog: () =>
    releases
      .map(
        (data) =>
          `- ${data.version} (${data.date})${data.url ? `: ${data.url}` : ''}`
      )
      .join('\n'),
  Film: (props: string) => {
    const film = FILMS[props.match(/name="([^"]+)"/)?.[1] as keyof typeof FILMS]
    return `[${film.en[0]}](${watchUrl(film.id)}): ${film.en[1]}`
  },
  HueGallery: () => hueTable(tokens.themes),
  MotifOrigin: originPhoto,
  OriginPhoto: originPhoto,
  OriginSwatches: originSwatches,
  ReactDemo: (props: string) => {
    const name = props.match(/name="([^"]+)"/)?.[1] ?? ''
    const source = demo(name)
    if (!source) throw new Error(`llms: no src/demos/en/${name}.tsx`)
    return `\`\`\`tsx\n${source.trim()}\n\`\`\``
  },
  PropsTable: (props: string) =>
    propsMarkdown(
      props.match(/name="([^"]+)"/)?.[1] ?? '',
      /lang="en"/.test(props) ? 'en' : 'vi'
    ),
  RegistryTable: () => registryTable(),
  ScriptedComponents: (_props: string, site?: URL) => scripted(site),
  UiIconGrid: () =>
    [
      '| File, `@homielab/vui/icons/ui/<name>.svg` | React | For |',
      '| --- | --- | --- |',
      ...UI_ICONS.map(
        ({ name, en }) => `| \`${name}\` | \`${iconComponent(name)}\` | ${en} |`
      )
    ].join('\n'),
  VnIconGrid: () =>
    [
      '| `name` | Icon | Story |',
      '| --- | --- | --- |',
      ...VN_ICON_STORIES.map(
        ({ name, vi, en }) => `| \`${name}\` | ${en[0]} (${vi[0]}) | ${en[1]} |`
      )
    ].join('\n'),
  Wallpaper: (props: string, site?: URL) =>
    wallpaperLinks(props.match(/design="([^"]+)"/)?.[1] ?? '', site),
  TraditionalPalette: () => paletteTable(tokens.themes),
  SemanticSwatches: (props: string) =>
    semanticTable(light, tokens.themes, /group="chart"/.test(props))
})
