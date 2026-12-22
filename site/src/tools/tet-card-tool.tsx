// Tool page "Tết card": a greeting typed in, on a red envelope or between two parallel lines, saved
// as a PNG. Everything happens in the browser; nothing typed here is sent anywhere.
import { useEffect, useMemo, useState, useSyncExternalStore } from 'react'

import { lunarYearName } from '../../../registry/vui/lib/lunar'
import { Button } from '../../../registry/vui/ui/button'
import { Input } from '../../../registry/vui/ui/input'
import { RadioGroup } from '../../../registry/vui/ui/radio-group'
import { Select } from '../../../registry/vui/ui/select'
import { Textarea } from '../../../registry/vui/ui/textarea'
import {
  CARD_FONTS,
  CARD_HEIGHT,
  CARD_WIDTH,
  cardYear,
  fontOf,
  roughMeasure,
  shapesSvg,
  tetCard,
  wordsOf,
  type Card,
  type CardPalette,
  type CardTemplate,
  type CardTheme,
  type Measure
} from './tet-card'

const COUPLETS: [string, string][] = [
  ['Thịt mỡ, dưa hành, câu đối đỏ', 'Cây nêu, tràng pháo, bánh chưng xanh'],
  ['Tuế tuế bình an nhật', 'Niên niên như ý xuân'],
  ['Tết đến, gia đình vui sum họp', 'Xuân về, con cháu hưởng bình an']
]
const OWN = 'own'

const TEXT = {
  vi: {
    template: 'Mẫu thiệp',
    templates: { 'li-xi': 'Bao lì xì', 'cau-doi': 'Câu đối' },
    theme: 'Nền thiệp',
    themes: { light: 'Men ngọc (sáng)', dark: 'Sơn mài (tối)' },
    couplet: 'Câu đối',
    own: 'Tự viết câu đối',
    first: 'Vế trên',
    second: 'Vế dưới',
    uneven: (a: number, b: number) => `Hai vế nên bằng số chữ: vế trên ${a} chữ, vế dưới ${b} chữ.`,
    greeting: 'Lời chúc',
    remaining: undefined,
    ideas: 'Lời chúc gợi ý',
    choose: 'Chọn một lời chúc để điền vào ô trên',
    greetings: [
      'Chúc mừng năm mới, an khang thịnh vượng',
      'Chúc ông bà sống lâu trăm tuổi, vui vầy bên con cháu',
      'Chúc cả nhà một năm mới bình an, đủ đầy và nhiều tiếng cười',
      'Chúc con hay ăn chóng lớn, học hành tấn tới',
      'Năm mới, chúc bạn đi đâu cũng gặp may, làm gì cũng thuận'
    ],
    from: 'Tên người gửi',
    fromHint: 'In ở cuối thiệp; để trống cũng được.',
    card: 'Thiệp',
    download: 'Tải thiệp PNG',
    failed: 'Trình duyệt không tạo được ảnh. Hãy thử lại, hoặc mở trang bằng trình duyệt khác.'
  },
  en: {
    template: 'Card',
    templates: { 'li-xi': 'Red envelope', 'cau-doi': 'Parallel lines' },
    theme: 'Background',
    themes: { light: 'Celadon (light)', dark: 'Lacquer (dark)' },
    couplet: 'Parallel lines',
    own: 'Write your own',
    first: 'First line',
    second: 'Second line',
    uneven: (a: number, b: number) => `The two lines should have the same number of words: the first has ${a}, the second ${b}.`,
    greeting: 'Greeting',
    remaining: (n: number) => (n >= 0 ? `${n} characters left` : `${-n} characters over`),
    ideas: 'Suggested greetings',
    choose: 'Choose a greeting to fill in the box above',
    greetings: [
      'Happy Lunar New Year! Wishing you health, joy and good fortune',
      'Chúc mừng năm mới, an khang thịnh vượng',
      'May the new year bring your family peace, plenty and laughter',
      'Wishing you luck wherever you go in the new year'
    ],
    from: "Sender's name",
    fromHint: 'Printed at the foot of the card; may be left empty.',
    card: 'Card',
    download: 'Download the card (PNG)',
    failed: 'Your browser could not make the image. Try again, or open the page in another browser.'
  }
}

/** Loads the fonts for exactly the letters on the card (each subset is a file of its own). */
async function loadFonts(text: string) {
  await Promise.all((Object.keys(CARD_FONTS) as (keyof typeof CARD_FONTS)[]).map((font) => document.fonts.load(fontOf(font, 64), text)))
}

function canvasMeasure(): Measure {
  const context = document.createElement('canvas').getContext('2d')
  if (!context) return roughMeasure
  return (text, size, font) => {
    context.font = fontOf(font, size)
    return context.measureText(text).width
  }
}

