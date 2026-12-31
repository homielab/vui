// Builds dist/ from src/tokens/ (W3C DTCG 2025.10), src/css/, src/patterns/, src/zodiac/ and src/icons/.
//
//   dist/themes/<slug>.css  a theme: every token as --vui-*, light + dark. The default theme's
//                      is also dist/tokens.css; themes/<slug>/ has its shadcn.css, tokens.json, native files
//   dist/core.css      base + components, no theme
//   dist/tokens.css    every token as a --vui-* custom property, light + dark
//   dist/tokens.json   resolved values per theme, for tools and native apps
//   dist/vui.css       tokens + base + components, in @layer vui.*
//   dist/tailwind.css  Tailwind v4 theme (bg-primary, text-ink, …) + dark: variant
//   dist/shadcn.css    shadcn/ui theme variables mapped to --vui-*, light + .dark
//   dist/patterns.css  the motifs and the zodiac glyphs as CSS masks
//   dist/motion.css    entrances for the app's own content: .vui-enter, .vui-stagger, .vui-reveal
//   dist/components.css  tokens + components, without base element styles
//   dist/base.css      base element styles only
//   dist/components/<name>.css  one component and what it imports; sizes.json
//   dist/patterns/*.svg, dist/icons/*.svg, dist/icons/ui/*.svg, dist/lotus.svg, dist/lotus-icon.svg
//   dist/swift/, dist/android/, dist/tokens.js, dist/figma/  native apps and Figma (scripts/native-tokens.mjs)
//   dist/DESIGN.md     the look in one file, for design agents (scripts/design-md.mjs)
//   dist/lib/*.js, *.d.ts  the helpers that need no React (scripts/build-lib.mjs)
//
// Light and dark: <html data-theme="light|dark">; with no attribute, the system
// setting decides (prefers-color-scheme).
import { existsSync } from 'node:fs'
import { mkdir, readdir, readFile, rm, writeFile, copyFile } from 'node:fs/promises'
import { gzipSync } from 'node:zlib'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

import StyleDictionary from 'style-dictionary'
import { transform } from 'lightningcss'
import { compile as compileTailwind } from 'tailwindcss'

import { lotusSvg } from '../src/lotus/lotus.mjs'
import { designMd } from './design-md.mjs'
import { nativeOutputs } from './native-tokens.mjs'
import { buildLib, LIB_ENTRIES } from './build-lib.mjs'

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)))
const dist = path.join(root, 'dist')
const pkg = JSON.parse(await readFile(path.join(root, 'package.json'), 'utf8'))
const banner = `/*! Vietnam UI (vui) ${pkg.version} | MIT | github.com/homielab/vui */\n`

// UI themes: one folder each in src/tokens/themes/, the first one listed is the default.
//   theme.json  names; light.json, dark.json  the semantic tokens
//   shape.json  (optional) primitive tokens the theme changes: corners, beam, title font
//   theme.css   (optional) rules tokens cannot express, in @layer vui.theme
const DEFAULT_THEME = 'mai-dinh'
const themeDir = path.join(root, 'src/tokens/themes')
const themeSlugs = (await readdir(themeDir, { withFileTypes: true }))
  .filter((e) => e.isDirectory())
  .map((e) => e.name)
  .sort((a, b) => (b === DEFAULT_THEME) - (a === DEFAULT_THEME) || a.localeCompare(b))
const optional = (file) => (existsSync(file) ? readFile(file, 'utf8') : '')

// Everything but a theme's light.json and dark.json is the same in both modes
const isPrimitive = (token) => !/\/(light|dark)\.json$/.test(token.filePath.replaceAll('\\', '/'))

