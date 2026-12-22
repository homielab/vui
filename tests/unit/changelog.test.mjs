// The What's new page and its feed are made from CHANGELOG.md.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'

import { changelogRss, parseChangelog, sectionTitle } from '../../site/src/changelog.mjs'

const file = readFileSync(new URL('../../CHANGELOG.md', import.meta.url), 'utf8')
const released = [...file.matchAll(/^## (\d\S*)/gm)].map((m) => m[1])

test('every version in CHANGELOG.md is read, with a date and notes', () => {
  const releases = parseChangelog(file)
  assert.deepEqual(releases.map((r) => r.version), released)
  for (const { version, sections } of releases) assert.ok(sections.length > 0, version)
})

test('a version added to CHANGELOG.md appears first; Unreleased does not', () => {
  const fake = '## 99.1.0 - 2099-01-31\n\nHello.\n\n### Added\n\n- One.\n\n```md\n## not a version\n```\n\n### Fixed\n\n- Two.\n\n'
  const at = file.indexOf(`## ${released[0]}`)
  const releases = parseChangelog(file.slice(0, at) + fake + file.slice(at))
  assert.equal(releases.length, released.length + 1)
  const [first] = releases
  assert.equal(first.version, '99.1.0')
  assert.equal(first.date, '2099-01-31')
  assert.match(first.url, /\/releases\/tag\/v99\.1\.0$/)
  assert.deepEqual(first.sections, [
    { title: null, markdown: 'Hello.' },
    { title: 'Added', markdown: '- One.\n\n```md\n## not a version\n```' },
    { title: 'Fixed', markdown: '- Two.' }
  ])
})

test('a version heading without a date stops the build', () => {
  assert.throws(() => parseChangelog('## 1.0.0\n\n- One.\n'), /1\.0\.0/)
  assert.throws(() => parseChangelog('## 1.0.0 - 2027-13-45\n\n- One.\n'), /1\.0\.0/)
})

test('versions from before the first tag have no release link', () => {
  const urls = parseChangelog(['0.3.9', '0.4.0', '0.10.0', '1.0.0'].map((v) => `## ${v} - 2027-01-01\n\n- One.\n`).join('\n')).map((r) => r.url)
  assert.deepEqual(urls.map(Boolean), [false, true, true, true])
})

test('every section heading in CHANGELOG.md has a Vietnamese name', () => {
  const titles = new Set(parseChangelog(file).flatMap((r) => r.sections.map((s) => s.title)).filter(Boolean))
  for (const title of titles) assert.notEqual(sectionTitle(title, 'vi'), title)
})

test('the feed has one item per version, with guid and pubDate, and escapes its HTML', () => {
  const releases = parseChangelog(file).map((r) => ({ ...r, sections: r.sections.map((s) => ({ title: s.title, html: `<p>${r.version} & "more"</p>` })) }))
  const rss = changelogRss(releases, 'https://vui.homielab.com')
  const items = rss.match(/<item>[\s\S]*?<\/item>/g)
  assert.equal(items.length, released.length)
  const guids = items.map((item) => item.match(/<guid[^>]*>([^<]+)<\/guid>/)[1])
  assert.equal(new Set(guids).size, released.length)
  for (const [i, item] of items.entries()) {
    assert.equal(new Date(item.match(/<pubDate>([^<]+)<\/pubDate>/)[1]).toISOString().slice(0, 10), releases[i].date)
    assert.doesNotMatch(item.match(/<description>([\s\S]*?)<\/description>/)[1], /[<"]|&(?!#\d+;)/)
  }
})
