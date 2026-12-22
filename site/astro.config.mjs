// @ts-check
import { existsSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

import react from '@astrojs/react'
import starlight from '@astrojs/starlight'
import { defineConfig } from 'astro/config'

import { NAV } from './src/navigation.mjs'

// Resolve @homielab/vui to the repo's own dist/, not the copy bun puts in
// site/node_modules, so the docs show the latest `bun run build` without a
// reinstall. Paths follow the package's exports map.
const root = new URL('../', import.meta.url)
const { exports } = JSON.parse(readFileSync(new URL('package.json', root), 'utf8'))
const vuiAlias = Object.entries(exports)
  .filter(([key]) => key.startsWith('./'))
  .map(([key, target]) => ({
    find: new RegExp(`^@homielab/vui/${key.slice(2).replaceAll('.', '\\.').replace('*', '(.+)')}$`),
    replacement: fileURLToPath(new URL(target, root)).replace('*', '$1')
  }))

const BUILD = process.argv.includes('build')

const t = (vi, en) => ({ label: vi, translations: { en } })

const sidebar = NAV.map(({ label: [vi, en], items }) => ({
  ...t(vi, en),
  items: items
    .filter(([slug]) => existsSync(new URL(`./src/content/docs/${slug}.mdx`, import.meta.url)))
    .map(([slug, vi, en]) => (vi ? { slug, ...t(vi, en) } : { slug }))
})).filter((group) => group.items.length > 0)

export default defineConfig({
  site: 'https://vui.homielab.com',
  vite: {
    resolve: {
      alias: [
        ...vuiAlias,
        // The React demos (src/demos) import as an app would after `shadcn add`;
        // all paths lead to the registry's own files.
        { find: /^@\/components\/ui\//, replacement: fileURLToPath(new URL('registry/vui/ui/', root)) },
        { find: /^@\/lib\//, replacement: fileURLToPath(new URL('registry/vui/lib/', root)) },
        { find: /^@\/components\/(?!ui\/)/, replacement: fileURLToPath(new URL('registry/vui/blocks/', root)) },
        { find: /^@\/registry\//, replacement: fileURLToPath(new URL('registry/', root)) }
      ],
      // The registry sits outside the site: one React for both.
      dedupe: ['react', 'react-dom']
    },
    // The dev server must be allowed to serve ../dist.
    server: { fs: { allow: [fileURLToPath(root)] } }
  },
  integrations: [
    react(),
    starlight({
      title: 'Vietnam UI',
      description: 'Hồn Việt trong từng điểm ảnh. Hệ thiết kế từ gốm men ngọc, sơn mài và hoa sen.',
      logo: { src: './src/assets/seal.svg', alt: 'Vietnam UI' },
      favicon: '/favicon.svg',
      defaultLocale: 'root',
      locales: {
        root: { label: 'Tiếng Việt', lang: 'vi' },
        en: { label: 'English', lang: 'en' }
      },
      // Wrap long lines: no horizontal scrolling inside code blocks
      expressiveCode: { defaultProps: { wrap: true, preserveIndent: true } },
      social: [{ icon: 'github', label: 'GitHub', href: 'https://github.com/homielab/vui' }],
      // The releases feed (src/pages/changelog.xml.ts); preload the fonts the first screen needs (see scripts/fonts.mjs)
      head: [
        { tag: 'link', attrs: { rel: 'alternate', type: 'application/rss+xml', title: 'Vietnam UI releases', href: '/changelog.xml' } },
        { tag: 'link', attrs: { rel: 'preload', href: '/fonts/be-vietnam-pro-latin-400-normal.woff2', as: 'font', type: 'font/woff2', crossorigin: '' } },
        { tag: 'link', attrs: { rel: 'preload', href: '/fonts/be-vietnam-pro-vietnamese-400-normal.woff2', as: 'font', type: 'font/woff2', crossorigin: '' } },
        { tag: 'link', attrs: { rel: 'preload', href: '/fonts/be-vietnam-pro-latin-600-normal.woff2', as: 'font', type: 'font/woff2', crossorigin: '' } },
        { tag: 'link', attrs: { rel: 'preload', href: '/fonts/be-vietnam-pro-vietnamese-600-normal.woff2', as: 'font', type: 'font/woff2', crossorigin: '' } },
        { tag: 'link', attrs: { rel: 'preload', href: '/fonts/alegreya-latin-700-normal.woff2', as: 'font', type: 'font/woff2', crossorigin: '' } },
        { tag: 'link', attrs: { rel: 'preload', href: '/fonts/alegreya-vietnamese-700-normal.woff2', as: 'font', type: 'font/woff2', crossorigin: '' } },
      ],
      customCss: [
        './src/styles/layers.css',
        // A build carries only the tokens; scripts/page-css.mjs then gives each
        // page the components it uses. The dev server loads them all.
        BUILD ? '@homielab/vui/tokens.css' : '@homielab/vui/components.css',
        '@homielab/vui/patterns.css',
        './src/styles/fonts.css',
        './src/styles/starlight.css'
      ],
      // Share pictures (og:image), the other language, <title> and JSON-LD, per page
      routeMiddleware: './src/route-data.ts',
      components: {
        Footer: './src/components/Footer.astro',
        Hero: './src/components/Hero.astro',
        MarkdownContent: './src/components/MarkdownContent.astro'
      },
      sidebar
    })
  ]
})
