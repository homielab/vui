import { useId, type ChangeEventHandler, type ComponentProps, type ReactNode } from 'react'

import { LocaleNamed, LocaleText } from '@/registry/vui/lib/locale'
import { ratingText } from '@/registry/vui/lib/messages'
import { cx } from '@/registry/vui/lib/vui'

export interface RatingProps extends Omit<ComponentProps<'fieldset'>, 'children' | 'defaultValue' | 'onChange'> {
  /** The question, shown as the group's legend. */
  legend: ReactNode
  /** Highest score. */
  max?: number
  name?: string
  /** Controlled value (with onValueChange); or defaultValue and let the browser keep it. */
  value?: number
  defaultValue?: number
  onValueChange?: (value: number) => void
  /** The native change event of the radio that was picked, as on an <input>. */
  onChange?: ChangeEventHandler<HTMLInputElement>
  required?: boolean
  size?: 'sm' | 'md'
  /** What each flower is read as; defaults to "3 trên 5" ("3 out of 5" in English). */
  itemLabel?: (value: number, max: number) => string
  hint?: ReactNode
  /** Replaces the hint, in danger colour with a warning mark, and is read out when it appears. */
  error?: ReactNode
}

/**
 * A score from 1 to max as a radio group of hoa thị flowers: arrow keys pick, the form
 * sends the number, no script needed. Other props go to the <fieldset>.
 */
export function Rating({
  legend,
  max = 5,
  name,
  value,
  defaultValue,
  onValueChange,
  onChange,
  required,
  size = 'md',
  itemLabel,
  hint,
  error,
  className,
  'aria-describedby': describedBy,
  ...props
}: RatingProps) {
  const autoId = useId()
  const legendId = `${autoId}-legend`
  const noteId = error || hint ? `${autoId}-note` : undefined
  const controlled = value !== undefined

  return (
    <fieldset
      role='radiogroup'
      className={cx('vui-fieldset', className)}
      data-invalid={error ? '' : undefined}
      aria-labelledby={legendId}
      aria-required={required || undefined}
      aria-invalid={error ? true : undefined}
      {...props}
      aria-describedby={cx(describedBy, noteId) || undefined}>
      <legend id={legendId} className='vui-legend'>
        {legend}
        {required && (
          <span className='vui-required' aria-hidden='true'>
            {' '}*
          </span>
        )}
      </legend>
      <div className='vui-rating' data-size={size === 'sm' ? 'sm' : undefined}>
        {Array.from({ length: max }, (_, index) => {
          const score = index + 1
          return (
            <label key={score} className='vui-rating-item'>
              <input
                type='radio'
                name={name ?? autoId}
                value={score}
                checked={controlled ? value === score : undefined}
                defaultChecked={controlled ? undefined : defaultValue === score}
                required={required}
                onChange={
                  onChange || onValueChange
                    ? (event) => {
                        onChange?.(event)
                        onValueChange?.(score)
                      }
                    : undefined
                }
              />
              <span className='vui-sr-only'>
                {itemLabel ? itemLabel(score, max) : <LocaleText vi={ratingText.vi.item(score, max)} en={ratingText.en.item(score, max)} />}
              </span>
            </label>
          )
        })}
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
    </fieldset>
  )
}

export interface RatingDisplayProps extends Omit<ComponentProps<'span'>, 'children'> {
  value: number
  max?: number
  size?: 'sm' | 'md'
  /** Read by screen readers; defaults to "4 trên 5 điểm" ("Rated 4 out of 5" in English). */
  label?: string
}

/** A score that is only shown: one image with a text name, the flowers hidden inside it. */
export function RatingDisplay({ value, max = 5, size = 'md', label, className, ...props }: RatingDisplayProps) {
  // To the nearest half: 4.5 draws four flowers and a half, 4.8 rounds up to five, 4.2 down to four
  const halves = Math.round(value * 2)
  return (
    <LocaleNamed
      as='span'
      role='img'
      names={{ vi: label ?? ratingText.vi.score(value, max), en: label ?? ratingText.en.score(value, max) }}
      className={cx('vui-rating', className)}
      data-size={size === 'sm' ? 'sm' : undefined}
      {...props}>
      {Array.from({ length: max }, (_, index) => (
        <span key={index} className='vui-rating-item' data-on={index * 2 + 2 <= halves ? '' : index * 2 + 1 === halves ? 'half' : undefined} />
      ))}
    </LocaleNamed>
  )
}
