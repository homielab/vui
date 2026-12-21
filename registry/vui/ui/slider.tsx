'use client'

import { useEffect, useId, useMemo, useRef, useState, type ComponentProps, type CSSProperties, type ReactNode } from 'react'

import { cx, mergeRefs } from '@/registry/vui/lib/vui'

export interface SliderProps
  extends Omit<ComponentProps<'input'>, 'type' | 'min' | 'max' | 'step' | 'value' | 'defaultValue'> {
  label: ReactNode
  hint?: ReactNode
  /** Replaces the hint, in danger colour with a warning mark, and is read out when it appears. */
  error?: ReactNode
  min?: number
  max?: number
  step?: number
  value?: number
  defaultValue?: number
  onValueChange?: (value: number) => void
  /** How the value reads next to the label and to screen readers, e.g. (v) => `${v}%`. */
  format?: (value: number) => string
  /** Classes for the wrapper; className goes on the <input>. */
  fieldClassName?: string
}

/** A value along a range where the exact number matters less than the feel: volume, size, opacity. */
export function Slider({
  label,
  hint,
  error,
  min = 0,
  max = 100,
  step = 1,
  value,
  defaultValue = min,
  onValueChange,
  onChange,
  format,
  id,
  ref,
  className,
  fieldClassName,
  style,
  'aria-describedby': describedBy,
  'aria-invalid': invalid,
  ...props
}: SliderProps) {
  const autoId = useId()
  const inputId = id ?? autoId
  const noteId = error || hint ? `${inputId}-note` : undefined
  const [own, setOwn] = useState(defaultValue)
  const inputRef = useRef<HTMLInputElement>(null)
  const refs = useMemo(() => mergeRefs(inputRef, ref), [ref])
  // A form reset sends no change event: go back to the starting value
  useEffect(() => {
    const form = inputRef.current?.form
    if (!form) return
    const reset = () => setOwn(defaultValue)
    form.addEventListener('reset', reset)
    return () => form.removeEventListener('reset', reset)
  }, [defaultValue])
  const current = value ?? own
  // An empty range (max <= min) has nothing to fill
  const fill = max > min ? Math.min(100, Math.max(0, ((current - min) / (max - min)) * 100)) : 0

  return (
    <div className={cx('vui-field', fieldClassName)} data-invalid={error ? '' : undefined}>
      <div className='vui-slider-head'>
        <label className='vui-label' htmlFor={inputId}>
          {label}
        </label>
        {/* aria-live off: the slider already reads its value (aria-valuetext) as it moves */}
        <output className='vui-slider-value' htmlFor={inputId} aria-live='off'>
          {format ? format(current) : current}
        </output>
      </div>
      <input
        ref={refs}
        id={inputId}
        type='range'
        className={cx('vui-slider', className)}
        min={min}
        max={max}
        step={step}
        value={current}
        aria-valuetext={format ? format(current) : undefined}
        {...props}
        aria-invalid={error ? true : invalid}
        aria-describedby={cx(describedBy, noteId) || undefined}
        style={{ ...style, '--vui-slider-fill': `${fill}%` } as CSSProperties}
        onChange={(event) => {
          const next = Number(event.currentTarget.value)
          setOwn(next)
          onChange?.(event)
          onValueChange?.(next)
        }}
      />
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
    </div>
  )
}
