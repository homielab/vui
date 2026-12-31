// What the CLI and the MCP server (cli/) know: cli/data.json, the English docs as Markdown plus the
// classes, tokens, icons and props an answer or a check needs. Run by bun (it reads the docs' .tsx examples),
// after build, build:registry and build:props. Not committed; `prepack` makes it for the package.
import { readdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

import { LIB_ENTRIES } from './build-lib.mjs'
import { parseChangelog } from '../site/src/changelog.mjs'
import { UI_ICONS, iconComponent } from '../site/src/data/ui-icons.ts'
import { VN_ICON_STORIES } from '../site/src/data/vn-icons.ts'
import { skillMarkdown, toMarkdown } from '../site/src/llms.mjs'
import { NAV } from '../site/src/navigation.mjs'

// site/ may have a React of its own, and the docs' chart examples would then render with two
Bun.plugin({
  name: 'one-react',
  setup: (build) =>
    build.onResolve({ filter: /^react(-dom)?(\/|$)/ }, ({ path: id }) => ({
      path: Bun.resolveSync(id, import.meta.dir)
    }))
})
const { markdownComponents, previewVars } =
  await import('../site/src/llms-render.ts')

const root = fileURLToPath(new URL('..', import.meta.url))
const read = (file) => readFile(path.join(root, file), 'utf8')
const json = async (file) => JSON.parse(await read(file))
const site = new URL('https://vui.homielab.com')

const pkg = await json('package.json')
const registry = await json('registry/registry.json')
const props = await json('site/src/props.json')
const tokens = await json('dist/tokens.json')
const DOCS = 'site/src/content/docs/en'

const demos = new Map()
for (const file of await readdir(path.join(root, 'site/src/demos/en')))
  demos.set(file.replace(/\.tsx$/, ''), await read(`site/src/demos/en/${file}`))

/** Names a source file exports, types included. */
const exportsOf = (code) => [
  ...[
    ...code.matchAll(
      /^export (?:async )?(?:function|const|type|interface|class) (\w+)/gm
    )
  ].map((m) => m[1]),
  ...[...code.matchAll(/^export (?:type )?\{([^}]*)\}/gm)]
    .flatMap((m) =>
      m[1].split(',').map((name) =>
        name
          .trim()
          .replace(/^type /, '')
          .split(' as ')
          .at(-1)
      )
    )
    .filter(Boolean)
]
// By package: @homielab/vui-react/<name>, and @homielab/vui/<name> for the helpers that need no React
const modules = {}
const lib = {}
for (const item of registry.items) {
  if (item.type === 'registry:block') continue
  for (const { path: file } of item.files) {
    if (/-paths\.ts$|merit-flowers|vn-wards/.test(file)) continue
    const name = path.basename(file).replace(/\.tsx?$/, '')
    const home =
      item.type === 'registry:lib' && LIB_ENTRIES.includes(name) ? lib : modules
    home[name] = exportsOf(await read(file))
  }
}

const files = (await readdir(path.join(root, DOCS), { recursive: true }))
  .filter((file) => file.endsWith('.mdx'))
  .map((file) => file.replaceAll(path.sep, '/').replace(/\.mdx$/, ''))
const sources = Object.fromEntries(
  await Promise.all(
    files.map(async (slug) => [slug, await read(`${DOCS}/${slug}.mdx`)])
  )
)
const front = (source, name) => {
  const line =
    source.split('\n').find((one) => one.startsWith(`${name}: `)) ?? ''
  const value = line.slice(name.length + 2)
  return value.startsWith('"') ? JSON.parse(value) : value.replace(/^'|'$/g, '')
}
const scripted = files.filter(
  (slug) => slug.startsWith('components/') && /\sscript=/.test(sources[slug])
)
const components = markdownComponents({
  demo: (name) => demos.get(name),
  releases: parseChangelog(await read('CHANGELOG.md')),
  registryTable: () =>
    registry.items
      .filter((item) => item.type !== 'registry:block')
      .map(
        (item) => `- \`@vui/${item.name}\`: ${item.description ?? item.title}`
      )
      .join('\n'),
  scripted: () =>
    scripted
      .map((slug) => `- ${front(sources[slug], 'title')} (${slug})`)
      .join('\n')
})

