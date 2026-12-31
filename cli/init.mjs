// `vui init`: tells the coding agents of a project about Vietnam UI. Adds the MCP server to each agent's own config and
// a short block to AGENTS.md; what is already in those files stays.
import { existsSync } from 'node:fs'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'

const COMMAND = ['npx', '-y', '@homielab/vui', 'mcp']
const [command, ...args] = COMMAND

const json = (file, key, value) => ({
  file,
  snippet: JSON.stringify({ [key]: { vui: value } }, null, 2),
  merge: (old) => ({ ...old, [key]: { ...old[key], vui: value } })
})
export const CLIENTS = {
  claude: {
    ...json('.mcp.json', 'mcpServers', { command, args }),
    signs: ['.claude', 'CLAUDE.md', '.mcp.json']
  },
  cursor: {
    ...json('.cursor/mcp.json', 'mcpServers', { command, args }),
    signs: ['.cursor']
  },
  vscode: {
    ...json('.vscode/mcp.json', 'servers', { type: 'stdio', command, args }),
    signs: ['.vscode', '.github/copilot-instructions.md']
  },
  gemini: {
    ...json('.gemini/settings.json', 'mcpServers', { command, args }),
    signs: ['.gemini', 'GEMINI.md']
  },
  opencode: {
    ...json('opencode.json', 'mcp', { type: 'local', command: COMMAND }),
    signs: ['opencode.json', '.opencode']
  },
  codex: {
    file: '.codex/config.toml',
    snippet: `[mcp_servers.vui]\ncommand = "${command}"\nargs = ${JSON.stringify(args)}\n`,
    signs: ['.codex']
  }
}

const START = '<!-- vui:start -->'
const END = '<!-- vui:end -->'
const RULES = `${START}
## Vietnam UI

The interface of this project uses Vietnam UI (\`@homielab/vui\`).

- Before designing or restyling a screen, read \`npx @homielab/vui docs skill\`.
- Before using a component, read its page: \`npx @homielab/vui docs <name>\` (\`list\` and \`search <words>\` find the name). Do not guess props, classes, tokens or icon names.
- Colours, space and radius come from tokens (\`npx @homielab/vui tokens <word>\`), never raw values.
- After changing UI code, run \`npx @homielab/vui check <files>\` and fix what it reports.
- With the \`vui\` MCP server connected, use its tools instead of these commands.
${END}`

const read = async (file) =>
  existsSync(file) ? readFile(file, 'utf8') : undefined

/** Writes the files; returns one line on each for the person who ran it. */
export async function init(dir, wanted, { dryRun = false } = {}) {
  const chosen = wanted.length
    ? wanted
    : Object.keys(CLIENTS).filter((name) =>
        CLIENTS[name].signs.some((sign) => existsSync(path.join(dir, sign)))
      )
  const said = []
  const put = async (file, before, after) => {
    if (before === after) return said.push(`${file}: already up to date`)
    if (!dryRun) {
      await mkdir(path.dirname(path.join(dir, file)), { recursive: true })
      await writeFile(path.join(dir, file), after)
    }
    said.push(
      `${file}: ${dryRun ? 'would be ' : ''}${before === undefined ? 'created' : 'updated'}`
    )
  }

  for (const name of chosen.length ? chosen : ['claude']) {
    const { file, snippet, merge } = CLIENTS[name]
    const before = await read(path.join(dir, file))
    if (!merge) {
      if (before?.includes('[mcp_servers.vui]'))
        said.push(`${file}: already up to date`)
      else
        await put(
          file,
          before,
          before?.trim() ? `${before.trimEnd()}\n\n${snippet}` : snippet
        )
      continue
    }
    let old = {}
    try {
      if (before?.trim()) old = JSON.parse(before)
      if (typeof old !== 'object' || old === null || Array.isArray(old))
        throw new Error('not an object')
    } catch {
      // Comments, or a mistake of its own: not ours to rewrite
      said.push(
        `${file}: left alone, it is not plain JSON. Add this yourself:\n${snippet}`
      )
      continue
    }
    const after = merge(old)
    await put(
      file,
      before,
      JSON.stringify(after) === JSON.stringify(old)
        ? before
        : `${JSON.stringify(after, null, 2)}\n`
    )
  }

  const agents = await read(path.join(dir, 'AGENTS.md'))
  const from = agents?.indexOf(START) ?? -1
  const to = agents?.indexOf(END) ?? -1
  const after =
    from >= 0 && to > from
      ? agents.slice(0, from) + RULES + agents.slice(to + END.length)
      : agents?.trim()
        ? `${agents.trimEnd()}\n\n${RULES}\n`
        : `${RULES}\n`
  await put('AGENTS.md', agents, after)
  return said
}
