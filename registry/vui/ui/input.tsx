'use client'

import { useId, type ComponentProps, type ReactNode } from 'react'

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
  /** lg: 48px tall, for touch screens and sign-in pages. */
  size?: 'md' | 'lg'
  /** Classes for the wrapper; className goes on the <input>. */
  fieldClassName?: string
}

export function Input({
  label,
  hint,
  error,
  size,
  className,
  fieldClassName,
  id,
  required,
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
      <input
        id={inputId}
        className={cx('vui-input', className)}
        data-size={size === 'lg' ? 'lg' : undefined}
        required={required}
        {...props}
        aria-invalid={shownError ? true : invalid}
        aria-describedby={cx(describedBy, noteId) || undefined}
        onInvalid={(event) => {
          native.onInvalid(event)
          onInvalid?.(event)
        }}
        onChange={(event) => {
          native.onChange(event)
          onChange?.(event)
        }}
        onInput={(event) => {
          native.onInput(event)
          onInput?.(event)
        }}
      />
      {shownError ? (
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
      )}
    </div>
  )
}
