'use client'

import { useId, type ChangeEventHandler, type ComponentProps, type ReactNode } from 'react'

import { quietChecks, useNativeError } from '@/registry/vui/lib/use-validity'
import { cx } from '@/registry/vui/lib/vui'

export interface RadioOption {
  value: string
  label: ReactNode
  /** A second line under the label: read as the option's description. */
  hint?: ReactNode
  disabled?: boolean
}

export interface RadioGroupProps
  extends Omit<ComponentProps<'fieldset'>, 'children' | 'defaultValue' | 'onChange'> {
  /** The question, shown as the group's legend. */
  legend: ReactNode
  options: RadioOption[]
  /** The form field name. Left out, the group still works but gets a generated name. */
  name?: string
  /** Controlled value (with onValueChange); leave out and use defaultValue to let the browser keep it. */
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  /** The native change event of the radio that was picked, as on an <input>. */
  onChange?: ChangeEventHandler<HTMLInputElement>
  orientation?: 'vertical' | 'horizontal'
  /** lg: 24px radios, for touch screens. */
  size?: 'md' | 'lg'
  required?: boolean
  /** A line under the options, for the whole group. */
  hint?: ReactNode
  /** Replaces the hint, in danger colour with a warning mark, and is read out when it appears. */
  error?: ReactNode
}

/**
 * One choice out of a few (up to about six); more than that, use Select.
 * Other props (id, disabled for the whole group, onBlur, ref…) go to the <fieldset>.
 */
export function RadioGroup({
  legend,
  options,
  name,
  value,
  defaultValue,
  onValueChange,
  onChange,
  orientation = 'vertical',
  size,
  required,
  hint,
  error,
  className,
  onInvalidCapture,
  'aria-describedby': describedBy,
  'aria-invalid': invalid,
  ...props
}: RadioGroupProps) {
  const autoId = useId()
  const legendId = `${autoId}-legend`
  const native = useNativeError(error)
  const shownError = error || native.message || undefined
  const noteId = shownError || hint ? `${autoId}-note` : undefined
  const controlled = value !== undefined

  return (
    <fieldset
      role='radiogroup'
      className={cx('vui-fieldset', className)}
      data-orientation={orientation}
      data-invalid={shownError ? '' : undefined}
      aria-labelledby={legendId}
      aria-required={required || undefined}
      {...props}
      aria-invalid={shownError ? true : invalid}
      aria-describedby={cx(describedBy, noteId) || undefined}
      onInvalidCapture={(event) => {
        native.onInvalid(event)
        onInvalidCapture?.(event)
      }}>
      <legend ref={quietChecks} id={legendId} className='vui-legend'>
        {legend}
        {required && (
          <span className='vui-required' aria-hidden='true'>
            {' '}*
          </span>
        )}
      </legend>
      {options.map((o, index) => {
        const hintId = o.hint ? `${autoId}-${index}-hint` : undefined
        const radio = (
          <label key={o.value} className='vui-check'>
            <input
              type='radio'
              className='vui-radio'
              data-size={size === 'lg' ? 'lg' : undefined}
              name={name ?? autoId}
              value={o.value}
              checked={controlled ? value === o.value : undefined}
              defaultChecked={controlled ? undefined : defaultValue === o.value}
              disabled={o.disabled}
              required={required}
              aria-describedby={hintId}
              onChange={(event) => {
                native.onChange(event)
                onChange?.(event)
                onValueChange?.(o.value)
              }}
            />
            <span>{o.label}</span>
          </label>
        )
        return hintId ? (
          <div key={o.value} className='vui-check-item'>
            {radio}
            <div id={hintId} className='vui-check-hint'>
              {o.hint}
            </div>
          </div>
        ) : (
          radio
        )
      })}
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
    </fieldset>
  )
}
