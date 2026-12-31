// The `vui` command, its check and its MCP server (cli/). Needs cli/data.json (bun run build:ai).
import assert from 'node:assert/strict'
import { execFileSync, spawn, spawnSync } from 'node:child_process'
import { mkdtemp, mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'

import { checkCode } from '../../cli/check.mjs'
import { answer } from '../../cli/mcp.mjs'
import {
  findPage,
  searchIcons,
  searchPages,
  searchTokens
} from '../../cli/search.mjs'

const root = fileURLToPath(new URL('../..', import.meta.url))
const bin = path.join(root, 'cli/index.mjs')
const json = async (file) =>
  JSON.parse(await readFile(path.join(root, file), 'utf8'))
const data = await json('cli/data.json')
const rules = (code, file = 'a.tsx') =>
  checkCode(data, code, file).map(({ line, rule }) => `${line} ${rule}`)

test('every component of the docs is there, as Markdown with its props', async () => {
  const { COMPONENTS } = await import('../../site/src/navigation.mjs')
  assert.deepEqual(
    data.pages
      .filter((page) => page.kind === 'component')
      .map((page) => page.name),
    COMPONENTS
  )
  assert.equal(data.version, (await json('package.json')).version)
  for (const page of data.pages) {
    assert.ok(page.text.length > 100 && page.description, page.name)
    assert.doesNotMatch(
      page.text.replace(/```[\s\S]*?```/g, ''),
      /^<(Preview|PropsTable|ReactDemo)/m,
      page.name
    )
  }
  assert.match(findPage(data, 'button').text, /#### Button/)
})

test('a component is found by its name, by what others call it, and in Vietnamese', () => {
  for (const [asked, name] of [
    ['DatePicker', 'date-picker'],
    ['components/button.md', 'button'],
    ['modal', 'dialog'],
    ['sheet', 'drawer'],
    ['constructor', undefined]
  ]) {
    assert.equal(findPage(data, asked)?.name, name, asked)
  }
  assert.equal(searchPages(data, 'hộp thoại')[0].page.name, 'dialog')
  assert.equal(searchPages(data, 'chọn ngày')[0].page.name, 'date-picker')
  assert.deepEqual(searchPages(data, '?!'), [])
  assert.ok(searchIcons(data, 'xoá').some((icon) => icon.name === 'trash-2'))
  assert.ok(searchTokens(data, 'danger')[0].semantic)
})

test('examples import from the packages, which whoever runs the command has', () => {
  const { text } = findPage(data, 'search-input')
  assert.match(text, /from '@homielab\/vui-react\/search-input'/)
  assert.match(text, /from '@homielab\/vui\/vi'/)
  assert.doesNotMatch(text, /@\/(components\/ui|lib)\/[\w-]+'/)
})

test('names in the search aliases lead to real components', async () => {
  const source = await readFile(path.join(root, 'cli/search.mjs'), 'utf8')
  const table = source.match(/const ALIASES = \{([\s\S]*?)\n\}/)[1]
  for (const [, name] of table.matchAll(/: '([^']+)'/g))
    assert.equal(findPage(data, name)?.name, name)
})

test('check: what does not exist is an error, on its line', () => {
  assert.deepEqual(
    rules(
      `<div class="vui-crad">\n<button class="vui-btn" data-variant="ghost">Lưu</button>`,
      'a.html'
    ),
    ['1 unknown-class', '2 unknown-variant']
  )
  assert.deepEqual(
    rules(
      `import { Button, Modal } from '@homielab/vui-react'\nconst a = <Button variant='outline' onClick={() => a > b}>x</Button>`
    ),
    ['1 unknown-import', '2 unknown-variant']
  )
  assert.deepEqual(
    rules(`import { A } from '@homielab/vui-react/date-pickr'`),
    ['1 unknown-import']
  )
  assert.deepEqual(
    rules(
      `import { khongDauu } from '@homielab/vui/vi'\nimport { VietQR } from '@homielab/vui-react/vietqr'`
    ),
    ['1 unknown-import']
  )
  assert.deepEqual(rules('.a { padding: var(--vui-spce-5) }', 'a.css'), [
    '1 unknown-token'
  ])
  assert.deepEqual(rules(`<p className={cn('vui-hint', on && 'vui-hnt')} />`), [
    '1 unknown-class'
  ])
  assert.deepEqual(
    rules('<button class="vui-btn" data-icon><svg></svg></button>', 'a.html'),
    ['1 nameless-button']
  )
  const [first] = checkCode(
    data,
    `<button class="vui-btn" data-variant="destructive">x</button>`,
    'a.html'
  )
  assert.match(first.message, /Did you mean `danger`/)
  assert.match(
    checkCode(data, 'a{color:var(--vui-color-danger)}', 'a.css')[0].message,
    /`--vui-color-danger-default`/
  )
})

test('check: raw colours are warnings, except where a token is defined', () => {
  assert.deepEqual(
    rules('.a { color: #fff; --brand: #000; background: url(#fff) }', 'a.css'),
    ['1 raw-colour']
  )
  assert.deepEqual(
    rules(`<p style={{ color: '#fff' }} />\n<p className='bg-[#ffffff]' />`),
    ['1 raw-colour', '2 raw-colour']
  )
})

test('check: leaves alone what it cannot know', () => {
  for (const code of [
    '<p style={{ color: `var(--vui-color-${tone}-default)` }} />',
    '<p className={`vui-tag-${size}`} />',
    "import { Button } from '@/components/ui/button'\nconst a = <Button variant='outline' asChild />",
    "import { Dialog, Sheet } from '@/components/ui/dialog'",
    '<!-- <div class="vui-nope"> -->',
    '<div class="vui-nope"></div> <!-- vui-check-ignore -->',
    '<button class="vui-btn" data-icon><svg></svg><span class="vui-sr-only">Đóng</span></button>',
    '<div class="my-vui-card"><a href="#fade">#fade</a></div>',
    '<style>.vui-mine { --vui-mine: 1px }</style><b class="vui-mine" style="top: var(--vui-mine)"></b>'
  ]) {
    assert.deepEqual(rules(code), [], code)
  }
})

test('check: every example of the docs passes, and so do the starter projects and the components', () => {
  for (const page of data.pages) {
    for (const [, kind, code] of page.text.matchAll(
      /^[ \t]*```(html|tsx|css)\n([\s\S]*?)^[ \t]*```/gm
    )) {
      assert.deepEqual(checkCode(data, code, `x.${kind}`), [], page.name)
    }
  }
  execFileSync(
    process.execPath,
    [bin, 'check', '--strict', 'examples', 'registry', 'packages/admin/src'],
    { cwd: root }
  )
})

const meta = (version = '2026-07-28') => ({
  'io.modelcontextprotocol/protocolVersion': version,
  'io.modelcontextprotocol/clientCapabilities': {}
})

test('MCP: answers clients of the handshake and of the stateless protocol', () => {
  const old = answer(data, {
    method: 'initialize',
    params: { protocolVersion: '2025-06-18' }
  })
  assert.equal(old.protocolVersion, '2025-06-18')
  assert.equal(
    answer(data, { method: 'initialize', params: { protocolVersion: 'x' } })
      .protocolVersion,
    '2025-11-25'
  )
  assert.equal(answer(data, { method: 'tools/list' }).resultType, undefined)
  const now = answer(data, {
    method: 'server/discover',
    params: { _meta: meta() }
  })
  assert.equal(now.resultType, 'complete')
  assert.ok(
    now.supportedVersions.includes('2026-07-28') &&
      now.ttlMs &&
      now._meta['io.modelcontextprotocol/serverInfo'].version === data.version
  )
  assert.throws(
    () =>
      answer(data, {
        method: 'tools/list',
        params: { _meta: meta('1900-01-01') }
      }),
    { code: -32022 }
  )
  assert.throws(() => answer(data, { method: 'server/discover' }), {
    code: -32602
  })
  assert.throws(() => answer(data, { method: 'nope' }), { code: -32601 })
})

test('MCP: each tool works, and tells the model what was wrong with a call', () => {
  const call = (name, args) =>
    answer(data, { method: 'tools/call', params: { name, arguments: args } })
  const good = {
    list_components: { group: 'forms' },
    search_docs: { query: 'date' },
    get_docs: { names: ['button', 'nope'] },
    get_tokens: {},
    find_icons: { query: 'search' },
    check_code: { code: '<i class="vui-nope"/>' }
  }
  for (const { name } of answer(data, { method: 'tools/list' }).tools) {
    const result = call(name, good[name])
    assert.equal(result.isError, false, name)
    assert.ok(result.content[0].text.length > 20, name)
  }
  for (const [name, args] of [
    ['get_docs', { names: ['nope'] }],
    ['get_docs', { names: 'button' }],
    ['search_docs', {}],
    ['get_tokens', { word: 'x' }]
  ]) {
    assert.equal(call(name, args).isError, true)
  }
  assert.throws(() => call('nope', {}), { code: -32602 })
})

test('MCP over stdio: one line per answer, silence for notifications, ends with its input', async () => {
  const server = spawn(process.execPath, [bin, 'mcp'], {
    stdio: ['pipe', 'pipe', 'inherit']
  })
  let out = ''
  server.stdout.on('data', (chunk) => (out += chunk))
  const done = new Promise((resolve) => server.on('close', resolve))
  server.stdin.end(
    [
      '{"jsonrpc":"2.0","id":1,"method":"ping"}',
      '{"jsonrpc":"2.0","method":"notifications/initialized"}',
      'not json',
      '{"jsonrpc":"2.0","id":"b","method":"tools/list"}'
    ].join('\n')
  )
  assert.equal(await done, 0)
  const lines = out
    .trim()
    .split('\n')
    .map((line) => JSON.parse(line))
  assert.deepEqual(
    lines.map((line) => line.id ?? line.error.code),
    [1, -32700, 'b']
  )
})

test('init: adds to what a project has, twice changes nothing, and does not touch what it cannot read', async () => {
  const dir = await mkdtemp(path.join(tmpdir(), 'vui-init-'))
  const init = (...args) =>
    execFileSync(process.execPath, [bin, 'init', ...args], {
      cwd: dir,
      encoding: 'utf8'
    })
  const at = (file) => readFile(path.join(dir, file), 'utf8')
  try {
    await mkdir(path.join(dir, '.vscode'))
    await writeFile(
      path.join(dir, '.mcp.json'),
      '{"mcpServers":{"other":{"command":"x"}}}'
    )
    await writeFile(path.join(dir, '.vscode/mcp.json'), '{ // mine\n}')
    await writeFile(path.join(dir, 'AGENTS.md'), '# Mine\n')
    assert.match(init('--dry-run'), /would be updated/)
    assert.equal(await at('AGENTS.md'), '# Mine\n')
    assert.match(init(), /left alone/)
    assert.deepEqual(
      Object.keys(JSON.parse(await at('.mcp.json')).mcpServers),
      ['other', 'vui']
    )
    assert.equal(await at('.vscode/mcp.json'), '{ // mine\n}')
    const agents = await at('AGENTS.md')
    assert.match(agents, /^# Mine\n\n<!-- vui:start -->/)
    init('--client', 'claude,codex')
    init('--client', 'claude,codex')
    assert.equal(await at('AGENTS.md'), agents)
    assert.equal(
      (await at('.codex/config.toml')).match(/\[mcp_servers\.vui\]/g).length,
      1
    )
  } finally {
    await rm(dir, { recursive: true })
  }
})

test('the command says what went wrong and fails', () => {
  const run = (...args) =>
    spawnSync(process.execPath, [bin, ...args], { cwd: root, encoding: 'utf8' })
  assert.equal(run('docs', 'buton').status, 1)
  assert.equal(run('nope').status, 2)
  assert.equal(run('check', 'no-such-folder').status, 2)
  assert.equal(run('init', '--client', 'nope').status, 2)
  assert.match(run('docs', 'modal').stdout, /^# Dialog/)
  assert.match(run('design').stdout, /^---\nversion: "alpha"/)
})

test('the package brings the command and its data', () => {
  const list = execFileSync(
    'bun',
    ['pm', 'pack', '--dry-run', '--ignore-scripts'],
    { cwd: root, encoding: 'utf8' }
  )
  for (const file of ['cli/index.mjs', 'cli/data.json', 'dist/DESIGN.md'])
    assert.ok(list.includes(file), file)
})
