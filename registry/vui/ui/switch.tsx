import { useId, type ComponentProps, type ReactNode } from 'react'

import { cx } from '@/registry/vui/lib/vui'

export interface SwitchProps extends Omit<ComponentProps<'input'>, 'type' | 'role' | 'size'> {
  label: ReactNode
  /** A second line under the label: read as the switch's description, not its name. */
  hint?: ReactNode
  /** Replaces the hint, in danger colour with a warning mark, and is read out when it appears. */
  error?: ReactNode
  /** Called with the new state; onChange works too. */
  onCheckedChange?: (checked: boolean) => void
  /** lg: 52 × 28px, for touch screens. */
  size?: 'md' | 'lg'
  /** Classes for the outermost element; className goes on the <input>. */
  fieldClassName?: string
}

/**
 * For settings that apply at once, without a Save button. A native checkbox with the
 * switch role: `checked` / `defaultChecked`, `name`, `disabled` and `ref` work as on any
 * checkbox, and in a form it submits `name=on` (or `value`) only while it is on.
 */
export function Switch({
  label,
  hint,
  error,
  onCheckedChange,
  onChange,
  size,
  className,
  fieldClassName,
  id,
  'aria-describedby': describedBy,
  'aria-invalid': invalid,
  ...props
}: SwitchProps) {
  const autoId = useId()
  const inputId = id ?? autoId
  const noteId = error || hint ? `${inputId}-note` : undefined

  const control = (
    <label className={cx('vui-switch-label', !noteId && fieldClassName)}>
      <input
        id={inputId}
        type='checkbox'
        role='switch'
        className={cx('vui-switch', className)}
        data-size={size === 'lg' ? 'lg' : undefined}
        {...props}
        aria-invalid={error ? true : invalid}
        aria-describedby={cx(describedBy, noteId) || undefined}
        // No handler unless one was passed, so a server component can render the switch
        onChange={
          onChange || onCheckedChange
            ? (event) => {
                onChange?.(event)
                onCheckedChange?.(event.currentTarget.checked)
              }
            : undefined
        }
      />
      {label}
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