/** The Vietnamese title and description of a page: people ask in Vietnamese too. */
const vietnamese = async (slug) => {
  const source = await read(`site/src/content/docs/${slug}.mdx`)
  return `${front(source, 'title')}. ${front(source, 'description')}`
}

/**
 * The docs import from the registry's copies; whoever has this command has the packages, so the same examples
 * import from them. Screens (`@/components/<block>`) come only from the registry and stay as they are.
 */
const fromPackages = (text) =>
  text
    .replace(
      /(['"])@\/components\/ui\/([\w-]+)\1/g,
      (_, quote, name) => `${quote}@homielab/vui-react/${name}${quote}`
    )
    .replace(
      /(['"])@\/lib\/([\w-]+)\1/g,
      (_, quote, name) =>
        `${quote}@homielab/${LIB_ENTRIES.includes(name) ? 'vui' : 'vui-react'}/${name}${quote}`
    )
    .replace(/`lib\/([\w-]+)`/g, (found, name) =>
      LIB_ENTRIES.includes(name) ? `\`@homielab/vui/${name}\`` : found
    )
    .replace(
      /^Install: `npx shadcn add (@vui\/[\w-]+)`\..*$/gm,
      'Install: `npm install @homielab/vui @homielab/vui-react`. To own the source instead: `npx shadcn add $1`, imported from `@/components/ui/…`.'
    )

const pages = []
for (const { label, items } of NAV) {
  for (const [slug] of items) {
    // A year of lunar dates and the end-user tools are for people, not for building
    if (
      !sources[slug] ||
      slug.startsWith('tools/') ||
      slug === 'changelog' ||
      slug === 'showcase'
    )
      continue
    const body = sources[slug].replace(/^---\n[\s\S]*?\n---\n/, '')
    pages.push({
      name: slug.replace('components/', ''),
      kind: slug.startsWith('components/') ? 'component' : 'page',
      group: label[1],
      title: front(sources[slug], 'title'),
      description: front(sources[slug], 'description'),
      vi: await vietnamese(slug),
      url: new URL(`/en/${slug}/`, site).href,
      text:
        slug === 'react'
          ? toMarkdown(body, components, site, previewVars)
          : fromPackages(toMarkdown(body, components, site, previewVars))
    })
  }
}
pages.push({
  name: 'skill',
  kind: 'page',
  group: 'Start',
  title: 'How to apply Vietnam UI',
  description:
    'Read first: set-up for each kind of project, tokens, meaning of colour, the signature, what to avoid, the final check.',
  url: new URL('/skill.md', site).href,
  text: skillMarkdown(
    (await read('skills/vui/SKILL.md')).replace(/^---\n[\s\S]*?\n---\n+/, ''),
    site
  )
})

// Classes and the data-* values each one is styled for: from the CSS, and from the markup the docs show
const css =
  `${await read('dist/vui.css')}\n${await read('dist/patterns.css')}\n${await read('dist/motion.css')}`.replace(
    /\/\*[\s\S]*?\*\//g,
    ''
  )
const markup = [
  ...pages.map((page) => page.text),
  await read('skills/vui/references/components.md'),
  await read('skills/vui/references/blocks.md')
].join('\n')
const classes = new Set(css.match(/(?<=\.)vui-[a-z0-9-]*[a-z0-9]/g))
for (const [, list] of markup.matchAll(/class(?:Name)?=["']([^"']+)["']/g))
  for (const name of list.split(/\s+/))
    if (/^vui-[a-z0-9-]*[a-z0-9]$/.test(name)) classes.add(name)
// Some parts carry a class with no style of its own, for the app to hang one on
for (const file of await readdir(path.join(root, 'registry/vui/ui'))) {
  for (const [, list] of (await read(`registry/vui/ui/${file}`)).matchAll(
    /className=(?:\{cx\()?'([^']+)'/g
  ))
    for (const name of list.split(' '))
      if (/^vui-[a-z0-9-]*[a-z0-9]$/.test(name)) classes.add(name)
}
const attributes = {}
const note = (name, attribute, value) =>
  ((attributes[name] ??= {})[attribute] ??= new Set()).add(value)
for (const [compound] of css.matchAll(
  /\.vui-[\w-]+(?:\.[\w-]+|\[[^\]]*\]|:where\([^)]*\)|:is\([^)]*\)|:not\([^)]*\))*/g
)) {
  const name = compound.match(/^\.(vui-[\w-]+)/)[1]
  for (const [, attribute, value] of compound.matchAll(
    /\[data-(variant|tone|size)='([^']+)'\]/g
  ))
    note(name, attribute, value)
}
for (const [tag] of markup.matchAll(/<\w+\s[^>]*class="[^"]*vui-[^>]*>/g)) {
  const names = tag.match(/class="([^"]*)"/)[1].split(/\s+/)
  for (const [, attribute, value] of tag.matchAll(
    /data-(variant|tone|size)="([^"]+)"/g
  ))
    for (const name of names)
      if (attributes[name]?.[attribute]) note(name, attribute, value)
}

