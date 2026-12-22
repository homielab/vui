// CHANGELOG.md as data: the What's new page (components/Changelog.astro) and
// the feed (pages/changelog.xml.ts) are made from it. Pure functions, tested
// by tests/unit/changelog.test.mjs; content.config.ts reads the file.
import { REPO, SITE_NAME } from './seo.mjs'

/** The first version with a tag on GitHub; older ones have no release page. */
const FIRST_TAG = [0, 4, 0]

const SECTION_VI = {
  Added: 'Thêm mới',
  Changed: 'Thay đổi',
  Deprecated: 'Sắp bỏ',
  Removed: 'Đã bỏ',
  Fixed: 'Sửa lỗi',
  Security: 'Bảo mật',
  Breaking: 'Không tương thích bản cũ'
}

/** The heading of a section ("Added") in the page's language. */
export const sectionTitle = (title, lang) => (lang === 'vi' && SECTION_VI[title]) || title

const isTagged = (version) => {
  const parts = version.split('.').map((n) => parseInt(n, 10))
  const i = parts.findIndex((n, at) => n !== FIRST_TAG[at])
  return i < 0 || parts[i] > FIRST_TAG[i]
}

/**
 * The released versions, in the file's order (newest first). "Unreleased" is
 * left out. Lines before the first `###` are a section without a title.
 * Throws on a version heading that is not `## 1.2.3 - 2027-01-31`.
 */
export function parseChangelog(markdown) {
  const releases = []
  let sections = null
  let fenced = false
  for (const line of markdown.split(/\r?\n/)) {
    if (/^\s*```/.test(line)) fenced = !fenced
    const heading = fenced ? null : line.match(/^(##|###) (.+?)\s*$/)
    if (heading?.[1] === '##') {
      sections = null
      if (/^\[?unreleased\]?$/i.test(heading[2])) continue
      const [, version, date] = heading[2].match(/^(\d+\.\d+\.\d+(?:-[\w.]+)?) - (\d{4}-\d{2}-\d{2})$/) ?? []
      if (!version || Number.isNaN(Date.parse(date))) throw new Error(`CHANGELOG.md: "${line}" is not "## 1.2.3 - 2027-01-31"`)
      sections = []
      releases.push({
        version,
        date,
        anchor: `v${version.replaceAll('.', '-')}`,
        url: isTagged(version) ? `${REPO}/releases/tag/v${version}` : null,
        sections
      })
    } else if (sections) {
      if (heading) sections.push({ title: heading[2], lines: [] })
      else {
        if (sections.length === 0) sections.push({ title: null, lines: [] })
        sections.at(-1).lines.push(line)
      }
    }
  }
  return releases.map((release) => ({
    ...release,
    sections: release.sections.map(({ title, lines }) => ({ title, markdown: lines.join('\n').trim() })).filter((s) => s.markdown)
  }))
}

const xml = (text) => text.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`)

/**
 * RSS 2.0, one item per version.
 * @param {{ version: string, date: string, anchor: string, sections: { title: string | null, html: string }[] }[]} releases
 * @param {URL | string} site
 */
export function changelogRss(releases, site) {
  const page = new URL('/en/changelog/', site).href
  const items = releases.map(({ version, date, anchor, sections }) => {
    const link = `${page}#${anchor}`
    const html = sections.map((s) => `${s.title ? `<h3>${xml(s.title)}</h3>\n` : ''}${s.html}`).join('\n')
    return `    <item>
      <title>${SITE_NAME} ${xml(version)}</title>
      <link>${xml(link)}</link>
      <guid isPermaLink="true">${xml(link)}</guid>
      <pubDate>${new Date(date).toUTCString()}</pubDate>
      <description>${xml(html)}</description>
    </item>`
  })
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${SITE_NAME} releases</title>
    <link>${xml(page)}</link>
    <atom:link href="${xml(new URL('/changelog.xml', site).href)}" rel="self" type="application/rss+xml" />
    <description>What changed in each version of ${SITE_NAME}.</description>
    <language>en</language>
${items.join('\n')}
  </channel>
</rss>
`
}
