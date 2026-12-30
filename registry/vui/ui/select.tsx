'use client'

import { useId, type ComponentProps, type ReactNode } from 'react'

import { quietChecks, useNativeError } from '@/registry/vui/lib/use-validity'
import { cx } from '@/registry/vui/lib/vui'

export interface SelectProps extends Omit<ComponentProps<'select'>, 'size'> {
  label: ReactNode
  hint?: ReactNode
  /** Replaces the hint and is read out when it appears. Say what is wrong and how to fix it. */
  error?: ReactNode
  /** Shown while nothing is chosen, and not in the list, e.g. "Chọn tỉnh". */
  placeholder?: string
  /** sm: 32px tall, beside small buttons. lg: 48px tall, for touch screens and sign-in pages. */
  size?: 'sm' | 'md' | 'lg'
  /** Classes for the wrapper; className goes on the <select>. */
  fieldClassName?: string
}

/** A native <select>: phones show their own picker, keyboards and screen readers just work. */
export function Select({
  label,
  hint,
  error,
  placeholder,
  size,
  className,
  fieldClassName,
  id,
  required,
  children,
  value,
  defaultValue,
  onInvalid,
  onChange,
  onInput,
  'aria-describedby': describedBy,
  'aria-invalid': invalid,
  ...props
}: SelectProps) {
  const autoId = useId()
  const selectId = id ?? autoId
  const native = useNativeError(error)
  const shownError = error || native.message || undefined
  const noteId = shownError || hint ? `${selectId}-note` : undefined
  // Uncontrolled with a placeholder and no default: start on the placeholder.
  const initial = value === undefined && defaultValue === undefined && placeholder ? '' : defaultValue

  return (
    <div ref={quietChecks} className={cx('vui-field', fieldClassName)} data-invalid={shownError ? '' : undefined}>
      <label className='vui-label' htmlFor={selectId}>
        {label}
        {required && (
          <span className='vui-required' aria-hidden='true'>
            {' '}*
          </span>
        )}
      </label>
      <div className='vui-select-wrap'>
        <select
          id={selectId}
          className={cx('vui-select', className)}
          data-size={size === 'md' ? undefined : size}
          required={required}
          value={value}
          defaultValue={value === undefined ? initial : undefined}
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
          }}>
          {placeholder && (
            <option value='' disabled hidden>
              {placeholder}
            </option>
          )}
          {children}
        </select>
      </div>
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
