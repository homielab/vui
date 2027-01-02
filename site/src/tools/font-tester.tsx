// Type in the font: the box itself takes the size, weight and features that are switched on.
import { useState } from 'react'

import { Slider } from '../../../registry/vui/ui/slider'
import { Switch } from '../../../registry/vui/ui/switch'
import { Textarea } from '../../../registry/vui/ui/textarea'
import { Toggle, ToggleGroup } from '../../../registry/vui/ui/toggle-group'
import { VuiProvider } from '../../../registry/vui/lib/locale'
import { CopyButton } from './copy-button'
import { fontCss, FONTS, fontStyle, type FontId, type FontLang } from './font-samples'

const TEXT = {
  vi: { samples: 'Chữ mẫu', box: 'Gõ chữ của bạn', size: 'Cỡ chữ', weight: 'Độ đậm', width: 'Độ rộng', italic: 'Nghiêng', css: 'CSS cho lựa chọn này', copy: 'Chép CSS' },
  en: { samples: 'Sample text', box: 'Type your own', size: 'Size', weight: 'Weight', width: 'Width', italic: 'Italic', css: 'CSS for these settings', copy: 'Copy CSS' }
} as const

export function FontTester({ lang, font = 'sans' }: { lang: FontLang; font?: FontId }) {
  const t = TEXT[lang]
  const info = FONTS[font]
  const [sample, setSample] = useState(info.samples[0])
  const [text, setText] = useState(sample.text[lang])
  const [size, setSize] = useState(info.size)
  const [weight, setWeight] = useState(info.weight)
  const [width, setWidth] = useState(info.samples[0].width ?? 100)
  const [italic, setItalic] = useState(false)
  const [features, setFeatures] = useState(info.on)

  const pick = (id: string) => {
    const next = info.samples.find((s) => s.id === id)
    if (!next) return
    setSample(next)
    setText(next.text[lang])
    if (next.size) setSize(next.size)
    if (next.weight) setWeight(next.weight)
    if (next.width) setWidth(next.width)
    setFeatures((all) => [...new Set([...all.filter((f) => !next.off?.includes(f)), ...(next.on ?? [])])])
  }
  const turn = (feature: string, on: boolean) => setFeatures((all) => (on ? [...all, feature] : all.filter((f) => f !== feature)))
  const choice = { weight, width, italic, features }
  const css = fontCss(font, choice)

  return (
    <VuiProvider locale={lang}>
      <div className='vui-tool-body'>
        <ToggleGroup aria-label={t.samples} value={[sample.id]} onValueChange={(value) => pick(String(value[0] ?? sample.id))} className='vui-font-samples'>
          {info.samples.map((s) => (
            <Toggle key={s.id} value={s.id}>
              {s.label[lang]}
            </Toggle>
          ))}
        </ToggleGroup>
        <Textarea
          label={t.box}
          value={text}
          onChange={(event) => setText(event.target.value)}
          spellCheck={false}
          rows={3}
          className='vui-font-box'
          style={{ fontSize: size, ...fontStyle(font, choice), ...(sample.table && { lineHeight: 1.3, whiteSpace: 'pre', overflowX: 'auto' }) }}
        />
        <div className='vui-font-controls'>
          <Slider label={t.size} min={12} max={120} value={size} onValueChange={setSize} format={(v) => `${v}px`} />
          {info.widths ? (
            <Slider label={t.width} min={info.widths[0]} max={info.widths[1]} value={width} onValueChange={setWidth} format={(v) => `${v}%`} />
          ) : (
            <Slider label={t.weight} min={info.weights[0]} max={info.weights.at(-1)} step={10} value={weight} onValueChange={setWeight} />
          )}
        </div>
        <div className='vui-font-controls'>
          {!info.widths && <Switch label={t.italic} checked={italic} onCheckedChange={setItalic} />}
          {info.features.map(({ id, label, show }) => (
            <Switch
              key={id}
              label={
                <>
                  {label[lang]} {show && <span style={fontStyle(font, { weight: 400, italic: false, features: [id] })}>{show} </span>}
                  {id !== 'display' && <code>{id}</code>}
                </>
              }
              checked={features.includes(id)}
              onCheckedChange={(on) => turn(id, on)}
            />
          ))}
        </div>
        <div className='vui-tool-result'>
          <p className='vui-tool-result-label'>{t.css}</p>
          <pre className='vui-font-css'>
            <code>{css}</code>
          </pre>
          <CopyButton key={css} text={css} label={t.copy} lang={lang} />
        </div>
      </div>
    </VuiProvider>
  )
}
