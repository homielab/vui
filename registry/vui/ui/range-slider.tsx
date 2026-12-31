'use client'

import { Slider as BaseSlider } from '@base-ui/react/slider'
import { useId, type ComponentProps, type ReactNode } from 'react'

import { useVuiLocale } from '@/registry/vui/lib/locale'
import { rangeSliderText } from '@/registry/vui/lib/messages'
import { cx } from '@/registry/vui/lib/vui'

export type RangeValue = [from: number, to: number]

export interface RangeSliderProps extends Omit<
  ComponentProps<typeof BaseSlider.Root<RangeValue>>,
  | 'children'
  | 'className'
  | 'format'
  | 'value'
  | 'defaultValue'
  | 'onValueChange'
  | 'onValueCommitted'
  | 'orientation'
  | 'render'
  | 'style'
> {
  label: ReactNode
  hint?: ReactNode
  /** Replaces the hint, in danger colour with a warning mark, and is read out when it appears. */
  error?: ReactNode
  value?: RangeValue
  /** Default: the whole range. */
  defaultValue?: RangeValue
  onValueChange?: (value: RangeValue) => void
  /** Once the thumb is let go: the moment to ask a server. */
  onValueCommitted?: (value: RangeValue) => void
  /** How a value reads next to the label and to screen readers, e.g. (v) => `${v} tr`. */
  format?: (value: number) => string
  /** Names of the two thumbs. Default 'Từ' and 'Đến'. */
  thumbLabels?: [from: string, to: string]
  className?: string
}

/** Two thumbs on one line: a price or an age between two ends. `name` sends both numbers. */
export function RangeSlider({
  label,
  hint,
  error,
  min = 0,
  max = 100,
  value,
  defaultValue = [min, max],
  onValueChange,
  onValueCommitted,
  format = String,
  thumbLabels,
  className,
  ...props
}: RangeSliderProps) {
  const words = rangeSliderText[useVuiLocale() ?? 'vi']
  const noteId = `${useId()}-note`
  const names = thumbLabels ?? [words.from, words.to]
  const pair = (next: number | readonly number[]) => next as RangeValue
  return (
    <BaseSlider.Root<RangeValue>
      className={cx('vui-field vui-range-slider', className)}
      data-invalid={error ? '' : undefined}
      min={min}
      max={max}
      value={value}
      defaultValue={defaultValue}
      // Dragged, a thumb stops at the other instead of passing it
      thumbCollisionBehavior='none'
      onValueChange={(next) => onValueChange?.(pair(next))}
      onValueCommitted={(next) => onValueCommitted?.(pair(next))}
      {...props}>
      <div className='vui-slider-head'>
        <BaseSlider.Label className='vui-label'>{label}</BaseSlider.Label>
        <BaseSlider.Value className='vui-slider-value' aria-live='off'>
          {(_, [from, to]) => `${format(from)} – ${format(to)}`}
        </BaseSlider.Value>
      </div>
      <BaseSlider.Control className='vui-range-slider-control'>
        <BaseSlider.Track className='vui-range-slider-track'>
          <BaseSlider.Indicator className='vui-range-slider-fill' />
          {names.map((name, index) => (
            <BaseSlider.Thumb
              key={index}
              index={index}
              className='vui-range-slider-thumb'
              aria-label={name}
              getAriaValueText={(_, one) => format(one)}
              aria-describedby={error || hint ? noteId : undefined}
            />
          ))}
        </BaseSlider.Track>
      </BaseSlider.Control>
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
    </BaseSlider.Root>
  )
}
