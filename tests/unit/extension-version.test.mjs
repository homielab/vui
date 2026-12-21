// The editor extensions (themes/vscode, themes/zed) share one version of their
// own, bumped whenever a file they publish changes.
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'

const root = path.dirname(path.dirname(path.dirname(fileURLToPath(import.meta.url))))
const MANIFEST = 'themes/vscode/package.json'
const PUBLISHED = ['themes/vscode', 'themes/zed']

const git = (...args) => execFileSync('git', args, { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] })
const { version } = JSON.parse(await readFile(path.join(root, MANIFEST), 'utf8'))

test('the Zed extension has the version of the VS Code extension', async () => {
  const toml = await readFile(path.join(root, 'themes/zed/extension.toml'), 'utf8')
  assert.equal(toml.match(/^version = "(.+)"$/m)?.[1], version, 'run `bun run build` after changing the version')
})

test('theme files changed since the last release come with a new extension version', (t) => {
  // The last release tag before this commit; none in a shallow clone or a tarball.
  let tag
  try {
    tag = git('tag', '--list', 'v*', '--merged', 'HEAD', '--no-contains', 'HEAD', '--sort=-v:refname').split('\n')[0]
  } catch {}
  if (!tag) return t.skip('no release tag to compare with')

  const changed = git('diff', '--name-only', tag, '--', ...PUBLISHED).trim()
  if (!changed) return
  const released = JSON.parse(git('show', `${tag}:${MANIFEST}`)).version
  assert.notEqual(
    version,
    released,
    `changed since ${tag}:\n${changed}\nBump "version" in ${MANIFEST}, run \`bun run build\` and add it to themes/vscode/CHANGELOG.md`,
  )
})
