// /llms.txt and /llms-full.txt (https://llmstxt.org): the English docs as
// plain Markdown for AI assistants, in sidebar order.
import { NAV } from './navigation.mjs'

export const TITLE = 'Vietnam UI'
export const SUMMARY =
  'Vietnam UI (vui) is a design system built from Vietnamese materials (Lý dynasty celadon, lacquer, the lotus, the cinnabar seal): DTCG tokens, plain CSS with `vui-*` classes, a Tailwind CSS v4 theme, React components from npm (`@homielab/vui-react`) or a shadcn registry (`@vui`), editor and terminal themes. Two themes, Men ngọc (light) and Sơn mài (dark), both WCAG 2.2 AA.'

const LOCALE = 'en'

/** English docs entries grouped as the sidebar; pages outside it go last. */
export function sections(entries) {
  const pages = new Map(entries.filter((e) => e.id === LOCALE || e.id.startsWith(`${LOCALE}/`)).map((e) => [e.id, e]))
  const out = NAV.map(({ label: [, en], items }) => ({
    title: en,
    pages: items.map(([slug]) => pages.get(`${LOCALE}/${slug}`)).filter(Boolean)
  }))
  for (const s of out) for (const p of s.pages) pages.delete(p.id)
  if (pages.size) out.push({ title: 'More', pages: [...pages.values()].sort((a, b) => a.id.localeCompare(b.id)) })
  return out.filter((s) => s.pages.length)
}

export const pageUrl = (entry, site) => new URL(`/${entry.id}/`, site).href

/** The page's Markdown copy (src/pages/[...slug].md.ts). */
export const pageMdUrl = (entry, site) => new URL(`/${entry.id}.md`, site).href

/** Where an agent starts: skills/vui/SKILL.md, served by src/pages/skill.md.ts. */
export const skillUrl = (site) => new URL('/skill.md', site).href

export function llmsTxt(entries, site) {
  const lines = [`# ${TITLE}`, '', `> ${SUMMARY}`, '', `Building or restyling an interface with Vietnam UI? Read this first and follow it: ${skillUrl(site)}`, '', 'With a shell: `npx @homielab/vui docs <name>` reads one page offline and `npx @homielab/vui check <files>` finds wrong classes, tokens, variants and imports. As an MCP server: `npx -y @homielab/vui mcp`.', '', `The look in one file: ${new URL('/design.md', site).href}`, '', `Every link below is a page in Markdown. The whole documentation in one file (large): ${new URL('/llms-full.txt', site).href}`]
  for (const s of sections(entries)) {
    lines.push('', `## ${s.title}`, '')
    for (const p of s.pages) lines.push(`- [${p.data.title}](${pageMdUrl(p, site)})${p.data.description ? `: ${p.data.description}` : ''}`)
  }
  return `${lines.join('\n')}\n`
}

/** One docs page as Markdown; its links to other English pages lead to their Markdown copies. */
export function pageMarkdown(entry, site, components = {}, vars = {}) {
  const head = [`# ${entry.data.title}`, '']
  if (entry.data.description) head.push(`> ${entry.data.description}`, '')
  head.push(`Source: ${pageUrl(entry, site)}`, `How to apply Vietnam UI to a project: ${skillUrl(site)}`)
  const body = toMarkdown(entry.body ?? '', components, site, vars).replace(/\]\((https?:\/\/[^/)]+\/en\/[^)#]+)\/(#[^)]*)?\)/g, (link, url, hash = '') =>
    url.startsWith(new URL(`/${LOCALE}/`, site).href) ? `](${url}.md${hash})` : link
  )
  return `${head.join('\n')}\n\n${body}\n`
}

