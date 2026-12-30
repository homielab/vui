import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type Ref,
  type RefCallback
} from 'react'

import { useVuiLocale } from '@/registry/vui/lib/locale'
import { textareaText } from '@/registry/vui/lib/messages'
import { mergeRefs } from '@/registry/vui/lib/vui'

type Field = HTMLInputElement | HTMLTextAreaElement

interface CountOptions<T extends Field> {
  /** Characters to count to; undefined for no count. */
  limit: number | undefined
  /** The length of a text; characters by default. */
  countBy?: (text: string) => number
  value: unknown
  defaultValue: unknown
  remainingLabel?: (remaining: number) => string
  ref: Ref<T> | undefined
}

export interface FieldCount<T extends Field> {
  ref: RefCallback<T>
  onChange: (event: ChangeEvent<T>) => void
  /** Null for a field without a count. `status` is for a hidden live region: it speaks up only near the limit. */
  shown: { text: string; over: boolean; status: string } | null
}

/** The "12 / 500" of a field: follows a controlled value, or what is typed when uncontrolled. */
export function useCount<T extends Field>({
  limit,
  countBy = (text) => text.length,
  value,
  defaultValue,
  remainingLabel,
  ref
}: CountOptions<T>): FieldCount<T> {
  const words = textareaText[useVuiLocale() ?? 'vi']
  const [typed, setTyped] = useState<string | null>(null)
  const field = useRef<T>(null)
  const refs = useCallback((el: T | null) => mergeRefs(field, ref)(el), [ref])
  // A form reset puts the default text back without a change event
  useEffect(() => {
    const form = field.current?.form
    if (!form) return
    const reset = () => setTyped(null)
    form.addEventListener('reset', reset)
    return () => form.removeEventListener('reset', reset)
  }, [])
  const onChange = (event: ChangeEvent<T>) => {
    if (limit) setTyped(event.currentTarget.value)
  }
  if (!limit) return { ref: refs, onChange, shown: null }
  const length = countBy(
    String((value !== undefined ? value : (typed ?? defaultValue)) ?? '')
  )
  const remaining = limit - length
  const near = remaining <= Math.min(20, Math.ceil(limit / 10))
  return {
    ref: refs,
    onChange,
    shown: {
      text: `${length} / ${limit}`,
      over: remaining < 0,
      status: near ? (remainingLabel ?? words.remaining)(remaining) : ''
    }
  }
}
