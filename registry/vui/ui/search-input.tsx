'use client'

import { useEffect, useMemo, useRef, useState } from 'react'

import { useVuiLocale } from '@/registry/vui/lib/locale'
import { searchInputText } from '@/registry/vui/lib/messages'
import { mergeRefs, onFormReset } from '@/registry/vui/lib/vui'
import { SearchIcon, XIcon } from '@/registry/vui/ui/icons'
import {
  InputGroup,
  InputGroupButton,
  type InputGroupProps
} from '@/registry/vui/ui/input-group'

export interface SearchInputProps extends Omit<
  InputGroupProps,
  'type' | 'prefix' | 'suffix' | 'children' | 'value' | 'defaultValue'
> {
  value?: string
  defaultValue?: string
  /** Each time the text changes, cleared included. */
  onValueChange?: (value: string) => void
  /** Once typing stops for `delay`, and at once on Enter or when cleared: the moment to ask a server. */
  onSearch?: (value: string) => void
  /** Milliseconds without typing before `onSearch`. */
  delay?: number
  /** Results are on their way: a spinner takes the place of the magnifying glass. */
  loading?: boolean
  /** Names the clear button. Default "Xoá chữ đang tìm". */
  clearLabel?: string
}

/** A search box: magnifying glass, a button to clear it (Esc too), and `onSearch` when typing pauses. */
export function SearchInput({
  value,
  defaultValue = '',
  onValueChange,
  onSearch,
  delay = 300,
  loading = false,
  clearLabel,
  onChange,
  onKeyDown,
  disabled,
  readOnly,
  ref,
  ...props
}: SearchInputProps) {
  const words = searchInputText[useVuiLocale() ?? 'vi']
  const [own, setOwn] = useState(defaultValue)
  const text = value ?? own
  const input = useRef<HTMLInputElement>(null)
  const refs = useMemo(() => mergeRefs(input, ref), [ref])
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const asked = useRef(text)
  const typed = useRef(text)
  const search = useRef(onSearch)
  useEffect(() => {
    search.current = onSearch
  })
  useEffect(() => () => clearTimeout(timer.current), [])
  // Emptied from outside (a reset, "clear filters"): the same words can be asked for again
  useEffect(() => {
    if (text || !typed.current) return
    clearTimeout(timer.current)
    typed.current = asked.current = ''
  }, [text])
  useEffect(
    () => onFormReset(input.current, () => setOwn(defaultValue)),
    [defaultValue]
  )

  function ask(next: string) {
    clearTimeout(timer.current)
    if (next === asked.current) return
    asked.current = next
    search.current?.(next)
  }

  function change(next: string) {
    typed.current = next
    setOwn(next)
    onValueChange?.(next)
    clearTimeout(timer.current)
    if (next) timer.current = setTimeout(() => ask(next), delay)
    else ask('')
  }

  // Through the input itself, so a caller's onChange and the form hear it as if it were typed
  function clear() {
    const el = input.current
    if (!el) return
    Object.getOwnPropertyDescriptor(
      HTMLInputElement.prototype,
      'value'
    )?.set?.call(el, '')
    el.dispatchEvent(new Event('input', { bubbles: true }))
    el.focus()
  }

  return (
    <InputGroup
      ref={refs}
      type='search'
      enterKeyHint='search'
      autoComplete='off'
      value={text}
      disabled={disabled}
      readOnly={readOnly}
      {...props}
      prefix={
        loading ? (
          <span className='vui-spinner' data-size='sm' aria-hidden='true' />
        ) : (
          <SearchIcon />
        )
      }
      suffix={
        text && !disabled && !readOnly ? (
          <InputGroupButton
            aria-label={clearLabel ?? words.clear}
            onClick={clear}>
            <XIcon />
          </InputGroupButton>
        ) : undefined
      }
      onChange={(event) => {
        change(event.currentTarget.value)
        onChange?.(event)
      }}
      onKeyDown={(event) => {
        onKeyDown?.(event)
        if (event.defaultPrevented || event.nativeEvent.isComposing) return
        if (event.key === 'Enter') ask(text)
        // Full: Esc empties the box. Empty: it is for the dialog around it
        if (event.key === 'Escape' && text && !disabled && !readOnly) {
          event.preventDefault()
          event.stopPropagation()
          clear()
        }
      }}
    />
  )
}
