'use client'

import { useId, useRef, type ChangeEvent, type ComponentProps, type ReactNode } from 'react'

import { cx } from '@/registry/vui/lib/vui'

export interface OtpInputProps extends Omit<ComponentProps<'input'>, 'type' | 'maxLength' | 'size'> {
  label: ReactNode
  hint?: ReactNode
  /** Replaces the hint, in danger colour with a warning mark, and is read out when it appears. */
  error?: ReactNode
  /** Number of characters, 4 to 8; anything outside is brought to the nearest of the two. */
  length?: number
  /** Digits only (the default) or letters and digits. */
  mode?: 'numeric' | 'alphanumeric'
  size?: 'sm' | 'md'
  /** Called once every box is filled, with the code. */
  onComplete?: (code: string) => void
  /** Classes for the wrapper; className goes on the <input>. */
  fieldClassName?: string
}

/**
 * A one-time code in boxes. One real input: paste the whole code, autofill from SMS
 * (autocomplete="one-time-code"), and screen readers read it as one field. Spaces and
 * dashes in a pasted code are dropped.
 */
export function OtpInput({
  label,
  hint,
  error,
  length: wanted = 6,
  mode = 'numeric',
  size = 'md',
  onComplete,
  onChange,
  className,
  fieldClassName,
  id,
  required,
  'aria-describedby': describedBy,
  'aria-invalid': invalid,
  ...props
}: OtpInputProps) {
  const autoId = useId()
  const inputId = id ?? autoId
  const length = Number.isFinite(wanted) ? Math.min(8, Math.max(4, Math.round(wanted))) : 6
  const noteId = error || hint ? `${inputId}-note` : undefined
  const keep = mode === 'numeric' ? /[^0-9]/g : /[^0-9a-zA-Z]/g
  // The code last completed: a key pressed on a full field does not complete it again
  const completed = useRef<string | null>(null)

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget
    const code = input.value.replace(keep, '').slice(0, length)
    if (code !== input.value) input.value = code
    onChange?.(event)
    if (code.length < length) completed.current = null
    else if (code !== completed.current) {
      completed.current = code
      onComplete?.(code)
    }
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
      <div className='vui-otp' data-size={size === 'sm' ? 'sm' : undefined}>
        <input
          id={inputId}
          className={cx('vui-otp-input', className)}
          type='text'
          inputMode={mode === 'numeric' ? 'numeric' : 'text'}
          autoComplete='one-time-code'
          autoCapitalize='off'
          spellCheck={false}
          required={required}
          pattern={mode === 'numeric' ? `[0-9]{${length}}` : `[0-9a-zA-Z]{${length}}`}
          // No maxLength: a pasted "123 456" is cleaned before it is cut to length
          {...props}
          onChange={handleChange}
          aria-invalid={error ? true : invalid}
          aria-describedby={cx(describedBy, noteId) || undefined}
        />
        <span className='vui-otp-cells' aria-hidden='true'>
          {Array.from({ length }, (_, index) => (
            <span key={index} />
          ))}
        </span>
      </div>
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
