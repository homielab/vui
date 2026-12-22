// Tool page "Vietnamese text without marks": the plain text and a slug per line, each with a copy button.
import { useState } from 'react'

import { Textarea } from '../../../registry/vui/ui/textarea'
import { CopyButton } from './copy-button'
import { plainText, slugLines } from './plain-text'

const TEXT = {
  vi: {
    label: 'Chữ có dấu',
    hint: 'Gõ hoặc dán vào đây, nhiều dòng cũng được.',
    plain: 'Không dấu',
    slug: 'Slug cho đường dẫn, tên file (mỗi dòng một slug)',
    empty: 'Kết quả hiện ở đây.',
    copyPlain: 'Chép bản không dấu',
    copySlug: 'Chép slug'
  },
  en: {
    label: 'Vietnamese text',
    hint: 'Type or paste it here, as many lines as you like.',
    plain: 'Without marks',
    slug: 'Slug for links and file names (one per line)',
    empty: 'The result shows here.',
    copyPlain: 'Copy the plain text',
    copySlug: 'Copy the slug'
  }
}

export default function RemoveMarksTool({ lang = 'vi' }: { lang?: 'vi' | 'en' }) {
  const t = TEXT[lang]
  const [text, setText] = useState('')
  const results = [
    { id: 'plain', label: t.plain, copy: t.copyPlain, value: plainText(text) },
    { id: 'slug', label: t.slug, copy: t.copySlug, value: slugLines(text) }
  ]
  return (
    <div className='vui-tool-body'>
      <Textarea label={t.label} hint={t.hint} rows={5} spellCheck={false} value={text} onChange={(event) => setText(event.target.value)} />
      {results.map(({ id, label, copy, value }) => (
        <div className='vui-tool-result' key={id}>
          <p className='vui-tool-result-label' id={`remove-marks-${id}`}>
            {label}
          </p>
          <output
            className='vui-tool-result-value'
            aria-labelledby={`remove-marks-${id}`}
            data-result={id}
            data-lines=''
            data-empty={value.trim() ? undefined : ''}>
            {value.trim() ? value : t.empty}
          </output>
          {value.trim() && <CopyButton key={value} text={value} label={copy} lang={lang} />}
        </div>
      ))}
    </div>
  )
}
