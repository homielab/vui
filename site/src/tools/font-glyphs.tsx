// The characters of the font by group: look at one large, press it to copy it.
// One tab stop for the grid; the arrow keys move inside it.
import { useRef, useState, type KeyboardEvent } from 'react'

import { Toggle, ToggleGroup } from '../../../registry/vui/ui/toggle-group'
import { FONTS, type FontId, type FontLang } from './font-samples'

const TEXT = {
  vi: { groups: 'Nhóm ký tự', hint: 'Bấm để chép. Dùng phím mũi tên để đi trong bảng.', copied: 'Đã chép', failed: 'Không chép được, hãy bôi đen rồi chép tay' },
  en: { groups: 'Character groups', hint: 'Press to copy. Arrow keys move through the grid.', copied: 'Copied', failed: 'Could not copy; select the character and copy it by hand' }
}
const code = (char: string) => `U+${char.codePointAt(0)!.toString(16).toUpperCase().padStart(4, '0')}`

export function FontGlyphs({ lang, font = 'sans' }: { lang: FontLang; font?: FontId }) {
  const t = TEXT[lang]
  const { family, fallback, glyphs } = FONTS[font]
  const shown = { fontFamily: `'${family}', ${fallback}` }
  const [group, setGroup] = useState(glyphs[0])
  const [index, setIndex] = useState(Math.max(0, glyphs[0].chars.findIndex((c) => c === 'ễ' || c === 'Ễ')))
  const [status, setStatus] = useState('')
  const grid = useRef<HTMLDivElement>(null)
  const char = group.chars[index]

  const show = (id: string) => {
    const next = glyphs.find((g) => g.id === id)
    if (!next) return
    setGroup(next)
    setIndex(0)
    setStatus('')
  }
  async function copy(value: string) {
    try {
      await navigator.clipboard.writeText(value)
      setStatus(`${t.copied} ${value}`)
    } catch {
      setStatus(t.failed)
    }
  }
  function move(event: KeyboardEvent) {
    const buttons = [...(grid.current?.querySelectorAll('button') ?? [])]
    const top = buttons[0]?.offsetTop
    const columns = Math.max(1, buttons.filter((b) => b.offsetTop === top).length)
    const step = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: columns, ArrowUp: -columns, Home: -index, End: buttons.length - 1 - index }[event.key]
    if (step === undefined) return
    event.preventDefault()
    const next = index + step
    if (next < 0 || next >= buttons.length) return
    setIndex(next)
    buttons[next].focus()
  }

  return (
    <div className='vui-tool-body'>
      <ToggleGroup aria-label={t.groups} value={[group.id]} onValueChange={(value) => show(String(value[0] ?? group.id))} className='vui-font-samples'>
        {glyphs.map((g) => (
          <Toggle key={g.id} value={g.id}>
            {g.label[lang]}
          </Toggle>
        ))}
      </ToggleGroup>
      <div className='vui-font-glyphs'>
        <div className='vui-font-glyph' aria-hidden='true'>
          <span style={shown}>{char}</span>
          <code>{code(char)}</code>
        </div>
        <div>
          <div ref={grid} role='group' aria-label={group.label[lang]} className='vui-font-grid' style={shown} onKeyDown={move}>
            {group.chars.map((c, i) => (
              <button
                key={c}
                type='button'
                tabIndex={i === index ? 0 : -1}
                data-current={i === index ? '' : undefined}
                aria-label={`${c} ${code(c)}`}
                onFocus={() => setIndex(i)}
                onPointerEnter={() => setIndex(i)}
                onClick={() => copy(c)}
              >
                {c}
              </button>
            ))}
          </div>
          <p className='vui-tool-note'>
            {t.hint}{' '}
            <span role='status' className='vui-font-status'>
              {status}
            </span>
          </p>
        </div>
      </div>
    </div>
  )
}
