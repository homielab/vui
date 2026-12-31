'use client'

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent
} from 'react'

import { useVuiLocale } from '@/registry/vui/lib/locale'
import { colorPickerText } from '@/registry/vui/lib/messages'
import { mergeRefs, onFormReset } from '@/registry/vui/lib/vui'
import { InputGroup, type InputGroupProps } from '@/registry/vui/ui/input-group'
import {
  Popover,
  PopoverContent,
  PopoverTrigger
} from '@/registry/vui/ui/popover'

/** Hue 0–360, saturation and value 0–1. */
type Hsv = [h: number, s: number, v: number]

/** '#A31', 'a8231a' → '#aa3311', '#a8231a'; null when it is not a hex colour. */
export function parseHex(text: string): string | null {
  const digits = text.trim().replace(/^#/, '').toLowerCase()
  if (/^[\da-f]{3}$/.test(digits))
    return `#${[...digits].map((d) => d + d).join('')}`
  return /^[\da-f]{6}$/.test(digits) ? `#${digits}` : null
}

function toHsv(hex: string): Hsv {
  const [r, g, b] = [1, 3, 5].map(
    (at) => parseInt(hex.slice(at, at + 2), 16) / 255
  )
  const max = Math.max(r, g, b)
  const range = max - Math.min(r, g, b)
  const sixth = !range
    ? 0
    : max === r
      ? ((g - b) / range + 6) % 6
      : max === g
        ? (b - r) / range + 2
        : (r - g) / range + 4
  return [sixth * 60, max ? range / max : 0, max]
}

function toHex([h, s, v]: Hsv) {
  const channel = (n: number) => {
    const k = (n + h / 60) % 6
    return Math.round((v - v * s * Math.max(0, Math.min(k, 4 - k, 1))) * 255)
      .toString(16)
      .padStart(2, '0')
  }
  return `#${channel(5)}${channel(3)}${channel(1)}`
}

export interface ColorSwatch {
  value: string
  /** Its name, read out and shown on hover. */
  label: string
}

/** The nine hues of Vietnam UI, each at the step used for text and buttons (600). */
export const VUI_SWATCHES: Record<'vi' | 'en', ColorSwatch[]> = {
  vi: [
    { value: '#a8231a', label: 'Đỏ son' },
    { value: '#824628', label: 'Gạch nung' },
    { value: '#916d28', label: 'Vàng thếp' },
    { value: '#517d39', label: 'Lúa non' },
    { value: '#377772', label: 'Ngọc bích' },
    { value: '#3a5f87', label: 'Chàm' },
    { value: '#b45379', label: 'Sen hồng' },
    { value: '#576152', label: 'Men ngọc' },
    { value: '#634c41', label: 'Then' }
  ],
  en: [
    { value: '#a8231a', label: 'Cinnabar' },
    { value: '#824628', label: 'Fired brick' },
    { value: '#916d28', label: 'Gold leaf' },
    { value: '#517d39', label: 'Young rice' },
    { value: '#377772', label: 'Jade' },
    { value: '#3a5f87', label: 'Indigo' },
    { value: '#b45379', label: 'Lotus' },
    { value: '#576152', label: 'Celadon' },
    { value: '#634c41', label: 'Lacquer' }
  ]
}

export interface ColorPickerProps extends Omit<
  InputGroupProps,
  'type' | 'prefix' | 'suffix' | 'children' | 'value' | 'defaultValue'
> {
  /** '#rrggbb', '' for none. */
  value?: string
  defaultValue?: string
  onValueChange?: (color: string) => void
  /** Ready-made choices under the area. Default: the nine hues of Vietnam UI; [] for none. */
  swatches?: ColorSwatch[]
  /** Words shown or read out. */
  labels?: {
    open?: string
    saturation?: string
    brightness?: string
    hue?: string
    swatches?: string
    invalid?: string
  }
}

const clamp = (n: number) => Math.min(1, Math.max(0, n))

/** A colour typed as hex, chosen from swatches, or found on an area and a hue line. The form gets '#rrggbb'. */
export function ColorPicker({
  value,
  defaultValue = '',
  onValueChange,
  swatches,
  labels,
  error,
  disabled,
  readOnly,
  onChange,
  onBlur,
  onKeyDown,
  placeholder = '#rrggbb',
  ref,
  ...props
}: ColorPickerProps) {
  const locale = useVuiLocale() ?? 'vi'
  const words = { ...colorPickerText[locale], ...labels }
  const choices = swatches ?? VUI_SWATCHES[locale]
  const [own, setOwn] = useState(defaultValue)
  const color = value ?? own
  const hex = parseHex(color)
  const [draft, setDraft] = useState<string | null>(null)
  // What is wrong shows once the person has left the field, not while they type
  const [left, setLeft] = useState(false)
  // The place on the area: hex alone forgets the hue of a grey
  const [place, setPlace] = useState<Hsv>(() => toHsv(hex ?? '#a8231a'))
  const [h, s, v]: Hsv = hex && toHex(place) !== hex ? toHsv(hex) : place
  const input = useRef<HTMLInputElement>(null)
  const refs = useMemo(() => mergeRefs(input, ref), [ref])
  useEffect(
    () =>
      onFormReset(input.current, () => {
        setOwn(defaultValue)
        setDraft(null)
        setLeft(false)
      }),
    [defaultValue]
  )

  const text = draft ?? color
  const problem = text.trim() && !parseHex(text) ? words.invalid : ''
  useEffect(() => input.current?.setCustomValidity(problem), [problem])

  function change(next: string) {
    setDraft(null)
    if (next === color) return
    setOwn(next)
    onValueChange?.(next)
  }
  function move(next: Hsv) {
    setPlace(next)
    change(toHex(next))
  }
  function commit() {
    if (draft !== null && !problem) change(parseHex(draft) ?? '')
  }

  function drag(event: PointerEvent<HTMLDivElement>) {
    if (event.type === 'pointerdown')
      event.currentTarget.setPointerCapture(event.pointerId)
    else if (!event.currentTarget.hasPointerCapture(event.pointerId)) return
    const box = event.currentTarget.getBoundingClientRect()
    if (box.width && box.height)
      move([
        h,
        clamp((event.clientX - box.left) / box.width),
        clamp(1 - (event.clientY - box.top) / box.height)
      ])
  }

  // Both inputs of the area answer all four arrows, as the thumb moves both ways
  function arrows(event: KeyboardEvent<HTMLInputElement>) {
    const by = event.shiftKey ? 0.1 : 0.01
    const steps: Record<string, [number, number]> = {
      ArrowLeft: [-by, 0],
      ArrowRight: [by, 0],
      ArrowUp: [0, by],
      ArrowDown: [0, -by]
    }
    const step = steps[event.key]
    if (!step) return
    event.preventDefault()
    move([h, clamp(s + step[0]), clamp(v + step[1])])
  }

  const percent = (n: number) => Math.round(n * 100)
  const axis = (label: string, now: number, set: (n: number) => void) => (
    <input
      type='range'
      className='vui-sr-only'
      aria-label={label}
      aria-valuetext={`${percent(now)}%`}
      value={percent(now)}
      onKeyDown={arrows}
      onChange={(event) => set(Number(event.currentTarget.value) / 100)}
    />
  )

  return (
    <InputGroup
      ref={refs}
      type='text'
      autoComplete='off'
      autoCapitalize='off'
      spellCheck={false}
      placeholder={placeholder}
      disabled={disabled}
      readOnly={readOnly}
      {...props}
      error={error || (left && problem) || undefined}
      value={text}
      onChange={(event) => {
        setDraft(event.currentTarget.value)
        setLeft(false)
        onChange?.(event)
      }}
      onBlur={(event) => {
        setLeft(true)
        commit()
        onBlur?.(event)
      }}
      onKeyDown={(event) => {
        onKeyDown?.(event)
        if (event.key === 'Enter') commit()
      }}
      prefix={
        <Popover>
          <PopoverTrigger
            className='vui-input-group-button'
            aria-label={words.open}
            disabled={disabled || readOnly}>
            <span
              className='vui-color-chip'
              data-empty={hex ? undefined : ''}
              style={{ '--vui-color-chip': hex ?? undefined } as CSSProperties}
            />
          </PopoverTrigger>
          <PopoverContent
            className='vui-color-picker'
            align='start'
            aria-label={words.open}>
            <div
              className='vui-color-area'
              style={
                {
                  '--vui-color-hue': h,
                  '--vui-color-x': `${percent(s)}%`,
                  '--vui-color-y': `${100 - percent(v)}%`,
                  '--vui-color-chip': toHex([h, s, v])
                } as CSSProperties
              }
              onPointerDown={drag}
              onPointerMove={drag}>
              <span className='vui-color-thumb'>
                {axis(words.saturation, s, (n) => move([h, n, v]))}
                {axis(words.brightness, v, (n) => move([h, s, n]))}
              </span>
            </div>
            <input
              type='range'
              className='vui-color-hue'
              aria-label={words.hue}
              aria-valuetext={`${Math.round(h)}°`}
              min={0}
              max={359}
              value={Math.round(h)}
              onChange={(event) =>
                move([Number(event.currentTarget.value), s, v])
              }
            />
            {choices.length > 0 && (
              <div
                className='vui-color-swatches'
                role='group'
                aria-label={words.swatches}>
                {choices.map((one) => (
                  <button
                    key={one.value}
                    type='button'
                    className='vui-color-chip'
                    style={{ '--vui-color-chip': one.value } as CSSProperties}
                    aria-label={one.label}
                    title={one.label}
                    aria-pressed={parseHex(one.value) === hex}
                    onClick={() => change(parseHex(one.value) ?? '')}
                  />
                ))}
              </div>
            )}
          </PopoverContent>
        </Popover>
      }
    />
  )
}
