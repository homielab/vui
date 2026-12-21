'use client'

import { useId, useMemo, type ComponentProps, type ReactNode } from 'react'

import { cx, mergeRefs } from '@/registry/vui/lib/vui'

export interface CheckboxProps extends Omit<ComponentProps<'input'>, 'type' | 'size'> {
  label: ReactNode
  /** A second line under the label: read as the checkbox's description, not its name. */
  hint?: ReactNode
  /** Replaces the hint, in danger colour with a warning mark, and is read out when it appears. */
  error?: ReactNode
  /** "Some of these": shows a dash. Clicking clears it. */
  indeterminate?: boolean
  /** lg: a 24px box, for touch screens. */
  size?: 'md' | 'lg'
  /** Classes for the outermost element; className goes on the <input>. */
  fieldClassName?: string
}

/** A yes/no choice that takes effect when the form is saved. For settings that apply at once, use Switch. */
export function Checkbox({
  label,
  hint,
  error,
  indeterminate = false,
  size,
  className,
  fieldClassName,
  id,
  ref,
  required,
  'aria-describedby': describedBy,
  'aria-invalid': invalid,
  ...props
}: CheckboxProps) {
  const autoId = useId()
  const inputId = id ?? autoId
  const noteId = error || hint ? `${inputId}-note` : undefined

  // indeterminate is a DOM property, not an attribute: set it on the node, and still
  // hand the node to the caller's ref.
  const refs = useMemo(
    () =>
      mergeRefs((node: HTMLInputElement | null) => {
        if (node) node.indeterminate = indeterminate
      }, ref),
    [indeterminate, ref],
  )

  const control = (
    <label className={cx('vui-check', !noteId && fieldClassName)}>
      <input
        ref={refs}
        id={inputId}
        type='checkbox'
        className={cx('vui-checkbox', className)}
        data-size={size === 'lg' ? 'lg' : undefined}
        required={required}
        {...props}
        aria-invalid={error ? true : invalid}
        aria-describedby={cx(describedBy, noteId) || undefined}
      />
      <span>
        {label}
        {required && (
          <span className='vui-required' aria-hidden='true'>
            {' '}*
          </span>
        )}
      </span>
    </label>
  )
  if (!noteId) return control

  return (
    <div className={cx('vui-check-item', fieldClassName)} data-invalid={error ? '' : undefined}>
      {control}
      {error ? (
        <div key='error' id={noteId} className='vui-hint' role='alert'>
          {error}
        </div>
      ) : (
        <div key='hint' id={noteId} className='vui-check-hint'>
          {hint}
        </div>
      )}
    </div>
  )
}