/** A skill file for the web: the files it names by relative path become full links. */
export const skillMarkdown = (text, site) =>
  text
    .replace(/`references\/([\w-]+\.md)`/g, (_, file) => new URL(`/skill/references/${file}`, site).href)
    .replace(/\]\(([\w-]+\.md)(#[^)]*)?\)/g, (_, file, hash = '') => `](${new URL(`/skill/references/${file}`, site).href}${hash})`)

export function llmsFullTxt(entries, site, components = {}, vars = {}) {
  const parts = [`# ${TITLE}\n\n> ${SUMMARY}`]
  for (const s of sections(entries)) {
    for (const p of s.pages) {
      const head = [`# ${p.data.title}`, '', `Source: ${pageUrl(p, site)}`]
      if (p.data.description) head.push('', `> ${p.data.description}`)
      parts.push(`${head.join('\n')}\n\n${toMarkdown(p.body ?? '', components, site, vars)}`)
    }
  }
  return `${parts.join('\n\n---\n\n').trim()}\n`
}

const FENCE = /^\s*(```|~~~)/
const attr = (tag, name) => {
  const found = [...tag.matchAll(/([\w-]+)=(?:"([^"]*)"|'([^']*)')/g)].find((one) => one[1] === name)
  return found?.[2] ?? found?.[3]
}

/** Finds the last line index of a top-level JS `export ...` statement starting at `start`. */
function exportEnd(lines, start) {
  let quote = null
  let inBlockComment = false
  const tpl = [] // stack of brace depths inside active template literals
  let paren = 0
  let bracket = 0
  let brace = 0
  for (let j = start; j < lines.length; j++) {
    const line = lines[j]
    for (let k = 0; k < line.length; k++) {
      const ch = line[k]
      const next = line[k + 1]
      if (inBlockComment) {
        if (ch === '*' && next === '/') {
          inBlockComment = false
          k++
        }
        continue
      }
      if (quote) {
        if (ch === '\\') k++
        else if (ch === quote) quote = null
        continue
      }
      if (tpl.length && tpl.at(-1) === 0) {
        if (ch === '\\') k++
        else if (ch === '`') tpl.pop()
        else if (ch === '$' && next === '{') {
          tpl[tpl.length - 1] = 1
          k++
        }
        continue
      }
      if (ch === '/' && next === '/') break
      if (ch === '/' && next === '*') {
        inBlockComment = true
        k++
        continue
      }
      if (ch === "'" || ch === '"') {
        quote = ch
        continue
      }
      if (ch === '`') {
        tpl.push(0)
        continue
      }
      if (tpl.length) {
        if (ch === '{') tpl[tpl.length - 1]++
        else if (ch === '}') tpl[tpl.length - 1]--
        continue
      }
      if (ch === '(') paren++
      else if (ch === ')') paren--
      else if (ch === '[') bracket++
      else if (ch === ']') bracket--
      else if (ch === '{') brace++
      else if (ch === '}') brace--
    }
    if (!quote && !inBlockComment && !tpl.length && paren <= 0 && bracket <= 0 && brace <= 0) {
      if (!/^\s*\./.test(lines[j + 1] ?? '')) return j
    }
  }
  return lines.length - 1
}

/**
 * MDX body → Markdown. Code fences stay as they are; a <Preview code={`…`} />
 * (or <Preview code={name} /> resolved from a plain template export or `vars`)
 * becomes an html code block; decorative HTML (`not-content`), imports and
 * `export` blocks go; wrapper components keep their content. `components` maps
 * a self-closing component name (or the opening tag of a wrapper) to a function
 * returning Markdown (others are dropped).
 * Root-relative links become absolute on `site`.
 */