// Props that take one of a few words: { Button: { variant: ['primary', …] } }
const choices = {}
for (const parts of Object.values(props)) {
  for (const part of parts) {
    for (const prop of part.props) {
      const type = prop.type.replace(/ \| undefined$/, '')
      if (!/^'[^']*'( \| '[^']*')+$/.test(type)) continue
      ;(choices[part.name] ??= {})[prop.name] = [
        ...type.matchAll(/'([^']*)'/g)
      ].map((m) => m[1])
    }
  }
}

const roles = new Map()
const walk = (node, at) => {
  for (const [key, value] of Object.entries(node)) {
    if (key.startsWith('$') || typeof value !== 'object') continue
    if ('$value' in value)
      roles.set(`vui-${[...at, key].join('-')}`, value.$description ?? '')
    else walk(value, [...at, key])
  }
}
walk(await json('src/tokens/themes/mai-dinh/light.json'), [])

const data = {
  version: pkg.version,
  site: site.href,
  pages,
  tokens: Object.entries(tokens.themes.light).map(([name, light]) => {
    const dark = tokens.themes.dark[name]
    // Pictures drawn into a token (tiles, the hoa thị) are long data URIs
    const short = (value) =>
      String(value).length > 120 ? '(drawing)' : String(value)
    return {
      name: `--${name}`,
      light: short(light),
      ...(dark === light ? {} : { dark: short(dark) }),
      ...(roles.get(name) ? { use: roles.get(name) } : {}),
      ...(roles.has(name) ? { semantic: true } : {})
    }
  }),
  icons: [
    ...UI_ICONS.map(({ name, en, vi }) => ({
      name,
      component: iconComponent(name),
      use: en,
      vi
    })),
    ...VN_ICON_STORIES.map(({ name, en, vi }) => ({
      name,
      component: `VnIcon name='${name}'`,
      use: en[0],
      vi: vi[0]
    }))
  ],
  check: {
    classes: [...classes].sort(),
    variables: [
      ...new Set([
        ...(css.match(/--vui-[\w-]*\w/g) ?? []),
        ...Object.keys(tokens.themes.light).map((name) => `--${name}`)
      ])
    ].sort(),
    attributes: Object.fromEntries(
      Object.entries(attributes).map(([name, own]) => [
        name,
        Object.fromEntries(
          Object.entries(own).map(([key, values]) => [key, [...values].sort()])
        )
      ])
    ),
    choices,
    modules,
    lib
  }
}
await writeFile(path.join(root, 'cli/data.json'), JSON.stringify(data))
console.log(
  `cli/data.json: ${pages.length} pages, ${data.tokens.length} tokens, ${data.icons.length} icons, ${classes.size} classes`
)
