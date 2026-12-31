// The MCP server: `npx @homielab/vui mcp`, JSON-RPC over stdin and stdout, one message per line. It reads
// cli/data.json only: no network, no files of the project. Speaks the stateless protocol (2026-07-28)
// and the ones before it that open with `initialize`.
import { createInterface } from 'node:readline'

import { checkCode } from './check.mjs'
import { findPage, searchIcons, searchPages, searchTokens } from './search.mjs'
import {
  iconLine,
  listText,
  pageText,
  problemLine,
  searchText,
  tokenTable
} from './text.mjs'

const MODERN = ['2026-07-28']
const LEGACY = ['2025-11-25', '2025-06-18', '2025-03-26', '2024-11-05']
const VERSION_KEY = 'io.modelcontextprotocol/protocolVersion'
const CAPABILITIES_KEY = 'io.modelcontextprotocol/clientCapabilities'

const INSTRUCTIONS =
  'Vietnam UI (vui): the documentation of this version, offline. Building or restyling a screen: read `skill` with get_docs once, then get_docs for each component before you write it; do not guess props, classes, tokens or icon names. Run check_code on what you wrote before you finish.'

const string = (description) => ({ type: 'string', description })
const input = (properties, required = []) => ({
  type: 'object',
  properties,
  required,
  additionalProperties: false
})

const TOOLS = [
  {
    name: 'list_components',
    title: 'List components',
    description:
      'Every Vietnam UI component by group, with one line on when to use it. Start here to choose components for a screen.',
    inputSchema: input({
      group: string(
        'Only this group: Basics, Forms, Feedback, Overlays, Navigation and data, Signature.'
      )
    }),
    run: (data, { group }) => listText(data, group)
  },
  {
    name: 'search_docs',
    title: 'Search the docs',
    description:
      'Finds components, guides and ready-made screens by words, in English or Vietnamese. Knows the names other libraries use (modal, sheet, data table…).',
    inputSchema: input(
      {
        query: string('What you need, e.g. "pick a date range" or "hộp thoại".')
      },
      ['query']
    ),
    run: (data, { query }) => searchText(searchPages(data, query), query)
  },
  {
    name: 'get_docs',
    title: 'Read docs pages',
    description:
      'Whole pages as Markdown: HTML markup, React usage, guidelines and the props of a component; or a guide such as `skill` (how to set up and design with Vietnam UI), `conventions`, `tailwind`, `shadcn`, `admin`, `blocks`.',
    inputSchema: input(
      {
        names: {
          type: 'array',
          items: { type: 'string' },
          minItems: 1,
          maxItems: 5,
          description: 'Page names, e.g. ["button", "date-picker"]. Up to 5.'
        }
      },
      ['names']
    ),
    run: (data, { names }) => {
      const pages = names.map((name) => [name, findPage(data, name)])
      const missing = pages.filter(([, page]) => !page).map(([name]) => name)
      if (missing.length === names.length)
        throw new Mistake(
          `No page called ${missing.join(', ')}. Use search_docs or list_components for the names.`
        )
      const text = [...new Set(pages.map(([, page]) => page).filter(Boolean))]
        .map(pageText)
        .join('\n\n---\n\n')
      return missing.length
        ? `${text}\n\n---\n\nNo page called ${missing.join(', ')}.`
        : text
    }
  },
  {
    name: 'get_tokens',
    title: 'Look up design tokens',
    description:
      'CSS variables with their light and dark values and what each is for. Use these instead of raw colours and sizes.',
    inputSchema: input({
      filter: string(
        'Words in the name or use, e.g. "text", "danger", "space", "radius". Empty: the semantic colours.'
      )
    }),
    run: (data, { filter = '' }) =>
      tokenTable(
        filter
          ? searchTokens(data, filter)
          : data.tokens.filter(
              (token) => token.semantic && token.name.startsWith('--vui-color')
            )
      )
  },
  {
    name: 'find_icons',
    title: 'Find icons',
    description:
      'Interface icons (names as in Lucide) and icons of Vietnamese life, by name or meaning, in English or Vietnamese.',
    inputSchema: input(
      { query: string('e.g. "delete", "xoá", "bánh chưng".') },
      ['query']
    ),
    run: (data, { query }) =>
      searchIcons(data, query).map(iconLine).join('\n') ||
      `No icon for "${query}". Try one plainer word.`
  },
  {
    name: 'check_code',
    title: 'Check code',
    description:
      'Finds classes, tokens, variants, imports and icon-only buttons that are wrong for Vietnam UI, and raw colours. Run it on each file you write or change.',
    inputSchema: input(
      {
        code: string('The whole file.'),
        filename: string(
          'Its name; the extension tells CSS from markup, e.g. "login.tsx".'
        )
      },
      ['code']
    ),
    run: (data, { code, filename = 'code.tsx' }) =>
      checkCode(data, code, filename)
        .map((problem) => problemLine(filename, problem))
        .join('\n') || 'No problems found.'
  }
]

