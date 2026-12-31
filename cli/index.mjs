#!/usr/bin/env node
// The `vui` command: the docs of this version offline, a check for UI code, and the MCP server. See HELP.
import { existsSync, readFileSync, statSync } from 'node:fs'
import { readdir, readFile } from 'node:fs/promises'
import path from 'node:path'
import { parseArgs } from 'node:util'

import { CHECKED_FILES, checkCode, declared } from './check.mjs'
import { CLIENTS, init } from './init.mjs'
import { serve } from './mcp.mjs'
import { findPage, searchIcons, searchPages, searchTokens } from './search.mjs'
import {
  iconLine,
  listText,
  pageText,
  problemLine,
  searchText,
  tokenTable
} from './text.mjs'

const HELP = `Vietnam UI: docs, checks and an MCP server for people and coding agents.

Usage: npx @homielab/vui <command>

  list [group]            components by group, with what each is for
  search <words>          find a component, guide or ready-made screen
  docs <name...>          read pages as Markdown: button, date-picker, skill, tailwind…
  tokens [words]          CSS variables with light and dark values
  icons <words>           find an icon by name or meaning
  check <files|folders>   wrong classes, tokens, variants, imports; raw colours
  design                  print DESIGN.md, the look in one file for design tools
  init                    set up the coding agents of this project (MCP server, AGENTS.md)
  mcp                     run the MCP server (stdin and stdout)

Options:
  --json                  list, search, tokens, icons, check: as JSON
  --strict                check: warnings fail too
  --client <names>        init: ${Object.keys(CLIENTS).join(', ')} (comma between them)
  --dry-run               init: only say what would change
  --version, --help`

const here = new URL('.', import.meta.url)
const fail = (message, code = 2) => {
  console.error(message)
  process.exitCode = code
}

function load() {
  try {
    return JSON.parse(readFileSync(new URL('data.json', here), 'utf8'))
  } catch {
    throw new Error(
      'cli/data.json is missing: this copy of @homielab/vui was not built for release. In the repository run `bun run build:all`.'
    )
  }
}

const count = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`

const SKIPPED = new Set([
  'node_modules',
  'dist',
  'build',
  'out',
  'coverage',
  'vendor'
])
/** The files to check: those named, and those with a known extension inside named folders. */
async function filesIn(target) {
  if (!existsSync(target)) throw new Error(`No file or folder ${target}`)
  if (!statSync(target).isDirectory()) return [target]
  const found = []
  for (const entry of await readdir(target, { withFileTypes: true })) {
    if (entry.name.startsWith('.') || SKIPPED.has(entry.name)) continue
    const file = path.join(target, entry.name)
    if (entry.isDirectory()) found.push(...(await filesIn(file)))
    else if (
      entry.isFile() &&
      CHECKED_FILES.test(entry.name) &&
      !/\.min\.|\.d\.ts$/.test(entry.name)
    )
      found.push(file)
  }
  return found
}

async function check(data, targets, { json, strict }) {
  const files = []
  for (const target of targets.length ? targets : ['.'])
    for (const file of await filesIn(target))
      files.push([file, await readFile(file, 'utf8')])
  const known = { variables: new Set(), classes: new Set() }
  for (const [, code] of files)
    for (const [kind, names] of Object.entries(declared(code)))
      for (const name of names) known[kind].add(name)
  const problems = files.flatMap(([file, code]) =>
    checkCode(data, code, file, known).map((problem) => ({ file, ...problem }))
  )
  const errors = problems.filter(({ level }) => level === 'error').length
  if (json) console.log(JSON.stringify(problems, null, 2))
  else {
    for (const problem of problems)
      console.log(problemLine(problem.file, problem))
    console.log(
      problems.length
        ? `\n${count(errors, 'error')}, ${count(problems.length - errors, 'warning')} in ${count(files.length, 'file')}`
        : `No problems in ${count(files.length, 'file')}`
    )
  }
  if (errors || (strict && problems.length)) process.exitCode = 1
}

async function main() {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: {
      json: { type: 'boolean' },
      strict: { type: 'boolean' },
      'dry-run': { type: 'boolean' },
      client: { type: 'string' },
      version: { type: 'boolean', short: 'v' },
      help: { type: 'boolean', short: 'h' }
    }
  })
  const [command, ...rest] = positionals
  const words = rest.join(' ')
  if (values.version)
    return console.log(
      JSON.parse(readFileSync(new URL('../package.json', here), 'utf8')).version
    )
  if (values.help || !command) return console.log(HELP)
  const print = (found, text) =>
    console.log(values.json ? JSON.stringify(found, null, 2) : text)
  const brief = ({ name, kind, group, title, description, url }) => ({
    name,
    kind,
    group,
    title,
    description,
    url
  })

  switch (command) {
    case 'mcp':
      return serve(load())
    case 'list': {
      const data = load()
      return print(
        data.pages.filter((page) => page.kind === 'component').map(brief),
        listText(data, words)
      )
    }
    case 'search': {
      if (!words) return fail('Search for what? e.g. vui search date range')
      const found = searchPages(load(), words)
      return print(
        found.map(({ page }) => brief(page)),
        searchText(found, words)
      )
    }
    case 'docs': {
      if (!rest.length)
        return fail('Which page? e.g. vui docs button (vui list shows them)')
      const data = load()
      for (const name of rest) {
        const page = findPage(data, name)
        if (page) console.log(`${pageText(page)}\n`)
        else
          fail(
            `No page called ${name}.\n${searchText(searchPages(data, name, 3), name)}`,
            1
          )
      }
      return
    }
    case 'tokens': {
      const found = searchTokens(load(), words)
      return print(found, tokenTable(found))
    }
    case 'icons': {
      if (!words) return fail('Which icon? e.g. vui icons delete')
      const found = searchIcons(load(), words)
      return print(
        found,
        found.map(iconLine).join('\n') || `No icon for "${words}".`
      )
    }
    case 'check':
      return check(load(), rest, values)
    case 'design':
      return console.log(
        readFileSync(new URL('../dist/DESIGN.md', here), 'utf8').trimEnd()
      )
    case 'init': {
      const clients =
        values.client
          ?.split(',')
          .map((name) => name.trim())
          .filter(Boolean) ?? []
      const unknown = clients.filter((name) => !Object.hasOwn(CLIENTS, name))
      if (unknown.length)
        return fail(
          `No client ${unknown.join(', ')}. Choose from ${Object.keys(CLIENTS).join(', ')}.`
        )
      return console.log(
        (
          await init(process.cwd(), clients, { dryRun: values['dry-run'] })
        ).join('\n')
      )
    }
    default:
      fail(`No command ${command}.\n\n${HELP}`)
  }
}

main().catch((error) => fail(error.message))
