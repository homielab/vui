'use client'

import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type ChangeEvent, type ComponentProps, type KeyboardEvent, type ReactNode } from 'react'

import { useVuiLocale } from '@/registry/vui/lib/locale'
import { cccdText, phoneText } from '@/registry/vui/lib/messages'
import { formatCCCD, formatPhoneVN, parseCCCD, parsePhoneVN, type CccdVN, type PhoneVN } from '@/registry/vui/lib/vn-id'
import { cx, deleteOverSeparator, mergeRefs, onFormReset } from '@/registry/vui/lib/vui'

type InputProps = ComponentProps<'input'>

interface IdInputBaseProps<T>
  extends Omit<InputProps, 'size' | 'value' | 'defaultValue' | 'onChange' | 'type' | 'inputMode' | 'name'> {
  /** Always shown. */
  label: ReactNode
  hint?: ReactNode
  /** Replaces the hint, in danger colour with a warning mark, and is read out when it appears. */
  error?: ReactNode
  /** The text as typed (it is shown grouped). Set it to control the field; leave it out and use defaultValue. */
  value?: string
  defaultValue?: string
  /** Called on every keystroke with the grouped text and the number read from it, T = PhoneVN or CccdVN from vn-id (null while not whole or not valid). */
  onValueChange?: (text: string, number: T | null) => void
  /** The form gets the plain number under this name (0912345678, 001090012345), not the spaced text. */
  name?: string
  /** What the number says, under the field once it is whole and valid (T = PhoneVN or CccdVN); false: nothing. */
  readback?: ((number: T) => ReactNode) | false
  /** Shown after the field loses focus with a number that is not whole or not valid. */
  invalidMessage?: ReactNode
  /** lg: 48px tall with 17px text, for touch screens. */
  size?: 'md' | 'lg'
  /** Classes for the wrapper; className goes on the <input>. */
  fieldClassName?: string
}

export type PhoneInputProps = IdInputBaseProps<PhoneVN>
export type CccdInputProps = IdInputBaseProps<CccdVN>

interface Kind<T> {
  format: (text: string) => string
  parse: (text: string) => T | null
  plain: (number: T) => string
  /** Whether what is typed is short enough to still become a number */
  fits: (text: string) => boolean
  plate: ReactNode
  input: Pick<InputProps, 'type' | 'inputMode' | 'autoComplete'>
}

function IdField<T>({
  kind,
  label,
  hint,
  error,
  value,
  defaultValue = '',
  onValueChange,
  name,
  readback,
  invalidMessage,
  size,
  className,
  fieldClassName,
  id,
  required,
  disabled,
  onBlur,
  onKeyDown,
  ref,
  'aria-describedby': describedBy,
  ...props
}: IdInputBaseProps<T> & { kind: Kind<T> }) {
  const autoId = useId()
  const inputId = id ?? autoId
  const [own, setOwn] = useState(() => kind.format(defaultValue))
  const text = value !== undefined ? kind.format(value) : own
  const number = text ? kind.parse(text) : null
  // An unfinished number is only an error once the person has left the field
  const [left, setLeft] = useState(false)
  const shownError = error || (left && text && !number ? invalidMessage : undefined)
  const readbackId = `${inputId}-readback`
  const noteId = shownError || hint ? `${inputId}-note` : undefined
  const input = useRef<HTMLInputElement>(null)
  const refs = useMemo(() => mergeRefs(input, ref), [ref])
  // form.reset() brings back defaultValue (the latest props through a ref: the listener is attached once)
  const reset = useRef(() => {})
  useEffect(() => {
    reset.current = () => {
      if (value === undefined) setOwn(kind.format(defaultValue))
      setLeft(false)
    }
  })
  useEffect(() => onFormReset(input.current, () => reset.current()), [])
  // Where the caret goes after the spaces move: after this many digits (and +)
  const caret = useRef<number | null>(null)

  useLayoutEffect(() => {
    const el = input.current
    if (!el || caret.current === null) return
    let count = caret.current
    let at = 0
    while (at < el.value.length && count > 0) {
      if (/[\d+]/.test(el.value[at])) count--
      at++
    }
    caret.current = null
    el.setSelectionRange(at, at)
  })

  /** Takes typed text; the caret goes after `marks` digits (and +) once the spaces move. */
  const take = (typed: string, marks: number) => {
    // A letter, or a digit over the limit: React puts the text back as it was
    if (/[^\d\s.\-()+]/.test(typed) || !kind.fits(typed)) return
    const next = kind.format(typed)
    if (next === text) return
    caret.current = marks
    if (value === undefined) setOwn(next)
    onValueChange?.(next, next ? kind.parse(next) : null)
  }
  const onChange = (event: ChangeEvent<HTMLInputElement>) => {
    const { value: typed, selectionStart } = event.target
    const before = selectionStart === null ? typed : typed.slice(0, selectionStart)
    take(typed, before.replace(/[^\d+]/g, '').length)
  }
  // Backspace on the space of 0912 345 deletes the 2 instead of doing nothing
  const keyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    onKeyDown?.(event)
    const el = event.currentTarget
    const cut = event.defaultPrevented ? null : deleteOverSeparator(el.value, el.selectionStart, el.selectionEnd, event.key, /[\d+]/)
    if (!cut) return
    event.preventDefault()
    take(cut.text, cut.before)
  }

  return (
    <div className={cx('vui-field', fieldClassName)} data-invalid={shownError ? '' : undefined}>
      <label className='vui-label' htmlFor={inputId}>
        {label}
        {required && (
          <span className='vui-required' aria-hidden='true'>
            {' '}*
          </span>
        )}
      </label>
      <div className='vui-id' data-size={size === 'lg' ? 'lg' : undefined}>
        <span className='vui-id-plate' aria-hidden='true'>
          {kind.plate}
        </span>
        <input
          ref={refs}
          id={inputId}
          className={cx('vui-id-input', className)}
          {...kind.input}
          required={required}
          disabled={disabled}
          {...props}
          value={text}
          onChange={onChange}
          onKeyDown={keyDown}
          onBlur={(event) => {
            onBlur?.(event)
            setLeft(true)
          }}
          aria-invalid={shownError ? true : undefined}
          aria-describedby={cx(describedBy, readback !== false && readbackId, noteId) || undefined}
        />
      </div>
      {name && <input type='hidden' name={name} value={number ? kind.plain(number) : text} disabled={disabled} />}
      {readback !== false && (
        <div id={readbackId} className='vui-id-readback'>
          {number && readback?.(number)}
        </div>
      )}
      {shownError ? (
        <div key='error' id={noteId} className='vui-hint' role='alert'>
          {shownError}
        </div>
      ) : (
        hint && (
          <div key='hint' id={noteId} className='vui-hint'>
            {hint}
          </div>
        )
      )}
    </div>
  )
}

