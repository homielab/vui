// The answers of the CLI and the MCP server, as text a person and a model both read.
import { slug } from './search.mjs'

export const pageText = (page) =>
  `# ${page.title}\n\n> ${page.description}\n\nPage: ${page.url}\n\n${page.text}`

/** Components by group: "- date-picker: A typed date…". */
export function listText(data, group) {
  const components = data.pages.filter(
    (page) =>
      page.kind === 'component' && (!group || slug(page.group) === slug(group))
  )
  if (!components.length)
    return `No group "${group}". Groups: ${[...new Set(data.pages.filter((page) => page.kind === 'component').map((page) => page.group))].join(', ')}.`
  const groups = Map.groupBy
    ? Map.groupBy(components, (page) => page.group)
    : components.reduce(
        (all, page) =>
          all.set(page.group, [...(all.get(page.group) ?? []), page]),
        new Map()
      )
  return [...groups]
    .map(
      ([name, pages]) =>
        `## ${name}\n\n${pages.map((page) => `- ${page.name}: ${page.description}`).join('\n')}`
    )
    .join('\n\n')
}

export const searchText = (found, query) =>
  found.length
    ? found
        .map(
          ({ page, line }) =>
            `- ${page.name} (${page.kind === 'component' ? 'component' : 'guide'}): ${page.description}${line && line !== page.description ? `\n  ${line}` : ''}`
        )
        .join('\n')
    : `Nothing for "${query}". Try fewer or plainer words, or list the components.`

export const tokenTable = (tokens) =>
  tokens.length
    ? [
        '| Token | Light | Dark | Use |',
        '| --- | --- | --- | --- |',
        ...tokens.map(
          (token) =>
            `| \`${token.name}\` | ${token.light} | ${token.dark ?? 'same'} | ${token.use ?? ''} |`
        )
      ].join('\n')
    : 'No token has those words.'

export const iconLine = (icon) =>
  `- ${icon.name}: \`<${icon.component} />\` ${icon.use}`

export const problemLine = (file, { line, column, level, rule, message }) =>
  `${file}:${line}:${column} ${level} ${message} (${rule})`
