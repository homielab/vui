'use client'

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type ClipboardEvent
} from 'react'

import { useVuiLocale } from '@/registry/vui/lib/locale'
import { tagsInputText } from '@/registry/vui/lib/messages'
import { mergeRefs, onFormReset } from '@/registry/vui/lib/vui'
import { XIcon } from '@/registry/vui/ui/icons'
import { InputGroup, type InputGroupProps } from '@/registry/vui/ui/input-group'

export interface TagsInputProps extends Omit<
  InputGroupProps,
  | 'type'
  | 'prefix'
  | 'suffix'
  | 'children'
  | 'value'
  | 'defaultValue'
  | 'maxLength'
  | 'pattern'
> {
  value?: string[]
  defaultValue?: string[]
  onValueChange?: (tags: string[]) => void
  /** How many tags fit; past it, new ones are refused with a note. */
  max?: number
  /** Why a tag cannot be added, or nothing if it can: (tag) => (tag.length > 20 ? 'Nhãn dài quá 20 ký tự.' : undefined). */
  validate?: (tag: string) => string | undefined
  /** Words read out or shown. */
  labels?: {
    remove?: (tag: string) => string
    added?: (tag: string) => string
    removed?: (tag: string) => string
    full?: (max: number) => string
  }
}

const same = (a: string, b: string) =>
  a.localeCompare(b, 'vi', { sensitivity: 'accent' }) === 0

/**
 * Words of your own as tags: Enter or a comma adds one, a pasted list adds them all, Backspace in the empty
 * field takes the last one back. To choose from a known list, use Combobox with `multiple`.
 * With `name`, a form sends one value per tag.
 */
export function TagsInput({
  value,
  defaultValue = [],
  onValueChange,
  max,
  validate,
  labels = {},
  name,
  form,
  required,
  disabled,
  readOnly,
  error,
  placeholder,
  onKeyDown,
  onBlur,
  onChange,
  onPaste,
  ref,
  ...props
}: TagsInputProps) {
  const words = { ...tagsInputText[useVuiLocale() ?? 'vi'], ...labels }
  const [own, setOwn] = useState(defaultValue)
  const tags = value ?? own
  const [text, setText] = useState('')
  const [problem, setProblem] = useState<string>()
  const [said, setSaid] = useState('')
  const input = useRef<HTMLInputElement>(null)
  const refs = useMemo(() => mergeRefs(input, ref), [ref])
  const first = useRef(defaultValue)
  useEffect(
    () =>
      onFormReset(input.current, () => {
        setOwn(first.current)
        setText('')
        setProblem(undefined)
      }),
    []
  )

  function change(next: string[]) {
    setOwn(next)
    onValueChange?.(next)
  }

  /** Adds what can be added and leaves the rest in the field, with the reason. */
  function add(words_: string[]) {
    const next = [...tags]
    const left: string[] = []
    let why: string | undefined
    for (const word of words_) {
      const tag = word.trim().replace(/\s+/g, ' ')
      // Already there: nothing to do
      if (!tag || next.some((one) => same(one, tag))) continue
      const reason =
        max !== undefined && next.length >= max
          ? words.full(max)
          : validate?.(tag)
      if (reason) {
        why ??= reason
        left.push(tag)
      } else next.push(tag)
    }
    setText(left.join(', '))
    setProblem(why)
    if (next.length === tags.length) return
    setSaid(next.slice(tags.length).map(words.added).join(', '))
    change(next)
  }

  function remove(tag: string) {
    setProblem(undefined)
    setSaid(words.removed(tag))
    change(tags.filter((one) => one !== tag))
    input.current?.focus()
  }

  function handlePaste(event: ClipboardEvent<HTMLInputElement>) {
    onPaste?.(event)
    const list = event.clipboardData.getData('text').split(/[,;\n\t]/)
    if (event.defaultPrevented || list.length < 2) return
    event.preventDefault()
    add([...(text ? [text] : []), ...list])
  }

  const off = disabled || readOnly
  return (
    <>
      <InputGroup
        ref={refs}
        autoComplete='off'
        enterKeyHint='enter'
        {...props}
        form={form}
        disabled={disabled}
        readOnly={readOnly}
        // Needed only while there is no tag; the text still being typed does not count
        required={required && !tags.length}
        placeholder={tags.length ? undefined : placeholder}
        error={error ?? problem}
        value={text}
        onChange={(event) => {
          setProblem(undefined)
          const next = event.currentTarget.value
          // A comma while an input method is composing belongs to it
          if (
            /[,;]/.test(next) &&
            !(event.nativeEvent as InputEvent).isComposing
          )
            add(next.split(/[,;]/))
          else setText(next)
          onChange?.(event)
        }}
        onPaste={handlePaste}
        onKeyDown={(event) => {
          onKeyDown?.(event)
          if (event.defaultPrevented || event.nativeEvent.isComposing || off)
            return
          if (event.key === 'Enter' && text.trim()) {
            event.preventDefault()
            add([text])
          } else if (event.key === 'Backspace' && !text && tags.length)
            remove(tags[tags.length - 1])
        }}
        onBlur={(event) => {
          if (text.trim()) add([text])
          onBlur?.(event)
        }}
        prefix={
          tags.length ? (
            <ul className='vui-tags-input-list'>
              {tags.map((tag) => (
                <li
                  key={tag}
                  className='vui-tag vui-tags-input-tag'
                  data-tone='primary'>
                  {tag}
                  {!off && (
                    <button
                      type='button'
                      className='vui-tags-input-remove'
                      aria-label={words.remove(tag)}
                      onClick={() => remove(tag)}>
                      <XIcon />
                    </button>
                  )}
                </li>
              ))}
            </ul>
          ) : undefined
        }
      />
      {name &&
        !disabled &&
        tags.map((tag) => (
          <input key={tag} type='hidden' name={name} form={form} value={tag} />
        ))}
      <span className='vui-sr-only' role='status'>
        {said}
      </span>
    </>
  )
}