/** An error of the one who asked, told in the tool's result so the model can correct itself. */
class Mistake extends Error {}

const list = TOOLS.map(({ run: _, ...tool }) => ({
  ...tool,
  annotations: {
    readOnlyHint: true,
    destructiveHint: false,
    idempotentHint: true,
    openWorldHint: false
  }
}))

/** Why the arguments do not fit the schema of a tool, or nothing. */
function misfit({ properties, required }, args) {
  for (const name of required)
    if (args[name] === undefined) return `\`${name}\` is missing.`
  for (const [name, value] of Object.entries(args)) {
    const wanted = Object.hasOwn(properties, name)
      ? properties[name]
      : undefined
    if (!wanted)
      return `There is no argument \`${name}\`; it takes ${Object.keys(properties).join(', ')}.`
    if (wanted.type === 'string' && typeof value !== 'string')
      return `\`${name}\` must be a string.`
    if (wanted.type === 'array') {
      if (!Array.isArray(value) || value.some((one) => typeof one !== 'string'))
        return `\`${name}\` must be a list of strings.`
      if (value.length < wanted.minItems || value.length > wanted.maxItems)
        return `\`${name}\` takes ${wanted.minItems} to ${wanted.maxItems} names.`
    }
  }
}

const problem = (code, message, more) =>
  Object.assign(new Error(message), { code, data: more })

/** The result for one request, or a thrown { code, message, data }. */
export function answer(data, { method, params = {} }) {
  const serverInfo = {
    name: 'vui',
    title: 'Vietnam UI',
    version: data.version,
    websiteUrl: data.site
  }
  const capabilities = { tools: {} }
  if (method === 'initialize') {
    const asked = params.protocolVersion
    return {
      protocolVersion: LEGACY.includes(asked) ? asked : LEGACY[0],
      capabilities,
      serverInfo,
      instructions: INSTRUCTIONS
    }
  }
  if (method === 'ping') return {}

  const version = params._meta?.[VERSION_KEY]
  const modern = version !== undefined || method === 'server/discover'
  if (modern) {
    if (typeof version !== 'string')
      throw problem(-32602, `_meta["${VERSION_KEY}"] is required`)
    if (!MODERN.includes(version))
      throw problem(-32022, 'Unsupported protocol version', {
        supported: [...MODERN, ...LEGACY],
        requested: version
      })
    if (
      typeof params._meta[CAPABILITIES_KEY] !== 'object' ||
      params._meta[CAPABILITIES_KEY] === null
    )
      throw problem(-32602, `_meta["${CAPABILITIES_KEY}"] is required`)
  }
  const reply = (result, cached = false) =>
    modern
      ? {
          resultType: 'complete',
          ...result,
          ...(cached ? { ttlMs: 3_600_000, cacheScope: 'public' } : {}),
          _meta: { 'io.modelcontextprotocol/serverInfo': serverInfo }
        }
      : result

  if (method === 'server/discover')
    return reply(
      {
        supportedVersions: [...MODERN, ...LEGACY],
        capabilities,
        instructions: INSTRUCTIONS
      },
      true
    )
  if (method === 'tools/list') return reply({ tools: list }, true)
  if (method === 'tools/call') {
    const tool = TOOLS.find(({ name }) => name === params.name)
    if (!tool) throw problem(-32602, `Unknown tool: ${params.name}`)
    const args = params.arguments ?? {}
    try {
      const wrong = misfit(tool.inputSchema, args)
      if (wrong) throw new Mistake(wrong)
      return reply({
        content: [{ type: 'text', text: tool.run(data, args) }],
        isError: false
      })
    } catch (error) {
      if (!(error instanceof Mistake)) throw error
      return reply({
        content: [{ type: 'text', text: error.message }],
        isError: true
      })
    }
  }
  throw problem(-32601, `Method not found: ${method}`)
}

/** Serves until the client closes stdin. */
export async function serve(
  data,
  input = process.stdin,
  output = process.stdout
) {
  const send = (message) =>
    output.write(`${JSON.stringify({ jsonrpc: '2.0', ...message })}\n`)
  for await (const line of createInterface({ input, crlfDelay: Infinity })) {
    if (!line.trim()) continue
    let message
    try {
      message = JSON.parse(line)
    } catch {
      send({ error: { code: -32700, message: 'Parse error' } })
      continue
    }
    const { id, method } = message ?? {}
    // A notification (no id) is never answered; every request here is done before the next is read, so nothing is left to cancel
    if (id === undefined) continue
    if (
      typeof method !== 'string' ||
      (typeof id !== 'string' && typeof id !== 'number')
    ) {
      send({
        id: typeof id === 'string' || typeof id === 'number' ? id : undefined,
        error: { code: -32600, message: 'Invalid request' }
      })
      continue
    }
    try {
      send({ id, result: answer(data, message) })
    } catch (error) {
      send({
        id,
        error: {
          code: error.code ?? -32603,
          message: error.message,
          ...(error.data ? { data: error.data } : {})
        }
      })
    }
  }
}