const svg = { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.75, strokeLinecap: 'round', strokeLinejoin: 'round' } as const

const phone: Kind<PhoneVN> = {
  format: formatPhoneVN,
  parse: parsePhoneVN,
  plain: (n) => n.national,
  fits: (text) => {
    const d = text.replace(/\D/g, '')
    // From abroad: at most 10 digits after +84 / 0084 and a stray trunk 0
    const abroad = /^\s*\+/.test(text) ? '84' : /^\s*00/.test(text) ? '0084' : null
    if (abroad) return d.startsWith(abroad) ? d.slice(abroad.length).replace(/^0/, '').length <= 10 : d.length <= 15
    return d.length <= (d.startsWith('84') ? 12 : 11)
  },
  plate: (
    <svg {...svg}>
      <path d='M7.9 3.5H5.5a2 2 0 0 0-2 2.15C4.1 13.6 10.4 19.9 18.35 20.5a2 2 0 0 0 2.15-2v-2.4a2 2 0 0 0-1.4-1.9l-2.4-.75a2 2 0 0 0-2 .5l-.9.9a13 13 0 0 1-4.65-4.65l.9-.9a2 2 0 0 0 .5-2L9.8 4.9a2 2 0 0 0-1.9-1.4Z' />
    </svg>
  ),
  input: { type: 'tel', inputMode: 'tel', autoComplete: 'tel' }
}

const cccd: Kind<CccdVN> = {
  format: formatCCCD,
  parse: (text) => parseCCCD(text),
  plain: (n) => n.digits,
  fits: (text) => text.replace(/\D/g, '').length <= 12,
  plate: (
    <svg {...svg}>
      <path d='M5.25 4.5h13.5a2.75 2.75 0 0 1 2.75 2.75v9.5a2.75 2.75 0 0 1-2.75 2.75h-13.5a2.75 2.75 0 0 1-2.75-2.75v-9.5a2.75 2.75 0 0 1 2.75-2.75ZM10.5 10a2 2 0 1 1-4 0 2 2 0 0 1 4 0ZM5.25 15.75c.45-1.5 1.6-2.25 3.25-2.25s2.8.75 3.25 2.25M15 10h3.25M15 14h3.25' />
    </svg>
  ),
  input: { type: 'text', inputMode: 'numeric', autoComplete: 'off' }
}

/**
 * A Vietnamese phone number: takes 0912 345 678 or +84 912 345 678 (dots, dashes and brackets
 * too), groups it as it is typed and reads it back under the field ("Di động · +84 912 345 678").
 * Not whole when the field is left: invalidMessage.
 */
export function PhoneInput(props: PhoneInputProps) {
  const words = phoneText[useVuiLocale() ?? 'vi']
  const {
    readback = (n: PhoneVN) => `${words[n.kind]} · ${formatPhoneVN(n.international)}`,
    invalidMessage = words.invalid,
    ...rest
  } = props
  return <IdField kind={phone} readback={readback} invalidMessage={invalidMessage} {...rest} />
}

/**
 * A citizen ID (căn cước công dân) number: 12 digits, grouped in threes as typed and read back
 * under the field ("Hà Nội (mã 001) · nam · sinh năm 1990") so a slip shows at once. The
 * province code and birth year are checked; nothing is sent anywhere.
 */
export function CccdInput(props: CccdInputProps) {
  const words = cccdText[useVuiLocale() ?? 'vi']
  const {
    readback = (n: CccdVN) => words.readback(n.province, n.provinceCode, n.sex, n.birthYear),
    invalidMessage = words.invalid,
    ...rest
  } = props
  return <IdField kind={cccd} readback={readback} invalidMessage={invalidMessage} {...rest} />
}