async function modeTokens(slug, mode) {
  const sd = new StyleDictionary({
    source: [
      path.join(root, 'src/tokens/primitive.json'),
      ...[path.join(themeDir, slug, 'shape.json')].filter((f) => existsSync(f)),
      path.join(themeDir, slug, `${mode}.json`)
    ],
    log: { verbosity: 'silent' },
    platforms: {
      css: {
        transformGroup: 'css',
        prefix: 'vui',
        files: [
          {
            destination: 'primitive.css',
            format: 'css/variables',
            filter: isPrimitive,
            // The title font stays a reference, so an app that sets the display font changes both
            options: {
              selector: ':root',
              outputReferences: (token) => token.name === 'vui-font-family-title',
              showFileHeader: false
            }
          },
          {
            destination: 'semantic.css',
            format: 'css/variables',
            filter: (t) => !isPrimitive(t),
            options: {
              selector: '__SELECTOR__',
              outputReferences: true,
              showFileHeader: false
            }
          }
        ]
      }
    }
  })
  const outputs = await sd.formatPlatform('css')
  const byFile = Object.fromEntries(
    outputs.map((o) => [o.destination, o.output.trim()])
  )
  const { allTokens } = await sd.getPlatformTokens('css')
  return { css: byFile, allTokens }
}

const body = (css) => css.slice(css.indexOf('{') + 1, css.lastIndexOf('}'))
const flat = (tokens) => Object.fromEntries(tokens.map((t) => [t.name, t.$value ?? t.value]))
const layerOrder = '@layer vui.base, vui.components;\n'

/** Everything built from one theme's tokens. */
async function buildTheme(slug) {
  const info = JSON.parse(await readFile(path.join(themeDir, slug, 'theme.json'), 'utf8'))
  const light = await modeTokens(slug, 'light')
  const dark = await modeTokens(slug, 'dark')
  const extra = await optional(path.join(themeDir, slug, 'theme.css'))
  const lightVars = body(light.css['semantic.css'])
  const darkVars = body(dark.css['semantic.css'])
  const lightBlock = lightVars.replaceAll('\n  ', '\n    ')
  const darkBlock = darkVars.replaceAll('\n  ', '\n    ')

  // Font sizes in CSS use rem (16px base) so browser text-size settings scale them;
  // tokens.json and native outputs (SwiftUI pt, Android sp, JS, Figma) keep px numbers.
  const primitiveCss = light.css['primitive.css'].replace(
    /(--vui-font-size-[a-z0-9-]+:\s*)(\d+(?:\.\d+)?)px;/g,
    (_, prop, n) => `${prop}${Number(n) / 16}rem;`
  )

  const tokensCss = `${banner}/* Generated from src/tokens/ by scripts/build.mjs. Do not edit. */

${primitiveCss}

:root,
[data-theme='light'] {
  color-scheme: light;${lightVars}}

/* ${info.dark.name} on screens only: paper is white, so every page prints as ${info.light.name} (dark text) */
@media screen {
  [data-theme='dark'] {
    color-scheme: dark;${darkBlock}  }
}

@media screen and (prefers-color-scheme: dark) {
  :root:not([data-theme]) {
    color-scheme: dark;${darkBlock}  }
}

/* More contrast on request: muted text and hairlines take the strong values.
   :root:not([data-theme]) so it is not weaker than the dark block above when the system is dark. */
@media (prefers-contrast: more) {
  :root:not([data-theme]),
  [data-theme] {
    --vui-color-text-muted: var(--vui-color-text-default);
    --vui-color-border-default: var(--vui-color-border-strong);
  }
}

/* Forced colours: every focus ring takes the system's highlight colour */
@media (forced-colors: active) {
  :root:not([data-theme]),
  [data-theme] {
    --vui-color-focus: Highlight;
  }
}
${extra ? `
${layerOrder}@layer vui.theme;

@layer vui.theme {
${extra}}
` : ''}`

  // Resolved values: { light: { 'vui-color-bg-canvas': '#e4e9df', … }, dark: … }
  const tokensJson = {
    name: 'Vietnam UI',
    slug: 'vui',
    theme: slug,
    version: pkg.version,
    themes: { light: flat(light.allTokens), dark: flat(dark.allTokens) }
  }
  return { slug, info, light, dark, lightBlock, darkBlock, tokensCss, tokensJson }
}

