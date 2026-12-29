// The icon grid of the Icon page: search by what an icon is for (Vietnamese marks or not) or by its name, press one to copy it.
import { useState, type ComponentType, type MouseEvent } from 'react'

import { khongDau } from '../../../registry/vui/lib/vi'
import type { IconProps } from '../../../registry/vui/ui/icon'
import * as icons from '../../../registry/vui/ui/icons'
import { Input } from '../../../registry/vui/ui/input'
import { Toggle, ToggleGroup } from '../../../registry/vui/ui/toggle-group'
import { UI_ICONS, iconComponent } from '../data/ui-icons'

const TEXT = {
  vi: {
    search: 'Tìm icon',
    hint: 'Gõ việc cần làm hay tên icon, có dấu hay không dấu đều được: "xoá", "gio hang", "trash".',
    format: 'Bấm vào icon để chép',
    groups: { action: 'Thao tác', nav: 'Điều hướng', status: 'Trạng thái và thời gian', people: 'Con người và liên lạc', content: 'Nội dung và âm thanh', things: 'Mua bán, nơi chốn, thiết bị' },
    count: (n: number) => `${n} icon`,
    none: 'Không có icon nào khớp. Thử một từ ngắn hơn.',
    copy: (format: string, title: string) => `Chép ${format}: ${title}`,
    copied: (format: string, title: string) => `Đã chép ${format} của ${title}`,
    done: (format: string) => `Đã chép ${format}`,
    failed: 'Không chép được. Hãy lấy file SVG trong gói @homielab/vui.'
  },
  en: {
    search: 'Find an icon',
    hint: 'By what it is for or by its name, in English or Vietnamese: "delete", "basket", "trash".',
    format: 'Press an icon to copy',
    groups: { action: 'Actions', nav: 'Navigation', status: 'Status and time', people: 'People and contact', content: 'Content and sound', things: 'Shopping, places, devices' },
    count: (n: number) => (n === 1 ? '1 icon' : `${n} icons`),
    none: 'No icon matches. Try a shorter word.',
    copy: (format: string, title: string) => `Copy ${format}: ${title}`,
    copied: (format: string, title: string) => `Copied the ${format} of ${title}`,
    done: (format: string) => `${format} copied`,
    failed: 'Could not copy. Take the SVG file from the @homielab/vui package.'
  }
}

type Format = 'SVG' | 'JSX'

const all = icons as Record<string, ComponentType<IconProps>>

const svgSource = (d: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>`

/**
 * Icons with a word that starts as the query does. Typed with marks, "cờ" finds the flag and not
 * "công"; when nothing has those marks, or without any, the marks do not count.
 */
function findIcons(query: string) {
  // "Icon" ends every component name, so it says nothing
  const wanted = query.normalize('NFC').toLowerCase().trim().replace(/icon$/, '')
  if (!wanted) return UI_ICONS
  const matches = (plain: (text: string) => string) =>
    UI_ICONS.filter(({ vi, en, name }) =>
      plain(` ${vi} ${en} ${name} ${name.replaceAll('-', ' ')} ${name.replaceAll('-', '')}`.normalize('NFC').toLowerCase().replaceAll(',', '')).includes(` ${plain(wanted)}`)
    )
  const exact = khongDau(wanted) === wanted ? [] : matches((text) => text)
  return exact.length ? exact : matches(khongDau)
}

export default function UiIconGrid({ lang = 'vi' }: { lang?: 'vi' | 'en' }) {
  const t = TEXT[lang]
  const [query, setQuery] = useState('')
  const [format, setFormat] = useState<Format>('JSX')
  const [message, setMessage] = useState('')
  const [copied, setCopied] = useState<string | null>(null)
  const found = findIcons(query)

  async function copy(event: MouseEvent<HTMLButtonElement>, name: string, title: string) {
    const d = event.currentTarget.querySelector('path')?.getAttribute('d') ?? ''
    try {
      await navigator.clipboard.writeText(format === 'JSX' ? `<${iconComponent(name)} />` : svgSource(d))
      setMessage(t.copied(format, title))
      setCopied(name)
    } catch {
      setMessage(t.failed)
      setCopied(null)
    }
  }

  return (
    <div className='vui-tool-body'>
      <Input
        type='search'
        label={t.search}
        hint={t.hint}
        autoComplete='off'
        value={query}
        onChange={(event) => {
          setQuery(event.target.value)
          setMessage('')
          setCopied(null)
        }}
      />
      <div className='vui-tool-actions'>
        <span id='ui-icon-format'>{t.format}</span>
        <ToggleGroup
          size='sm'
          aria-labelledby='ui-icon-format'
          value={[format]}
          onValueChange={([next]) => next && setFormat(next as Format)}>
          <Toggle value='JSX'>JSX</Toggle>
          <Toggle value='SVG'>SVG</Toggle>
        </ToggleGroup>
        <span role='status' className='vui-tool-status'>
          {message || (found.length ? t.count(found.length) : t.none)}
        </span>
      </div>
      {(['action', 'nav', 'status', 'people', 'content', 'things'] as const).map((group) => {
        const list = found.filter((icon) => icon.group === group)
        if (!list.length) return null
        return (
          <section key={group} aria-labelledby={`ui-icon-${group}`}>
            <p className='vui-icon-group' id={`ui-icon-${group}`}>
              {t.groups[group]}
            </p>
            <ul className='vui-icon-grid' data-compact>
              {list.map(({ name, [lang]: words }) => {
                const Drawing = all[iconComponent(name)]
                const title = words.split(', ')[0]
                return (
                  <li key={name} data-icon={name}>
                    <button type='button' aria-label={t.copy(format, `${title} (${name})`)} onClick={(event) => copy(event, name, title)}>
                      <Drawing size={24} />
                      <Drawing size={16} />
                    </button>
                    <strong>{title}</strong>
                    {copied === name ? <span className='vui-icon-copied' aria-hidden='true'>{t.done(format)}</span> : <code>{name}</code>}
                  </li>
                )
              })}
            </ul>
          </section>
        )
      })}
    </div>
  )
}
