// The icon grid of the VnIcon page: search by name (marks or not), press an icon to copy it.
import { useState } from 'react'

import { timKhongDau } from '../../../registry/vui/lib/vi'
import { Input } from '../../../registry/vui/ui/input'
import { Toggle, ToggleGroup } from '../../../registry/vui/ui/toggle-group'
import { VnIcon, type VnIconName } from '../../../registry/vui/ui/vn-icon'
import { VN_ICON_PATHS } from '../../../registry/vui/ui/vn-icon-paths'
import { VN_ICON_STORIES } from '../data/vn-icons'

const TEXT = {
  vi: {
    search: 'Tìm icon',
    hint: 'Gõ có dấu hay không dấu đều được: "nón lá", "non la".',
    format: 'Bấm vào icon để chép',
    groups: { tet: 'Tết và lễ', life: 'Đời sống', place: 'Nơi chốn' },
    count: (n: number) => `${n} icon`,
    none: 'Không có icon nào khớp. Thử một từ ngắn hơn.',
    copy: (format: string, title: string) => `Chép ${format}: ${title}`,
    copied: (format: string, title: string) => `Đã chép ${format} của ${title}`,
    done: (format: string) => `Đã chép ${format}`,
    failed: 'Không chép được. Hãy lấy file SVG trong gói @homielab/vui.'
  },
  en: {
    search: 'Find an icon',
    hint: 'By Vietnamese or English name, with or without marks: "nón lá", "non la", "hat".',
    format: 'Press an icon to copy',
    groups: { tet: 'Tết and festivals', life: 'Everyday life', place: 'Places' },
    count: (n: number) => (n === 1 ? '1 icon' : `${n} icons`),
    none: 'No icon matches. Try a shorter word.',
    copy: (format: string, title: string) => `Copy ${format}: ${title}`,
    copied: (format: string, title: string) => `Copied the ${format} of ${title}`,
    done: (format: string) => `${format} copied`,
    failed: 'Could not copy. Take the SVG file from the @homielab/vui package.'
  }
}

type Format = 'SVG' | 'JSX'

const source = (name: VnIconName, format: Format) =>
  format === 'JSX'
    ? `<VnIcon name='${name}' />`
    : `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="${VN_ICON_PATHS[name]}"/></svg>`

export default function VnIconGrid({ lang = 'vi' }: { lang?: 'vi' | 'en' }) {
  const t = TEXT[lang]
  const [query, setQuery] = useState('')
  const [format, setFormat] = useState<Format>('SVG')
  const [message, setMessage] = useState('')
  // The icon just copied says so itself: the status line may be scrolled out of view
  const [copied, setCopied] = useState<VnIconName | null>(null)
  const found = VN_ICON_STORIES.filter((icon) => timKhongDau(`${icon.vi[0]} ${icon.en[0]} ${icon.name}`, query))

  async function copy(name: VnIconName, title: string) {
    try {
      await navigator.clipboard.writeText(source(name, format))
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
        <span id='vn-icon-format'>{t.format}</span>
        <ToggleGroup
          size='sm'
          aria-labelledby='vn-icon-format'
          value={[format]}
          onValueChange={([next]) => next && setFormat(next as Format)}>
          <Toggle value='SVG'>SVG</Toggle>
          <Toggle value='JSX'>JSX</Toggle>
        </ToggleGroup>
        <span role='status' className='vui-tool-status'>
          {message || (found.length ? t.count(found.length) : t.none)}
        </span>
      </div>
      {(['tet', 'life', 'place'] as const).map((group) => {
        const icons = found.filter((icon) => icon.group === group)
        if (!icons.length) return null
        return (
          <section key={group} aria-labelledby={`vn-icon-${group}`}>
            <p className='vui-icon-group' id={`vn-icon-${group}`}>
              {t.groups[group]}
            </p>
            <ul className='vui-icon-grid'>
              {icons.map((icon) => {
                const name = icon.name as VnIconName
                const [title, story] = icon[lang]
                return (
                  <li key={name} data-icon={name}>
                    <button type='button' aria-label={t.copy(format, title)} onClick={() => copy(name, title)}>
                      <VnIcon name={name} size={40} />
                      <VnIcon name={name} size={24} />
                      <VnIcon name={name} size={16} />
                    </button>
                    <strong>{title}</strong>
                    {copied === name ? <span className='vui-icon-copied' aria-hidden='true'>{t.done(format)}</span> : <code>{name}</code>}
                    <p>{story}</p>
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
