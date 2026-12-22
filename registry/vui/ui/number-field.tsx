'use client'

import { NumberField as BaseNumberField } from '@base-ui/react/number-field'
import { useId, type ComponentProps, type ReactNode } from 'react'

import { useVuiLocale } from '@/registry/vui/lib/locale'
import { numberFieldText } from '@/registry/vui/lib/messages'
import { quietChecks, useNativeError } from '@/registry/vui/lib/use-validity'
import { cx } from '@/registry/vui/lib/vui'

type RootProps = ComponentProps<typeof BaseNumberField.Root>

export interface NumberFieldProps extends Omit<RootProps, 'className' | 'style' | 'render' | 'children'> {
  /** Always shown. */
  label: ReactNode
  hint?: ReactNode
  /** Replaces the hint, in danger colour with a warning mark, and is read out when it appears. */
  error?: ReactNode
  placeholder?: string
  /** lg: 48px tall with 17px text, for touch screens. */
  size?: 'md' | 'lg'
  /** Names of the two buttons. */
  labels?: { decrement?: string; increment?: string }
  /** Classes for the input; fieldClassName for the wrapper. */
  className?: string
  fieldClassName?: string
  'aria-describedby'?: string
}

/**
 * A number with a button to lower it and one to raise it. The arrow keys step by `step`
 * (Shift: `largeStep`), holding a button repeats, and the value never passes `min` / `max`.
 * Numbers are written the Vietnamese way (1.250,5) unless `locale` or a VuiProvider says otherwise.
 */
export function NumberField({
  label,
  hint,
  error,
  placeholder,
  size,
  labels = {},
  className,
  fieldClassName,
  id,
  required,
  locale,
  onValueChange,
  'aria-describedby': describedBy,
  ...props
}: NumberFieldProps) {
  const provided = useVuiLocale() ?? 'vi'
  const words = numberFieldText[provided]
  const { decrement = words.decrement, increment = words.increment } = labels
  const autoId = useId()
  const inputId = id ?? autoId
  const native = useNativeError(error)
  const shownError = error || native.message || undefined
  const noteId = shownError || hint ? `${inputId}-note` : undefined

  return (
    <div
      ref={quietChecks}
      className={cx('vui-field', fieldClassName)}
      data-invalid={shownError ? '' : undefined}
      onInvalidCapture={native.onInvalid}>
      <label className='vui-label' htmlFor={inputId}>
        {label}
        {required && (
          <span className='vui-required' aria-hidden='true'>
            {' '}*
          </span>
        )}
      </label>
      <BaseNumberField.Root
        id={inputId}
        required={required}
        locale={locale ?? (provided === 'en' ? 'en-US' : 'vi-VN')}
        {...props}
        onValueChange={(value, details) => {
          native.clear()
          onValueChange?.(value, details)
        }}>
        <BaseNumberField.Group className='vui-number' data-size={size === 'lg' ? 'lg' : undefined}>
          <BaseNumberField.Decrement className='vui-number-step' aria-label={decrement}>
            <svg width='16' height='16' viewBox='0 0 16 16' fill='none' stroke='currentColor' strokeWidth='1.8' strokeLinecap='round' aria-hidden='true'>
              <path d='M3 8h10' />
            </svg>
          </BaseNumberField.Decrement>
          <BaseNumberField.Input
            className={cx('vui-number-input', className)}
            placeholder={placeholder}
            aria-invalid={shownError ? true : undefined}
            aria-describedby={cx(describedBy, noteId) || undefined}
            onChange={native.onChange}
            onInput={native.onInput}
          />
          <BaseNumberField.Increment className='vui-number-step' aria-label={increment}>
            <svg width='16' height='16' viewBox='0 0 16 16' fill='none' stroke='currentColor' strokeWidth='1.8' strokeLinecap='round' aria-hidden='true'>
              <path d='M3 8h10M8 3v10' />
            </svg>
          </BaseNumberField.Increment>
        </BaseNumberField.Group>
      </BaseNumberField.Root>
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
