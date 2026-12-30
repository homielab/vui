'use client'

import { useId, type ComponentProps, type ReactNode } from 'react'

import { useCount } from '@/registry/vui/lib/use-count'
import { quietChecks, useNativeError } from '@/registry/vui/lib/use-validity'
import { cx } from '@/registry/vui/lib/vui'

export interface TextareaProps extends ComponentProps<'textarea'> {
  label: ReactNode
  hint?: ReactNode
  /** Replaces the hint and is read out when it appears. */
  error?: ReactNode
  /** Show "12 / 500" under the box; needs maxLength. Works with value or defaultValue. */
  showCount?: boolean
  /** Counts to this number without stopping the typing: for a limit your own validation checks. Use it in place of `showCount` and `maxLength`. */
  maxCount?: number
  /** How long a text is, for a limit that is not in characters: (text) => new TextEncoder().encode(text).length for bytes. Goes with `maxCount`. */
  countBy?: (text: string) => number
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
  maxCount,
  countBy,
  remainingLabel,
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
  const shownError = error || native.message || undefined
  const note = shownError || hint
  const noteId = note ? `${areaId}-note` : undefined

  const { ref: refs, onChange: countTyped, shown } = useCount({ limit: maxCount ?? (showCount ? maxLength : undefined), countBy, value, defaultValue, remainingLabel, ref })
  const countId = shown ? `${areaId}-count` : undefined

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
          countTyped(event)
          native.onChange(event)
          onChange?.(event)
        }}
      />
      {(note || shown) && (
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
          {shown && (
            <span id={countId} className='vui-field-count' data-over={shown.over || undefined}>
              {shown.text}
            </span>
          )}
        </div>
      )}
      {/* The visible count is read with the field (aria-describedby); this speaks up only near the limit */}
      {shown && (
        <span className='vui-sr-only' role='status'>
          {shown.status}
        </span>
      )}
    </div>
  )
}