export function toMarkdown(body, components = {}, site, vars = {}) {
  const lines = body.split('\n')
  const out = []
  const exports = new Map()
  let fence = null
  let dedent = 0
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]
    const trimmed = line.trim()
    if (fence) {
      out.push(line)
      if (trimmed.startsWith(fence)) fence = null
      continue
    }
    const open = line.match(FENCE)
    if (open) {
      fence = open[1]
      out.push(line)
      continue
    }
    if (/^import\s.+\sfrom\s/.test(trimmed)) continue
    if (/^export\s/.test(trimmed)) {
      const end = exportEnd(lines, i)
      const block = lines.slice(i, end + 1).join('\n').trim()
      const plain = block.match(/^export\s+const\s+([A-Za-z_$][\w$]*)\s*=\s*`([\s\S]*)`;?\s*$/)
      if (plain && !/(^|[^\\])\$\{/.test(plain[2])) {
        exports.set(plain[1], plain[2].replace(/\\`/g, '`'))
      }
      i = end
      continue
    }
    const preview = trimmed.match(/^<Preview\b[^`]*code=\{`(.*)$/)
    if (preview) {
      const block = [line]
      while (!/`\}\s*\/>$/.test(block.at(-1).trim()) && i + 1 < lines.length) block.push(lines[++i])
      const raw = block.join('\n')
      const shown = raw.match(/\bshown=\{`([\s\S]*?)`\}/)?.[1]
      const code = raw.match(/\bcode=\{`([\s\S]*?)`\}/)?.[1]
      const html = shown ?? code
      if (html !== undefined) out.push('```html', html, '```')
      continue
    }
    if (/^<Preview\b/.test(trimmed)) {
      const block = [line]
      while (!/\/>$/.test(block.at(-1).trim()) && i + 1 < lines.length) block.push(lines[++i])
      const raw = block.join('\n')
      const shownName = raw.match(/\bshown=\{([A-Za-z_$][\w$]*)\}/)?.[1]
      const codeName = raw.match(/\bcode=\{([A-Za-z_$][\w$]*)\}/)?.[1]
      const resolve = (name) => (name ? (exports.get(name) ?? (typeof vars[name] === 'string' ? vars[name] : undefined)) : undefined)
      const html = resolve(shownName) ?? resolve(codeName)
      if (html !== undefined) out.push('```html', html.trim(), '```')
      continue
    }
    if (/^<div\b[^>]*\bnot-content\b/.test(trimmed)) {
      let depth = 0
      for (; i < lines.length; i++) {
        // A self-closing <div … /> opens nothing
        depth += (lines[i].match(/<div\b/g) ?? []).length - (lines[i].match(/<div\b[^>]*\/>/g) ?? []).length - (lines[i].match(/<\/div>/g) ?? []).length
        if (depth <= 0) break
      }
      continue
    }
    const aside = trimmed.match(/^<Aside\b([^>]*)>(.*)<\/Aside>$/)
    if (aside) {
      const type = attr(aside[1], 'type') ?? 'note'
      out.push(`> **${type[0].toUpperCase()}${type.slice(1)}:** ${aside[2]}`)
      continue
    }
    const paired = trimmed.match(/^<([A-Z]\w*)\b([^>]*)>.*<\/\1>$/)
    if (paired) {
      const render = components[paired[1]]
      if (render) out.push(render(paired[2], site))
      continue
    }
    // A self-closing component, on one line or with its props on the lines below.
    const selfClosing = trimmed.match(/^<([A-Z]\w*)(\s.*|)$/)
    if (selfClosing && !selfClosing[2].includes('>')) {
      const props = [selfClosing[2]]
      while (!/\/>$/.test(props.at(-1).trim()) && i + 1 < lines.length) props.push(lines[++i])
      if (/\/>$/.test(props.at(-1).trim())) {
        const render = components[selfClosing[1]]
        const indent = line.match(/^\s*/)[0]
        if (render) out.push(...render(props.join('\n').replace(/\/>\s*$/, ''), site).split('\n').map((l) => (l ? indent + l : l)))
        continue
      }
      i -= props.length - 1
    }
    const oneLine = trimmed.match(/^<([A-Z]\w*)\b(.*)\/>$/)
    if (oneLine) {
      const render = components[oneLine[1]]
      if (render) out.push(render(oneLine[2], site))
      continue
    }
    const tag = trimmed.match(/^<\/?([A-Z]\w*)\b([^>]*)>$/)
    if (tag) {
      const label = attr(tag[2], 'label') ?? attr(tag[2], 'title')
      const render = components[tag[1]]
      if (trimmed.startsWith('</')) out.push('')
      else if (render) out.push(render(tag[2], site), '')
      else if (label) out.push(`**${label}**`, '')
      if (tag[1] === 'Card') dedent = trimmed.startsWith('</') ? 0 : line.search(/\S/) + 2
      continue
    }
    const text = dedent ? line.slice(Math.min(dedent, line.match(/^ */)[0].length)) : line
    out.push(site ? text.replace(/\]\(\//g, `](${new URL('/', site).href}`) : text)
  }
  return out.join('\n').replace(/\n{3,}/g, '\n\n').trim()
}

/** The semantic colours as a Markdown table (what <SemanticSwatches /> draws). */
export function semanticTable(semanticLight, themes, chart = false) {
  const rows = []
  const walk = (node, path) => {
    for (const [k, v] of Object.entries(node)) {
      if (k.startsWith('$') || typeof v !== 'object') continue
      if ('$value' in v) rows.push([`vui-${[...path, k].join('-')}`, v.$description ?? ''])
      else walk(v, [...path, k])
    }
  }
  walk(semanticLight, [])
  const colours = rows.filter(([name]) => name.startsWith('vui-color-') && name.startsWith('vui-color-chart-') === chart)
  return [
    '| Token | Men ngọc (light) | Sơn mài (dark) | Use |',
    '| --- | --- | --- | --- |',
    ...colours.map(([name, desc]) => `| \`--${name}\` | ${themes.light[name]} | ${themes.dark[name]} | ${desc} |`)
  ].join('\n')
}

/** The primitive hues and their scales (what <HueGallery /> draws). */
export function hueTable(themes) {
  const steps = ['50', '100', '200', '300', '400', '500', '600', '700', '800', '900', '950']
  const hues = Object.keys(themes.light).flatMap((name) => name.match(/^vui-color-([a-z]+)-50$/)?.[1] ?? [])
  return [
    `| Hue | ${steps.join(' | ')} |`,
    `| --- |${' --- |'.repeat(steps.length)}`,
    ...hues.map((hue) => `| \`${hue}\` | ${steps.map((step) => themes.light[`vui-color-${hue}-${step}`]).join(' | ')} |`)
  ].join('\n')
}

/** A photo on the origins page (what <OriginPhoto /> draws, without the sample boxes). */
export function originPhoto(props, site) {
  const src = attr(props, 'src')
  const url = site ? new URL(src, site).href : src
  const credit = attr(props, 'credit')
  const href = attr(props, 'href')
  return `![${attr(props, 'alt') ?? ''}](${url})${credit ? `\n\n${href ? `[${credit}](${href})` : credit}` : ''}`
}

/** The measured colours on the origins page (what <OriginSwatches /> draws), in order. */
export function originSwatches(props) {
  const items = [...props.matchAll(/\{\s*hex:\s*'([^']+)',\s*name:\s*'([^']+)'(?:,\s*note:\s*'([^']+)')?\s*\}/g)]
  const sep = /(^|\s)plain(\s|$)/.test(props) ? ' · ' : ' → '
  return items.map(([, hex, name, note]) => `${name} \`${hex}\`${note ? ` (${note})` : ''}`).join(sep)
}
