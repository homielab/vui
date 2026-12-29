// Type in the font: the box itself takes the size, weight and features that are switched on.
import { useState } from 'react'

import { Slider } from '../../../registry/vui/ui/slider'
import { Switch } from '../../../registry/vui/ui/switch'
import { Textarea } from '../../../registry/vui/ui/textarea'
import { Toggle, ToggleGroup } from '../../../registry/vui/ui/toggle-group'
import { VuiProvider } from '../../../registry/vui/lib/locale'
import { CopyButton } from './copy-button'
import { fontCss, SAMPLES, type Feature, type FontLang } from './font-samples'

const TEXT = {
  vi: {
    samples: 'Chữ mẫu', box: 'Gõ chữ của bạn', size: 'Cỡ chữ', weight: 'Độ đậm', italic: 'Nghiêng', css: 'CSS cho lựa chọn này', copy: 'Chép CSS',
    tnum: ['Số thẳng cột', 'tnum'], ss02: ['Dễ phân biệt', 'ss02'], ss01: ['Chữ a hai tầng', 'ss01'], zero: ['Số 0 có gạch', 'zero']
  },
  en: {
    samples: 'Sample text', box: 'Type your own', size: 'Size', weight: 'Weight', italic: 'Italic', css: 'CSS for these settings', copy: 'Copy CSS',
    tnum: ['Digits line up', 'tnum'], ss02: ['Easy to tell apart', 'ss02'], ss01: ['Double-storey a', 'ss01'], zero: ['Slashed zero', 'zero']
  }
} as const

export function FontTester({ lang }: { lang: FontLang }) {
  const t = TEXT[lang]
  const samples = SAMPLES[lang]
  const [sample, setSample] = useState(samples[0].id)
  const [text, setText] = useState(samples[0].text)
  const [size, setSize] = useState(48)
  const [weight, setWeight] = useState(600)
  const [italic, setItalic] = useState(false)
  const [features, setFeatures] = useState<Feature[]>(['tnum'])

  const pick = (id: string) => {
    const next = samples.find((s) => s.id === id)
    if (!next) return
    setSample(id)
    setText(next.text)
    if (id === 'code') setFeatures((on) => (on.includes('ss02') ? on : [...on, 'ss02']))
    if (id === 'price') setFeatures((on) => (on.includes('tnum') ? on : [...on, 'tnum']))
  }
  const turn = (feature: Feature, on: boolean) => setFeatures((all) => (on ? [...all, feature] : all.filter((f) => f !== feature)))
  const css = fontCss({ weight, italic, features })

  return (
    <VuiProvider locale={lang}>
      <div className='vui-tool-body'>
        <ToggleGroup aria-label={t.samples} value={[sample]} onValueChange={(value) => pick(String(value[0] ?? sample))} className='vui-font-samples'>
          {samples.map((s) => (
            <Toggle key={s.id} value={s.id}>
              {s.label}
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
          style={{
            fontSize: size,
            fontWeight: weight,
            fontStyle: italic ? 'italic' : 'normal',
            fontFeatureSettings: features.length ? features.map((f) => `'${f}'`).join(', ') : 'normal'
          }}
        />
        <div className='vui-font-controls'>
          <Slider label={t.size} min={12} max={120} value={size} onValueChange={setSize} format={(v) => `${v}px`} />
          <Slider label={t.weight} min={100} max={900} step={10} value={weight} onValueChange={setWeight} />
        </div>
        <div className='vui-font-controls'>
          <Switch label={t.italic} checked={italic} onCheckedChange={setItalic} />
          {(['tnum', 'ss02', 'ss01', 'zero'] as const).map((feature) => (
            <Switch
              key={feature}
              label={
                <>
                  {t[feature][0]} {feature === 'ss02' && <span className='vui-font-apart'>Il069 </span>}
                  <code>{t[feature][1]}</code>
                </>
              }
              checked={features.includes(feature)}
              onCheckedChange={(on) => turn(feature, on)}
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
