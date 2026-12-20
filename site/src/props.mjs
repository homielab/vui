// The props tables of the component pages, from props.json
// (scripts/build-props.mjs writes it from registry/vui/ui/*.tsx).
import data from './props.json'

export const LABELS = {
  vi: {
    title: 'Props',
    head: ['Prop', 'Kiểu', 'Mặc định', 'Mô tả'],
    required: 'bắt buộc',
    also: 'Và mọi prop của',
    only: 'Nhận mọi prop của',
    none: 'Không có prop.',
    and: 'và'
  },
  en: {
    title: 'Props',
    head: ['Prop', 'Type', 'Default', 'Description'],
    required: 'required',
    also: 'And every prop of',
    only: 'Takes every prop of',
    none: 'No props.',
    and: 'and'
  }
}

/** The parts a component file exports, each with its own props. */
export function propsOf(name) {
  const parts = data[name]
  if (!parts) throw new Error(`props: no component "${name}" in props.json (run bun run build:props)`)
  return parts
}

/** "`<div>` and Base UI `Tabs.Root`" */
const list = (items, and) => (items.length > 1 ? `${items.slice(0, -1).join(', ')} ${and} ${items.at(-1)}` : (items[0] ?? ''))

/** The sentence under a table (or instead of it) naming whose props are passed on. */
export function inheritsLine(part, lang = 'vi') {
  const t = LABELS[lang] ?? LABELS.vi
  if (!part.inherits.length) return part.props.length ? '' : t.none
  return `${part.props.length ? t.also : t.only} ${list(part.inherits, t.and)}.`
}

/** [prop, type, default, description] of one prop; type and default are code. */
export function propRow(prop, lang = 'vi') {
  const t = LABELS[lang] ?? LABELS.vi
  return [prop.name, prop.type, prop.default ?? (prop.required ? t.required : ''), prop.description]
}

const cell = (text) => text.replaceAll('|', '\\|')
const code = (text) => (text ? `\`${cell(text)}\`` : '–')

/** The same tables as Markdown, for /llms-full.txt. */
export function propsMarkdown(name, lang = 'vi') {
  const t = LABELS[lang] ?? LABELS.vi
  const out = [`### ${t.title}`]
  for (const part of propsOf(name)) {
    out.push('', `#### ${part.name}`)
    if (part.props.length) {
      out.push('', `| ${t.head.join(' | ')} |`, '| --- | --- | --- | --- |')
      for (const prop of part.props) {
        const [prop_, type, fallback, description] = propRow(prop, lang)
        out.push(`| ${code(prop_)} | ${code(type)} | ${prop.default === undefined ? fallback || '–' : code(fallback)} | ${cell(description) || '–'} |`)
      }
    }
    const line = inheritsLine(part, lang)
    if (line) out.push('', line)
  }
  return out.join('\n')
}
