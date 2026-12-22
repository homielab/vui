// Tool page "old province → new province": type a province of before July 2025, see where it is now.
import { useState } from 'react'

import { provinceFullName, type Province } from '../../../registry/vui/lib/vn-address'
import { Input } from '../../../registry/vui/ui/input'
import { findOldProvinces } from './old-provinces'

const SHOWN = 8

const TEXT = {
  vi: {
    label: 'Tên tỉnh, thành phố cũ',
    hint: 'Có dấu hay không dấu đều được: "Bình Dương", "binh duong", "brvt".',
    empty: 'Gõ tên tỉnh để xem nay thuộc tỉnh, thành nào.',
    none: 'Không có tỉnh, thành nào tên như vậy. Công cụ chỉ tra cấp tỉnh, không tra quận, huyện hay xã.',
    found: (n: number) => `Tìm thấy ${n} tỉnh, thành.`,
    more: (n: number) => `Còn ${n} tỉnh, thành nữa; gõ thêm chữ để thu hẹp.`,
    full: provinceFullName,
    now: 'nay là',
    still: 'vẫn là',
    merged: (names: string[]) => `Hợp nhất từ ${names.join(', ')}`,
    same: 'Giữ nguyên, không sáp nhập'
  },
  en: {
    label: 'Name of the old province or city',
    hint: 'With or without marks: "Bình Dương", "binh duong", "brvt".',
    empty: 'Type a province to see where it belongs now.',
    none: 'No province or city has that name. The tool looks up provinces only, not districts or communes.',
    found: (n: number) => (n === 1 ? '1 province or city found.' : `${n} provinces and cities found.`),
    more: (n: number) => `${n} more; keep typing to narrow the list.`,
    full: (p: Province) => `${p.name} ${p.kind === 'thanh-pho' ? 'City' : 'Province'}`,
    now: 'is now',
    still: 'is still',
    merged: (names: string[]) => `Formed from ${names.join(', ')}`,
    same: 'Unchanged, not merged'
  }
}

export default function OldProvincesTool({ lang = 'vi' }: { lang?: 'vi' | 'en' }) {
  const t = TEXT[lang]
  const [query, setQuery] = useState('')
  const found = findOldProvinces(query)
  const status = !query.trim() ? t.empty : found.length ? t.found(found.length) : t.none
  return (
    <div className='vui-tool-body'>
      <Input label={t.label} hint={t.hint} size='lg' autoComplete='off' spellCheck={false} value={query} onChange={(event) => setQuery(event.target.value)} />
      <p role='status' className='vui-tool-status'>
        {status}
      </p>
      {found.length > 0 && (
        <ul className='vui-tool-list'>
          {found.slice(0, SHOWN).map(({ name, now }) => (
            <li className='vui-tool-result' key={name}>
              <span className='vui-tool-result-value'>
                {name} {now.formerly ? t.now : t.still} <strong>{t.full(now)}</strong>
              </span>
              <span className='vui-tool-note'>{now.formerly ? t.merged([now.name, ...now.formerly]) : t.same}</span>
            </li>
          ))}
        </ul>
      )}
      {found.length > SHOWN && <p className='vui-tool-note'>{t.more(found.length - SHOWN)}</p>}
    </div>
  )
}