async function cardPng(card: Card): Promise<Blob> {
  const image = new Image()
  image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(shapesSvg(card))}`
  await Promise.all([image.decode(), loadFonts(card.texts.map(({ text }) => text).join(''))])
  const canvas = document.createElement('canvas')
  canvas.width = CARD_WIDTH
  canvas.height = CARD_HEIGHT
  const context = canvas.getContext('2d')
  if (!context) throw new Error('no 2d canvas')
  context.drawImage(image, 0, 0)
  context.textAlign = 'center'
  for (const { text, x, y, size, font, fill } of card.texts) {
    context.font = fontOf(font, size)
    context.fillStyle = fill
    context.fillText(text, x, y)
  }
  return new Promise((resolve, reject) => canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('no image'))), 'image/png'))
}

function save(blob: Blob, fileName: string) {
  const link = document.createElement('a')
  link.href = URL.createObjectURL(blob)
  link.download = fileName
  link.click()
  URL.revokeObjectURL(link.href)
}

const subscribe = () => () => {}

export default function TetCardTool({ lang = 'vi', palette, builtAt }: { lang?: 'vi' | 'en'; palette: CardPalette; builtAt: number }) {
  const t = TEXT[lang]
  const inBrowser = useSyncExternalStore(subscribe, () => true, () => false)
  const year = cardYear(inBrowser ? Date.now() : builtAt)
  const [template, setTemplate] = useState<CardTemplate>('li-xi')
  const [theme, setTheme] = useState<CardTheme>('light')
  const [greeting, setGreeting] = useState(t.greetings[0])
  const [from, setFrom] = useState('')
  const [couplet, setCouplet] = useState('0')
  const [own, setOwn] = useState<[string, string]>(['', ''])
  const [measure, setMeasure] = useState<Measure>(() => roughMeasure)
  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState(false)

  const lines = couplet === OWN ? own : COUPLETS[Number(couplet)]
  const [first, second] = lines
  const card = useMemo(
    () => tetCard({ template, theme, greeting, from, lines: [first, second], year }, palette, measure),
    [template, theme, greeting, from, first, second, year, palette, measure]
  )

  // Lines are broken by the real width of the letters once the fonts for them are here
  const letters = card.texts.map(({ text }) => text).join('')
  useEffect(() => {
    let current = true
    if (document.fonts) loadFonts(letters).then(() => current && setMeasure(() => canvasMeasure()), () => {})
    return () => {
      current = false
    }
  }, [letters])

  const [a, b] = [wordsOf(first).length, wordsOf(second).length]
  const uneven = couplet === OWN && a > 0 && b > 0 && a !== b
  const said = [`Tết ${lunarYearName(year)} ${year}`, ...(template === 'cau-doi' ? lines : []), greeting, from].map((part) => part.trim()).filter(Boolean)

  async function download() {
    setBusy(true)
    setFailed(false)
    try {
      save(await cardPng(card), `thiep-tet-${year}.png`)
    } catch {
      setFailed(true)
    }
    setBusy(false)
  }

  return (
    <div className='vui-tool-body vui-tool-split'>
      <form className='vui-tool-form' onSubmit={(event) => event.preventDefault()}>
        <RadioGroup
          legend={t.template}
          name='template'
          orientation='horizontal'
          options={(['li-xi', 'cau-doi'] as const).map((id) => ({ value: id, label: t.templates[id] }))}
          value={template}
          onValueChange={(value) => setTemplate(value as CardTemplate)}
        />
        <RadioGroup
          legend={t.theme}
          name='card-theme'
          orientation='horizontal'
          options={(['light', 'dark'] as const).map((id) => ({ value: id, label: t.themes[id] }))}
          value={theme}
          onValueChange={(value) => setTheme(value as CardTheme)}
        />
        {template === 'cau-doi' && (
          <Select label={t.couplet} name='couplet' autoComplete='off' value={couplet} onChange={(event) => setCouplet(event.target.value)}>
            {COUPLETS.map((pair, i) => (
              <option key={pair[0]} value={i}>
                {pair.join(' / ')}
              </option>
            ))}
            <option value={OWN}>{t.own}</option>
          </Select>
        )}
        {template === 'cau-doi' && couplet === OWN && (
          <>
            <Input label={t.first} name='first' autoComplete='off' maxLength={60} value={own[0]} onChange={(event) => setOwn([event.target.value, own[1]])} />
            <Input
              label={t.second}
              name='second'
              autoComplete='off'
              maxLength={60}
              hint={uneven ? t.uneven(a, b) : undefined}
              value={own[1]}
              onChange={(event) => setOwn([own[0], event.target.value])}
            />
          </>
        )}
        <Textarea
          label={t.greeting}
          name='greeting'
          rows={3}
          maxLength={140}
          showCount
          remainingLabel={t.remaining}
          value={greeting}
          onChange={(event) => setGreeting(event.target.value)}
        />
        <Select label={t.ideas} name='idea' autoComplete='off' placeholder={t.choose} value={t.greetings.includes(greeting) ? greeting : ''} onChange={(event) => setGreeting(event.target.value)}>
          {t.greetings.map((text) => (
            <option key={text} value={text}>
              {text}
            </option>
          ))}
        </Select>
        <Input label={t.from} name='from' autoComplete='off' maxLength={40} hint={t.fromHint} value={from} onChange={(event) => setFrom(event.target.value)} />
      </form>
      <div className='vui-tool-output'>
        <svg
          className='vui-tool-card'
          viewBox={`0 0 ${CARD_WIDTH} ${CARD_HEIGHT}`}
          role='img'
          aria-label={`${t.card}: ${said.join('. ')}`}>
          <g dangerouslySetInnerHTML={{ __html: card.shapes }} />
          {card.texts.map(({ text, x, y, size, font, fill }, i) => (
            <text key={i} x={x} y={y} fill={fill} fontSize={size} fontFamily={CARD_FONTS[font].family} fontWeight={CARD_FONTS[font].weight} textAnchor='middle'>
              {text}
            </text>
          ))}
        </svg>
        <Button loading={busy} onClick={download}>
          {t.download}
        </Button>
        <p className='vui-tool-note' role='status'>
          {failed ? t.failed : ''}
        </p>
      </div>
    </div>
  )
}
