import { useId, type ComponentProps, type ReactNode } from 'react'

import { cx } from '@/registry/vui/lib/vui'

export interface FieldsetProps extends ComponentProps<'fieldset'> {
  /** The question or section name. */
  legend: ReactNode
  orientation?: 'vertical' | 'horizontal'
  /** A note under the fields, for the whole group. */
  hint?: ReactNode
  /** Replaces the hint, in danger colour with a warning mark, and is read out when it appears. */
  error?: ReactNode
}

/** Groups related fields (or checkboxes) under one legend. */
export function Fieldset({
  legend,
  orientation = 'vertical',
  hint,
  error,
  className,
  children,
  'aria-describedby': describedBy,
  ...props
}: FieldsetProps) {
  const autoId = useId()
  const noteId = error || hint ? `${autoId}-note` : undefined
  return (
    <fieldset
      className={cx('vui-fieldset', className)}
      data-orientation={orientation}
      data-invalid={error ? '' : undefined}
      {...props}
      aria-describedby={cx(describedBy, noteId) || undefined}>
      <legend className='vui-legend'>{legend}</legend>
      {children}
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
    </fieldset>
  )
}
