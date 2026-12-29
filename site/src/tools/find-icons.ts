// The search of the Icon page.
import { khongDau } from '../../../registry/vui/lib/vi.ts'
import aliases from '../../../src/icons/ui-aliases.json' with { type: 'json' }
import { UI_ICONS, type UiIconEntry } from '../data/ui-icons.ts'

const others: Record<string, string[]> = {}
for (const [alias, name] of Object.entries(aliases)) (others[name] ??= []).push(alias)

const tidy = (text: string) => text.normalize('NFC').toLowerCase().replace(/[,\s]+/g, ' ').trim()

const WORDS = UI_ICONS.map((icon) => {
  const { vi, en, name } = icon
  return { icon, text: ` ${tidy([vi, en, name, name.replaceAll('-', ' '), name.replaceAll('-', ''), ...(others[name] ?? [])].join(' '))}` }
})

/**
 * Icons with a word that starts as the query does, by what they are for, their name or another
 * name (AlertCircle). Typed with marks, "cờ" finds the flag and not "công"; when nothing has
 * those marks, or without any, the marks do not count.
 */
export function findIcons(query: string): UiIconEntry[] {
  // "Icon" ends every component name, so it says nothing
  const wanted = tidy(query).replace(/icon$/, '')
  if (!wanted) return UI_ICONS
  const matches = (plain: (text: string) => string) =>
    WORDS.filter(({ text }) => plain(text).includes(` ${plain(wanted)}`)).map(({ icon }) => icon)
  const exact = khongDau(wanted) === wanted ? [] : matches((text) => text)
  return exact.length ? exact : matches(khongDau)
}
