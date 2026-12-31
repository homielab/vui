'use client'

import { useEffect, useMemo, useRef, useState } from 'react'

import { useVuiLocale } from '@/registry/vui/lib/locale'
import { timePickerText } from '@/registry/vui/lib/messages'
import { docGio } from '@/registry/vui/lib/vi'
import { mergeRefs, onFormReset } from '@/registry/vui/lib/vui'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger
} from '@/registry/vui/ui/dropdown-menu'
import { ClockIcon } from '@/registry/vui/ui/icons'
import { InputGroup, type InputGroupProps } from '@/registry/vui/ui/input-group'

const pad = (n: number) => String(n).padStart(2, '0')
const minutesOf = (time: string) =>
  Number(time.slice(0, 2)) * 60 + Number(time.slice(3))

export interface TimePickerProps extends Omit<
  InputGroupProps,
  | 'type'
  | 'prefix'
  | 'suffix'
  | 'children'
  | 'value'
  | 'defaultValue'
  | 'min'
  | 'max'
  | 'step'
> {
  /** 'HH:mm' on a 24-hour clock, '' for none. */
  value?: string
  defaultValue?: string
  onValueChange?: (time: string) => void
  /** Earliest time, 'HH:mm'. */
  min?: string
  /** Latest time, 'HH:mm'. */
  max?: string
  /** Minutes between the times in the list. Any time can still be typed. */
  step?: number
  /** Times in the list that cannot be chosen, nor typed: already booked. */
  isTimeDisabled?: (time: string) => boolean
  /** Words shown or read out. */
  labels?: {
    open?: string
    invalid?: string
    early?: (min: string) => string
    late?: (max: string) => string
    taken?: string
  }
}

/** The list opens at the chosen time, not at midnight. */
function showChosen(list: HTMLElement | null) {
  const frame = requestAnimationFrame(() =>
    list?.querySelector<HTMLElement>('[aria-checked=true]')?.focus()
  )
  return () => cancelAnimationFrame(frame)
}

/**
 * A time typed as people write it ('8h30', '830', '8:30 tối') or picked from a list; ↓ opens the list.
 * Always 24 hours; the form gets 'HH:mm'.
 */
export function TimePicker({
  value,
  defaultValue = '',
  onValueChange,
  min = '00:00',
  max = '23:59',
  step = 30,
  isTimeDisabled,
  labels,
  error,
  disabled,
  readOnly,
  onKeyDown,
  onBlur,
  onChange,
  placeholder = '--:--',
  ref,
  ...props
}: TimePickerProps) {
  const words = { ...timePickerText[useVuiLocale() ?? 'vi'], ...labels }
  const [own, setOwn] = useState(defaultValue)
  const time = value ?? own
  // What is being typed; null shows the value
  const [draft, setDraft] = useState<string | null>(null)
  // What is wrong shows once the person has left the field, not while they type
  const [left, setLeft] = useState(false)
  const [open, setOpen] = useState(false)
  const input = useRef<HTMLInputElement>(null)
  const refs = useMemo(() => mergeRefs(input, ref), [ref])
  useEffect(
    () =>
      onFormReset(input.current, () => {
        setOwn(defaultValue)
        setDraft(null)
        setLeft(false)
      }),
    [defaultValue]
  )

  const every = Number.isFinite(step) && step >= 1 ? Math.round(step) : 30
  const times = useMemo(() => {
    const list: string[] = []
    for (let at = minutesOf(min); at <= minutesOf(max); at += every)
      list.push(`${pad(Math.floor(at / 60))}:${pad(at % 60)}`)
    return list
  }, [min, max, every])

  /** Why a text cannot be the time, or ''. */
  function fault(text: string) {
    if (!text.trim()) return ''
    const parsed = docGio(text)
    if (!parsed) return words.invalid
    if (parsed < min) return words.early(min)
    if (parsed > max) return words.late(max)
    return isTimeDisabled?.(parsed) ? words.taken : ''
  }

  // The browser's own validation stops the form and shows the message, as for any field
  const problem = fault(draft ?? time)
  useEffect(() => input.current?.setCustomValidity(problem), [problem])

  function change(next: string) {
    setDraft(null)
    if (next === time) return
    setOwn(next)
    onValueChange?.(next)
  }

  function commit() {
    if (draft !== null && !fault(draft)) change(docGio(draft) ?? '')
  }

  return (
    <InputGroup
      ref={refs}
      type='text'
      autoComplete='off'
      placeholder={placeholder}
      disabled={disabled}
      readOnly={readOnly}
      {...props}
      error={error || (left && problem) || undefined}
      value={draft ?? time}
      onChange={(event) => {
        setDraft(event.currentTarget.value)
        setLeft(false)
        onChange?.(event)
      }}
      onBlur={(event) => {
        setLeft(true)
        commit()
        onBlur?.(event)
      }}
      onKeyDown={(event) => {
        onKeyDown?.(event)
        if (event.defaultPrevented || disabled || readOnly) return
        if (event.key === 'ArrowDown') {
          event.preventDefault()
          commit()
          setOpen(true)
        }
        if (event.key === 'Enter') commit()
      }}
      suffix={
        <DropdownMenu open={open} onOpenChange={setOpen}>
          <DropdownMenuTrigger
            className='vui-input-group-button'
            aria-label={words.open}
            disabled={disabled || readOnly}>
            <ClockIcon />
          </DropdownMenuTrigger>
          <DropdownMenuContent
            className='vui-time-picker-list'
            align='end'
            finalFocus={input}
            ref={showChosen}>
            <DropdownMenuRadioGroup
              value={time}
              onValueChange={(next) => change(String(next))}>
              {times.map((one) => (
                <DropdownMenuRadioItem
                  key={one}
                  value={one}
                  disabled={isTimeDisabled?.(one)}
                  closeOnClick>
                  {one}
                </DropdownMenuRadioItem>
              ))}
            </DropdownMenuRadioGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      }
    />
  )
}
