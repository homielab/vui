'use client'

import {
  useId,
  useMemo,
  useRef,
  type ComponentProps,
  type MouseEvent,
  type ReactNode
} from 'react'

import { quietChecks, useNativeError } from '@/registry/vui/lib/use-validity'
import { cx, mergeRefs } from '@/registry/vui/lib/vui'

export interface InputGroupProps extends Omit<
  ComponentProps<'input'>,
  'size' | 'prefix' | 'children'
> {
  /** Always shown: never use the placeholder as the label. */
  label: ReactNode
  /** Keeps the label for screen readers only: for a search box whose icon says it all. */
  hideLabel?: boolean
  hint?: ReactNode
  /** Replaces the hint, in danger colour with a warning mark, and is read out when it appears. */
  error?: ReactNode
  /** Before the text, inside the frame: a unit or an address as text ("https://"), an icon, a button. */
  prefix?: ReactNode
  /** After the text, inside the frame: "kg", "/ tháng", an InputGroupButton. */
  suffix?: ReactNode
  /** lg: 48px tall, for touch screens and sign-in pages. */
  size?: 'md' | 'lg'
  /** Under the frame, before the hint: rules, a meter. */
  children?: ReactNode
  /** Classes for the wrapper; className goes on the <input>. */
  fieldClassName?: string
}

const isText = (node: ReactNode) =>
  typeof node === 'string' || typeof node === 'number'

/** An input with something inside its frame: a unit, an icon, a button. Text in the frame is read out with the field. */
export function InputGroup({
  label,
  hideLabel = false,
  hint,
  error,
  prefix,
  suffix,
  size,
  children,
  className,
  fieldClassName,
  id,
  ref,
  required,
  disabled,
  readOnly,
  onInvalid,
  onChange,
  onInput,
  'aria-describedby': describedBy,
  'aria-invalid': invalid,
  ...props
}: InputGroupProps) {
  const autoId = useId()
  const inputId = id ?? autoId
  const input = useRef<HTMLInputElement>(null)
  const refs = useMemo(() => mergeRefs(input, ref), [ref])
  const native = useNativeError(error)
  const shownError = error || native.message || undefined
  const noteId = shownError || hint ? `${inputId}-note` : undefined
  const isInvalid =
    Boolean(shownError) ||
    (invalid !== undefined && invalid !== false && invalid !== 'false')

  const side = (node: ReactNode, name: 'prefix' | 'suffix') =>
    isText(node) ? (
      <span id={`${inputId}-${name}`} className='vui-input-group-text'>
        {node}
      </span>
    ) : (
      node
    )

  // The frame looks like the field, so a press anywhere on it lands in the field
  function handleMouseDown(event: MouseEvent<HTMLDivElement>) {
    if (
      event.target === input.current ||
      (event.target as Element).closest('button, a, input, select, [tabindex]')
    )
      return
    event.preventDefault()
    input.current?.focus()
  }

  return (
    <div
      ref={quietChecks}
      className={cx('vui-field', fieldClassName)}
      data-invalid={isInvalid ? '' : undefined}>
      <label
        className={cx('vui-label', hideLabel && 'vui-sr-only')}
        htmlFor={inputId}>
        {label}
        {required && (
          <span className='vui-required' aria-hidden='true'>
            {' '}
            *
          </span>
        )}
      </label>
      <div
        className='vui-input-group'
        data-size={size === 'lg' ? 'lg' : undefined}
        data-disabled={disabled ? '' : undefined}
        data-readonly={readOnly ? '' : undefined}
        onMouseDown={handleMouseDown}>
        {side(prefix, 'prefix')}
        <input
          ref={refs}
          id={inputId}
          className={cx('vui-input-group-input', className)}
          required={required}
          disabled={disabled}
          readOnly={readOnly}
          {...props}
          aria-invalid={shownError ? true : invalid}
          aria-describedby={
            cx(
              describedBy,
              isText(prefix) && `${inputId}-prefix`,
              isText(suffix) && `${inputId}-suffix`,
              noteId
            ) || undefined
          }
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
        {side(suffix, 'suffix')}
      </div>
      {children}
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

export type InputGroupButtonProps = ComponentProps<'button'>

/** A quiet button inside the frame. Only an icon? Give it an aria-label. */
export function InputGroupButton({
  className,
  ...props
}: InputGroupButtonProps) {
  return (
    <button
      type='button'
      className={cx('vui-input-group-button', className)}
      {...props}
    />
  )
}
