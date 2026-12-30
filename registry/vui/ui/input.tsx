'use client'

import { useId, type ComponentProps, type ReactNode } from 'react'

import { useCount } from '@/registry/vui/lib/use-count'
import { quietChecks, useNativeError } from '@/registry/vui/lib/use-validity'
import { cx } from '@/registry/vui/lib/vui'

export interface InputProps extends Omit<ComponentProps<'input'>, 'size'> {
  /** Always shown: never use the placeholder as the label. */
  label: ReactNode
  hint?: ReactNode
  /**
   * Replaces the hint, in danger colour with a warning mark, and is read out when it
   * appears. Say what is wrong and how to fix it.
   */
  error?: ReactNode
  /** Show "12 / 60" under the box; needs maxLength, which stops the typing there. Works with value or defaultValue. */
  showCount?: boolean
  /** Counts to this number without stopping the typing: for a limit your own validation checks. Use it in place of `showCount` and `maxLength`. */
  maxCount?: number
  /** How long a text is, for a limit that is not in characters: (text) => new TextEncoder().encode(text).length for bytes. Goes with `maxCount`. */
  countBy?: (text: string) => number
  /** What screen readers hear as the limit comes close. Default: "Còn 12 ký tự", "Đã hết số ký tự cho phép", "Vượt 3 ký tự". */
  remainingLabel?: (remaining: number) => string
  /** lg: 48px tall, for touch screens and sign-in pages. */
  size?: 'md' | 'lg'
  /** Beside the box, on its line: a Button that acts on what is typed ("Check", "Copy", show the password). */
  action?: ReactNode
  /** Classes for the wrapper; className goes on the <input>. */
  fieldClassName?: string
}

export function Input({
  label,
  hint,
  error,
  showCount,
  maxCount,
  countBy,
  remainingLabel,
  size,
  action,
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
}: InputProps) {
  const autoId = useId()
  const inputId = id ?? autoId
  const native = useNativeError(error)
  const shownError = error || native.message || undefined
  const noteId = shownError || hint ? `${inputId}-note` : undefined
  // The field looks invalid whether the error came as `error` or as the caller's aria-invalid
  const isInvalid = Boolean(shownError) || (invalid !== undefined && invalid !== false && invalid !== 'false')

  const { ref: refs, onChange: countTyped, shown } = useCount({ limit: maxCount ?? (showCount ? maxLength : undefined), countBy, value, defaultValue, remainingLabel, ref })
  const countId = shown ? `${inputId}-count` : undefined
  const note = shownError ? (
    // role="alert": read out when the error appears, not only when the field is focused
    <div key='error' id={noteId} className='vui-hint' role='alert'>
      {shownError}
    </div>
  ) : (
    hint && (
      <div key='hint' id={noteId} className='vui-hint'>
        {hint}
      </div>
    )
  )

  const box = (
    <input
      ref={refs}
      id={inputId}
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
      onChange={(event) => {
        countTyped(event)
        native.onChange(event)
        onChange?.(event)
      }}
      onInput={(event) => {
        native.onInput(event)
        onInput?.(event)
      }}
    />
  )

  return (
    <div ref={quietChecks} className={cx('vui-field', fieldClassName)} data-invalid={isInvalid ? '' : undefined}>
      <label className='vui-label' htmlFor={inputId}>
        {label}
        {required && (
          <span className='vui-required' aria-hidden='true'>
            {' '}*
          </span>
        )}
      </label>
      {action ? (
        <div className='vui-input-row'>
          {box}
          {action}
        </div>
      ) : (
        box
      )}
      {shown ? (
        <>
          <div className='vui-field-foot'>
            {note || <span />}
            <span id={countId} className='vui-field-count' data-over={shown.over || undefined}>
              {shown.text}
            </span>
          </div>
          <span className='vui-sr-only' role='status'>
            {shown.status}
          </span>
        </>
      ) : (
        note
      )}
    </div>
  )
}
