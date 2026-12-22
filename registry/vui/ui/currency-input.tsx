'use client'

import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type ChangeEvent, type ComponentProps, type KeyboardEvent, type ReactNode } from 'react'

import { useVuiLocale } from '@/registry/vui/lib/locale'
import { docSoTienVND, parseVND } from '@/registry/vui/lib/vnd'
import { cx, deleteOverSeparator, mergeRefs, onFormReset } from '@/registry/vui/lib/vui'

type InputProps = ComponentProps<'input'>

export interface CurrencyInputProps
  extends Omit<InputProps, 'size' | 'value' | 'defaultValue' | 'onChange' | 'type' | 'inputMode' | 'name' | 'max'> {
  /** Always shown. */
  label: ReactNode
  hint?: ReactNode
  /** Replaces the hint, in danger colour with a warning mark, and is read out when it appears. */
  error?: ReactNode
  /** The amount in whole đồng (null: empty). Set it to control the field; leave it out and use defaultValue. */
  value?: number | null
  defaultValue?: number | null
  /** Called with the new amount on every keystroke (null when the field is emptied). */
  onValueChange?: (value: number | null) => void
  /** The largest amount that can be typed: extra digits are not taken. Default 999.999.999.999.999 (15 digits). */
  max?: number
  /** The form gets the plain number (1000000) under this name, not the dotted text. */
  name?: string
  /** The amount in words under the field. Default: docSoTienVND ("Một triệu đồng"); false: none. */
  words?: ((value: number) => ReactNode) | false
  /** The currency sign after the number. */
  unit?: ReactNode
  /** lg: 48px tall with 17px text, for touch screens. */
  size?: 'md' | 'lg'
  /** Classes for the wrapper; className goes on the <input>. */
  fieldClassName?: string
}

// Whole đồng: an amount computed in floating point (100000 * 1.1) is rounded
const whole = (value: number | null) => (value === null || !Number.isFinite(value) ? null : Math.round(value))
const group = (value: number | null) => (value === null ? '' : new Intl.NumberFormat('vi-VN').format(value))

/**
 * An amount of Vietnamese đồng: typed as plain digits, shown grouped (1.000.000 ₫), and read
 * in words under the field as on a bank form ("Một triệu đồng"). The words are the field's
 * description, so screen readers say them too.
 */
export function CurrencyInput({
  label,
  hint,
  error,
  value,
  defaultValue = null,
  onValueChange,
  max = 999_999_999_999_999,
  name,
  words = docSoTienVND,
  unit = '₫',
  size,
  className,
  fieldClassName,
  id,
  required,
  disabled,
  onKeyDown,
  ref,
  'aria-describedby': describedBy,
  ...props
}: CurrencyInputProps) {
  const autoId = useId()
  const inputId = id ?? autoId
  const provided = useVuiLocale()
  const wordsId = `${inputId}-words`
  const noteId = error || hint ? `${inputId}-note` : undefined
  const [own, setOwn] = useState<number | null>(() => whole(defaultValue))
  const amount = value !== undefined ? whole(value) : own
  const input = useRef<HTMLInputElement>(null)
  const refs = useMemo(() => mergeRefs(input, ref), [ref])
  // form.reset() brings back defaultValue
  const initial = whole(defaultValue)
  useEffect(() => onFormReset(input.current, () => value === undefined && setOwn(initial)), [initial, value])
  // Where the caret goes after the dots move: after this many digits
  const caret = useRef<number | null>(null)

  useLayoutEffect(() => {
    const el = input.current
    if (!el || caret.current === null) return
    let digits = caret.current
    let at = 0
    while (at < el.value.length && digits > 0) {
      if (/\d/.test(el.value[at])) digits--
      at++
    }
    caret.current = null
    el.setSelectionRange(at, at)
  })

  /** Takes typed text; the caret goes after `digits` digits once the dots move. */
  const take = (text: string, digits: number) => {
    const next = parseVND(text)
    // A letter, a minus, or a digit over the limit: React puts the text back as it was
    if (next === amount || (next !== null && (next < 0 || next > max))) return
    caret.current = digits
    if (value === undefined) setOwn(next)
    onValueChange?.(next)
  }
  const onChange = (event: ChangeEvent<HTMLInputElement>) => {
    const { value: text, selectionStart } = event.target
    const before = selectionStart === null ? text : text.slice(0, selectionStart)
    take(text, before.replace(/\D/g, '').replace(/^0+(?=\d)/, '').length)
  }
  // Backspace on the dot of 1.000 deletes the 1 instead of doing nothing
  const keyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    onKeyDown?.(event)
    const el = event.currentTarget
    const cut = event.defaultPrevented ? null : deleteOverSeparator(el.value, el.selectionStart, el.selectionEnd, event.key)
    if (!cut) return
    event.preventDefault()
    take(cut.text, cut.before)
  }

  return (
    <div className={cx('vui-field', fieldClassName)} data-invalid={error ? '' : undefined}>
      <label className='vui-label' htmlFor={inputId}>
        {label}
        {required && (
          <span className='vui-required' aria-hidden='true'>
            {' '}*
          </span>
        )}
      </label>
      <div className='vui-currency' data-size={size === 'lg' ? 'lg' : undefined}>
        <input
          ref={refs}
          id={inputId}
          className={cx('vui-currency-input', className)}
          type='text'
          inputMode='numeric'
          autoComplete='transaction-amount'
          required={required}
          disabled={disabled}
          {...props}
          value={group(amount)}
          onChange={onChange}
          onKeyDown={keyDown}
          aria-invalid={error ? true : undefined}
          aria-describedby={cx(describedBy, words !== false && wordsId, noteId) || undefined}
        />
        {unit && (
          <span className='vui-currency-unit' aria-hidden='true'>
            {unit}
          </span>
        )}
      </div>
      {name && <input type='hidden' name={name} value={amount ?? ''} disabled={disabled} />}
      {words !== false && (
        // The default words stay Vietnamese, as a bank reads them: say so on an English page
        <div id={wordsId} className='vui-currency-words' lang={provided === 'en' && words === docSoTienVND ? 'vi' : undefined}>
          {amount !== null && words(amount)}
        </div>
      )}
      {error ? (
        <div key='error' id={noteId} className='vui-hint' role='alert'>
          {error}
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
