'use client'

import { useEffect, useId, useMemo, useRef, useState, type ComponentProps, type ReactNode } from 'react'

import { useVuiLocale } from '@/registry/vui/lib/locale'
import { textareaText } from '@/registry/vui/lib/messages'
import { quietChecks, useNativeError } from '@/registry/vui/lib/use-validity'
import { cx, mergeRefs } from '@/registry/vui/lib/vui'

export interface TextareaProps extends ComponentProps<'textarea'> {
  label: ReactNode
  hint?: ReactNode
  /** Replaces the hint and is read out when it appears. */
  error?: ReactNode
  /** Show "12 / 500" under the box; needs maxLength. Works with value or defaultValue. */
  showCount?: boolean
  /**
   * What screen readers hear as the limit comes close (the last tenth, 20 characters at
   * most). Default: "Còn 12 ký tự", "Đã hết số ký tự cho phép", "Vượt 3 ký tự".
   */
  remainingLabel?: (remaining: number) => string
  /** lg: at least 120px tall with larger text, for touch screens. */
  size?: 'md' | 'lg'
  /** Classes for the wrapper; className goes on the <textarea>. */
  fieldClassName?: string
}

/** Several lines of text: notes, a biography, a message. */
export function Textarea({
  label,
  hint,
  error,
  showCount,
  remainingLabel: ownRemainingLabel,
  size,
  className,
  fieldClassName,
  id,
  ref,
  required,
  maxLength,
  value,
  defaultValue,
  onInvalid,
  onChange,
  onInput,
  'aria-describedby': describedBy,
  'aria-invalid': invalid,
  ...props
}: TextareaProps) {
  const autoId = useId()
  const areaId = id ?? autoId
  const native = useNativeError(error)
  const words = textareaText[useVuiLocale() ?? 'vi']
  const remainingLabel = ownRemainingLabel ?? words.remaining
  const shownError = error || native.message || undefined
  const note = shownError || hint
  const noteId = note ? `${areaId}-note` : undefined

  // The count follows a controlled value, or tracks what is typed when uncontrolled.
  const initialLength = String(defaultValue ?? '').length
  const [ownLength, setOwnLength] = useState(initialLength)
  const areaRef = useRef<HTMLTextAreaElement>(null)
  const refs = useMemo(() => mergeRefs(areaRef, ref), [ref])
  // A form reset puts the default text back without a change event
  useEffect(() => {
    const form = areaRef.current?.form
    if (!form) return
    const reset = () => setOwnLength(initialLength)
    form.addEventListener('reset', reset)
    return () => form.removeEventListener('reset', reset)
  }, [initialLength])
  const counted = Boolean(showCount && maxLength)
  const length = value !== undefined ? String(value).length : ownLength
  const remaining = (maxLength ?? 0) - length
  const near = counted && remaining <= Math.min(20, Math.ceil((maxLength ?? 0) / 10))
  const countId = counted ? `${areaId}-count` : undefined

  return (
    <div ref={quietChecks} className={cx('vui-field', fieldClassName)} data-invalid={shownError ? '' : undefined}>
      <label className='vui-label' htmlFor={areaId}>
        {label}
        {required && (
          <span className='vui-required' aria-hidden='true'>
            {' '}*
          </span>
        )}
      </label>
      <textarea
        ref={refs}
        id={areaId}
        className={cx('vui-input', className)}
        data-size={size === 'lg' ? 'lg' : undefined}
        required={required}
        maxLength={maxLength}
        value={value}
        defaultValue={defaultValue}
        {...props}
        aria-invalid={shownError ? true : invalid}
        aria-describedby={cx(describedBy, noteId, countId) || undefined}
        onInvalid={(event) => {
          native.onInvalid(event)
          onInvalid?.(event)
        }}
        onInput={(event) => {
          native.onInput(event)
          onInput?.(event)
        }}
        onChange={(event) => {
          if (counted) setOwnLength(event.currentTarget.value.length)
          native.onChange(event)
          onChange?.(event)
        }}
      />
      {(note || counted) && (
        <div className='vui-field-foot'>
          {shownError ? (
            <div key='error' id={noteId} className='vui-hint' role='alert'>
              {shownError}
            </div>
          ) : hint ? (
            <div key='hint' id={noteId} className='vui-hint'>
              {hint}
            </div>
          ) : (
            <span />
          )}
          {counted && (
            <span id={countId} className='vui-field-count'>
              {length} / {maxLength}
            </span>
          )}
        </div>
      )}
      {/* The visible count is read with the field (aria-describedby); this speaks up only near the limit */}
      {counted && (
        <span className='vui-sr-only' role='status'>
          {near ? remainingLabel(remaining) : ''}
        </span>
      )}
    </div>
  )
}