const themes = []
for (const slug of themeSlugs) themes.push(await buildTheme(slug))
const { light, tokensCss, tokensJson } = themes[0]

// Components: one file per component in src/css/components/; files starting
// with _ hold parts several components share. A first line
// `/* @requires a b */` names the files a component needs; every component
// needs _shared. vui.css takes them in that order (what a file needs comes
// before it), so a component loaded on its own cascades as it does in vui.css.
const read = (p) => readFile(path.join(root, p), 'utf8')
// Comments explain the source and are half of its gzipped size: dist/ goes without them (strings are kept whole)
const stripComments = (css) =>
  css
    .replace(/("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')|\/\*[\s\S]*?\*\//g, (_, string) => string ?? '')
    .replace(/[ \t]+$/gm, '')
    .replace(/\n{2,}/g, '\n')
    .replace(/^\n/, '')
const componentDir = path.join(root, 'src/css/components')
const componentFiles = (await readdir(componentDir)).filter((f) => f.endsWith('.css')).sort()
const sources = {}
for (const file of componentFiles) {
  const name = file.replace(/\.css$/, '')
  const text = await read(`src/css/components/${file}`)
  const header = text.match(/^\/\* @requires ([^*]+)\*\/\n/)
  const requires = header ? header[1].trim().split(/\s+/) : []
  if (name !== '_shared') requires.unshift('_shared')
  sources[name] = { requires, css: stripComments(header ? text.slice(header[0].length) : text) }
}
const order = []
const visit = (name, from = []) => {
  if (!sources[name]) throw new Error(`${from.at(-1)}.css requires ${name}.css, which does not exist`)
  if (from.includes(name)) throw new Error(`Circular @requires: ${[...from, name].join(' → ')}`)
  if (order.includes(name)) return
  for (const dep of sources[name].requires) visit(dep, [...from, name])
  order.push(name)
}
for (const name of Object.keys(sources)) visit(name)
const components = order.map((name) => sources[name].css).join('\n')
const baseCss = stripComments(await read('src/css/base.css'))

// No theme inside: an app adds one of dist/themes/*.css. vui.css is the default theme + this.
const coreRules = `
@layer vui.base, vui.components;

@layer vui.base {
${baseCss}}

@layer vui.components {
${components}}
`
const coreCss = `${banner}${coreRules}`
const vuiCss = `${tokensCss}${coreRules}`

// One file per component for importing only what a page uses, after
// tokens.css (and base.css): each imports what it needs, so a bundler that
// skips repeated imports (Vite, Lightning CSS, postcss-import) takes the
// shared parts once; Tailwind CSS v4 writes them again for every import.
const componentCss = (name) => {
  const imports = sources[name].requires.map((dep) => `@import './${dep}.css';\n`).join('')
  return `${banner}${layerOrder}${imports}
@layer vui.components {
${sources[name].css}}
`
}
const closure = (name, seen = new Set()) => {
  for (const dep of sources[name].requires) closure(dep, seen)
  seen.add(name)
  return seen
}
const size = (css) => ({ bytes: Buffer.byteLength(css), gzip: gzipSync(css).length })
const sizes = {
  'vui.css': size(vuiCss),
  'core.css': size(coreCss),
  themes: Object.fromEntries(themes.map((t) => [t.slug, size(t.tokensCss)])),
  'tokens.css': size(tokensCss),
  'base.css': size(baseCss),
  // A component with everything it imports
  components: Object.fromEntries(
    order
      .filter((name) => !name.startsWith('_'))
      .map((name) => [name, size([...closure(name)].map((n) => sources[n].css).join('\n'))])
  )
}

// Motifs: each SVG tile becomes a mask, painted with currentColor
const patternDir = path.join(root, 'src/patterns')
const patternFiles = (await readdir(patternDir)).filter((f) => f.endsWith('.svg')).sort()
let patternsCss = `${banner}/* Traditional motifs as CSS masks, painted with currentColor:
   <div class="vui-motif vui-motif-hoa-thi" aria-hidden="true"></div> */
/* Same layer order as vui.css, so loading this file first changes nothing */
@layer vui.base, vui.components;

@layer vui.components {
  @media (forced-colors: active) {
    .vui-motif {
      display: none;
    }
  }
  .vui-motif {
    background-color: currentColor;
    -webkit-mask-image: var(--vui-motif);
    mask-image: var(--vui-motif);
    -webkit-mask-size: var(--vui-motif-size);
    mask-size: var(--vui-motif-size);
    -webkit-mask-repeat: repeat;
    mask-repeat: repeat;
  }
  .vui-motif[data-strength='quiet'] {
    opacity: var(--vui-opacity-pattern-quiet);
  }
  .vui-motif[data-strength='bold'] {
    opacity: var(--vui-opacity-pattern-bold);
  }
`
for (const file of patternFiles) {
  const svg = (await read(`src/patterns/${file}`)).trim()
  const [, w, h] = svg.match(/width="(\d+)" height="(\d+)"/)
  const uri = 'data:image/svg+xml,' + encodeURIComponent(svg).replace(/%20/g, ' ')
  patternsCss += `  .vui-motif-${file.replace('.svg', '')} {\n    --vui-motif: url("${uri}");\n    --vui-motif-size: ${w}px ${h}px;\n  }\n`
}
// Zodiac: the twelve con giáp, one mask per animal for .vui-zodiac (zodiac.css)
const zodiacFiles = (await readdir(path.join(root, 'src/zodiac'))).filter((f) => f.endsWith('.svg')).sort()
for (const file of zodiacFiles) {
  const svg = (await read(`src/zodiac/${file}`)).trim()
  const uri = 'data:image/svg+xml,' + encodeURIComponent(svg).replace(/%20/g, ' ')
  patternsCss += `  .vui-zodiac[data-animal='${file.replace('.svg', '')}'] {\n    --vui-zodiac-shape: url("${uri}");\n  }\n`
}
patternsCss += '}\n'

await rm(dist, { recursive: true, force: true })
await mkdir(path.join(dist, 'patterns'), { recursive: true })
await mkdir(path.join(dist, 'icons/ui'), { recursive: true })
await mkdir(path.join(dist, 'components'), { recursive: true })
await writeFile(path.join(dist, 'tokens.css'), tokensCss)
await writeFile(path.join(dist, 'vui.css'), vuiCss)
await writeFile(path.join(dist, 'core.css'), coreCss)
await writeFile(path.join(dist, 'base.css'), `${banner}${layerOrder}\n@layer vui.base {\n${baseCss}}\n`)
for (const name of order) {
  await writeFile(path.join(dist, 'components', `${name}.css`), componentCss(name))
}
// The docs example (tokens, base and eight components), measured: the shared
// parts once, as Vite, PostCSS and Lightning CSS take them, and through
// Tailwind CSS v4, which writes them again for every import. Each also minified.
const EXAMPLE = ['button', 'input', 'dialog', 'card', 'tabs', 'select', 'checkbox', 'toast']
const layered = (name) => `@layer vui.components {\n${sources[name].css}}\n`
const exampleOnce =
  `${tokensCss}\n${layerOrder}\n@layer vui.base {\n${baseCss}}\n` +
  [...new Set(EXAMPLE.flatMap((name) => [...closure(name)]))].map(layered).join('')
const exampleFiles = { 'tokens.css': tokensCss, 'base.css': `${layerOrder}\n@layer vui.base {\n${baseCss}}\n` }
for (const name of Object.keys(sources)) exampleFiles[`components/${name}.css`] = componentCss(name)
const exampleEntry = ['tokens', 'base', ...EXAMPLE.map((name) => `components/${name}`)]
  .map((file) => `@import './${file}.css';`)
  .join('\n')
const exampleTailwind = (
  await compileTailwind(exampleEntry, {
    base: '/',
    loadStylesheet: async (id, base) => {
      const file = path.posix.join(base, id)
      return { path: file, base: path.posix.dirname(file), content: exampleFiles[file.slice(1)] }
    }
  })
).build([])
const measured = (css) => ({
  ...size(css),
  minified: size(transform({ filename: 'example.css', code: Buffer.from(css), minify: true }).code.toString())
})
sizes.example = { components: EXAMPLE, once: measured(exampleOnce), tailwind: measured(exampleTailwind) }
await writeFile(path.join(dist, 'components', 'sizes.json'), JSON.stringify(sizes, null, 2) + '\n')
// Components without the base element styles (body, a, h1-h3, focus), for
// sites that already have their own: Starlight, Docusaurus, an existing app.
await writeFile(
  path.join(dist, 'components.css'),
  `${tokensCss}
@layer vui.base, vui.components;

@layer vui.components {
${components}}
`
)
// Tailwind: the semantic block from src/css/tailwind.css, then every
// primitive hue (son-600, ngoc-100, …) so tints are one class away.
const primitiveColors = light.allTokens
  .filter((t) => isPrimitive(t) && t.$type === 'color' && t.path[1] !== 'paper')
  .map((t) => `  --color-${t.path[1]}-${t.path[2]}: var(--${t.name});`)
const tailwindCss = `${banner}${await read('src/css/tailwind.css')}
  /* Primitive hues */
${primitiveColors.join('\n')}
}
`
await writeFile(path.join(dist, 'tailwind.css'), tailwindCss)

// Bridge for existing shadcn/ui apps: maps every default shadcn variable to a
// vui token, turns .dark into Sơn mài, and keeps the app light on a dark OS
// unless .dark or data-theme is set.
const SHADCN = {
  radius: 'vui-radius-md',
  background: 'vui-color-bg-canvas',
  foreground: 'vui-color-text-default',
  card: 'vui-color-bg-raised',
  'card-foreground': 'vui-color-text-default',
  popover: 'vui-color-bg-raised',
  'popover-foreground': 'vui-color-text-default',
  primary: 'vui-color-primary-default',
  'primary-foreground': 'vui-color-primary-on',
  secondary: 'vui-color-bg-fill',
  'secondary-foreground': 'vui-color-text-default',
  muted: 'vui-color-bg-fill',
  'muted-foreground': 'vui-color-text-muted',
  accent: 'vui-color-bg-fill',
  'accent-foreground': 'vui-color-text-default',
  destructive: 'vui-color-danger-default',
  'destructive-foreground': 'vui-color-primary-on',
  border: 'vui-color-border-default',
  input: 'vui-color-border-strong',
  ring: 'vui-color-focus',
  'chart-1': 'vui-color-chart-1',
  'chart-2': 'vui-color-chart-2',
  'chart-3': 'vui-color-chart-3',
  'chart-4': 'vui-color-chart-4',
  'chart-5': 'vui-color-chart-5',
  sidebar: 'vui-color-bg-sunken',
  'sidebar-foreground': 'vui-color-text-default',
  'sidebar-primary': 'vui-color-primary-default',
  'sidebar-primary-foreground': 'vui-color-primary-on',
  'sidebar-accent': 'vui-color-bg-raised',
  'sidebar-accent-foreground': 'vui-color-text-default',
  'sidebar-border': 'vui-color-border-default',
  'sidebar-ring': 'vui-color-focus'
}
const shadcnVars = Object.entries(SHADCN)
  .map(([k, v]) => `  --${k}: var(--${v});`)
  .join('\n')
const shadcnCss = ({ slug, info, lightBlock, darkBlock }) => `${banner}/* Bridge for existing shadcn/ui apps: import after ${slug === DEFAULT_THEME ? '@homielab/vui/tokens.css\n   (or @homielab/vui/vui.css)' : `@homielab/vui/themes/${slug}.css`} in place of the :root and .dark colour blocks of
   shadcn's globals.css; shadcn's @theme inline stays. */

:root {
${shadcnVars}
}

/* ${info.dark.name} on screens when shadcn switches dark with .dark */
@media screen {
  .dark:not([data-theme='light']) {
    color-scheme: dark;${darkBlock}  }
}

/* A shadcn app stays light unless .dark (or data-theme) is set, even on a dark OS */
@media screen and (prefers-color-scheme: dark) {
  :root:not(.dark):not([data-theme]) {
    color-scheme: light;${lightBlock}  }
}

/* The two blocks above outweigh the same requests in tokens.css, so they are repeated here */
@media (prefers-contrast: more) {
  :root:not(.dark):not([data-theme]),
  .dark:not([data-theme='light']) {
    --vui-color-text-muted: var(--vui-color-text-default);
    --vui-color-border-default: var(--vui-color-border-strong);
  }
}

@media (forced-colors: active) {
  :root:not(.dark):not([data-theme]),
  .dark:not([data-theme='light']) {
    --vui-color-focus: Highlight;
  }
}
`
await writeFile(path.join(dist, 'patterns.css'), patternsCss)
await writeFile(path.join(dist, 'motion.css'), `${banner}${layerOrder}\n@layer vui.components {\n${stripComments(await read('src/css/motion.css'))}}\n`)
// Standalone lotus. Inline it to theme it: --vui-lotus-ink and
// --vui-lotus-ground fall back to đỏ son on men ngọc when used as <img>.
const lotusColours = {
  ink: `var(--vui-lotus-ink, ${tokensJson.themes.light['vui-color-primary-default']})`,
  ground: `var(--vui-lotus-ground, ${tokensJson.themes.light['vui-color-bg-canvas']})`
}
await writeFile(path.join(dist, 'lotus.svg'), lotusSvg(lotusColours))
await writeFile(path.join(dist, 'lotus-icon.svg'), lotusSvg({ ...lotusColours, detail: 'icon' }))
for (const file of patternFiles) {
  await copyFile(path.join(patternDir, file), path.join(dist, 'patterns', file))
}
for (const file of (await readdir(path.join(root, 'src/icons'), { recursive: true })).filter((f) => f.endsWith('.svg'))) {
  await copyFile(path.join(root, 'src/icons', file), path.join(dist, 'icons', file))
}
// Each theme: themes/<slug>.css takes the place of tokens.css; themes/<slug>/ holds what the
// top of dist/ holds for the default theme.
for (const theme of themes) {
  const files = {
    'shadcn.css': shadcnCss(theme),
    'tokens.json': JSON.stringify(theme.tokensJson, null, 2) + '\n',
    ...nativeOutputs({
      allTokens: theme.light.allTokens,
      isPrimitive,
      light: theme.tokensJson.themes.light,
      dark: theme.tokensJson.themes.dark,
      modes: theme.info,
      version: pkg.version
    })
  }
  const homes = [path.join(dist, 'themes', theme.slug), ...(theme.slug === DEFAULT_THEME ? [dist] : [])]
  for (const home of homes) {
    for (const [file, content] of Object.entries(files)) {
      await mkdir(path.dirname(path.join(home, file)), { recursive: true })
      await writeFile(path.join(home, file), content)
    }
  }
  await writeFile(path.join(dist, 'themes', `${theme.slug}.css`), theme.tokensCss)
}
await writeFile(
  path.join(dist, 'themes/index.json'),
  JSON.stringify(themes.map(({ slug, info }) => ({ slug, ...info })), null, 2) + '\n'
)

await writeFile(path.join(dist, 'DESIGN.md'), designMd(tokensJson))
buildLib(root, path.join(dist, 'lib'))

console.log(
  `Vietnam UI ${pkg.version}: ${themes.length} themes, ${light.allTokens.length} tokens, ${order.filter((n) => !n.startsWith('_')).length} component styles, ${patternFiles.length} motifs, ${LIB_ENTRIES.length} lib modules → dist/`
)
