'use client'

import { useEffect, useId, useMemo, useRef, useState } from 'react'

import { useVuiLocale } from '@/registry/vui/lib/locale'
import { mentionInputText } from '@/registry/vui/lib/messages'
import { timKhongDau } from '@/registry/vui/lib/vi'
import { cx, mergeRefs, onFormReset } from '@/registry/vui/lib/vui'
import { Textarea, type TextareaProps } from '@/registry/vui/ui/textarea'

export interface MentionPerson {
  id: string
  /** The name as it is written after @. */
  name: string
  /** A second line: a role, an address. */
  detail?: string
}

export interface MentionInputProps extends Omit<
  TextareaProps,
  'value' | 'defaultValue'
> {
  people: MentionPerson[]
  value?: string
  defaultValue?: string
  onValueChange?: (text: string) => void
  /** Someone was picked from the list. The people in a finished text: `mentionsIn(text, people)`. */
  onMention?: (person: MentionPerson) => void
  /** Names the list of people. Default 'Người có thể nhắc'. */
  listLabel?: string
}

/** The people a text mentions, each once, in the order of the list. The longest name wins: '@Minh Anh' is not Minh. */
export function mentionsIn(text: string, people: readonly MentionPerson[]) {
  const found = new Set<string>()
  const byLength = [...people].sort((a, b) => b.name.length - a.name.length)
  const plain = text.normalize('NFC')
  for (let at = plain.indexOf('@'); at >= 0; at = plain.indexOf('@', at + 1)) {
    const person = byLength.find(({ name }) => {
      const wanted = name.normalize('NFC')
      return (
        plain.startsWith(wanted, at + 1) &&
        !/[\p{L}\p{N}]/u.test(plain[at + 1 + wanted.length] ?? '')
      )
    })
    if (person) found.add(person.id)
  }
  return people.filter(({ id }) => found.has(id))
}

/**
 * A text in which @ and a few letters offer people to mention; marks are optional ("@duc" finds Đức). ↑ ↓ choose,
 * Enter or Tab puts the name in, Esc closes the list.
 */
export function MentionInput({
  people,
  value,
  defaultValue = '',
  onValueChange,
  onMention,
  listLabel,
  onChange,
  onKeyDown,
  onBlur,
  onSelect,
  ref,
  className,
  ...props
}: MentionInputProps) {
  const words = mentionInputText[useVuiLocale() ?? 'vi']
  const listId = useId()
  const [own, setOwn] = useState(defaultValue)
  const text = value ?? own
  const [caret, setCaret] = useState(0)
  const [closedAt, setClosedAt] = useState<number | null>(null)
  const [focused, setFocused] = useState(false)
  const [active, setActive] = useState(0)
  const area = useRef<HTMLTextAreaElement>(null)
  const refs = useMemo(() => mergeRefs(area, ref), [ref])
  const first = useRef(defaultValue)
  useEffect(
    () =>
      onFormReset(area.current, () => {
        setOwn(first.current)
        setClosedAt(null)
      }),
    []
  )
  // Where the caret goes once a name is in
  const next = useRef<number | null>(null)
  useEffect(() => {
    if (next.current === null) return
    area.current?.setSelectionRange(next.current, next.current)
    next.current = null
  }, [text])

  // From the last @ to the caret, when that @ starts a word. A name has spaces, so the search does too
  const before = text.slice(0, caret)
  const from = before.lastIndexOf('@')
  const query =
    from >= 0 && !/[\p{L}\p{N}]/u.test(before[from - 1] ?? '')
      ? before.slice(from + 1)
      : null
  const found =
    query === null || query.length > 40 || /\n|^\s/.test(query)
      ? []
      : people.filter((person) => timKhongDau(person.name, query)).slice(0, 6)
  const open = focused && found.length > 0 && closedAt !== from
  const at = Math.min(active, found.length - 1)

  function change(nextText: string) {
    setOwn(nextText)
    onValueChange?.(nextText)
  }
  function pick(person: MentionPerson) {
    const after = text.slice(caret)
    const put = `@${person.name}${/^\s/.test(after) ? '' : ' '}`
    next.current = from + put.length + (/^\s/.test(after) ? 1 : 0)
    setCaret(next.current)
    setClosedAt(from)
    change(text.slice(0, from) + put + after)
    onMention?.(person)
  }

  return (
    <div className='vui-mention'>
      <Textarea
        ref={refs}
        className={className}
        {...props}
        value={text}
        aria-autocomplete='list'
        aria-controls={open ? listId : undefined}
        aria-activedescendant={open ? `${listId}-${found[at].id}` : undefined}
        onChange={(event) => {
          const nextCaret = event.currentTarget.selectionStart
          // A new @ after Esc opens the list again
          if (
            event.currentTarget.value.slice(0, nextCaret).lastIndexOf('@') !==
            closedAt
          )
            setClosedAt(null)
          setCaret(nextCaret)
          setActive(0)
          setFocused(true)
          change(event.currentTarget.value)
          onChange?.(event)
        }}
        onSelect={(event) => {
          setCaret(event.currentTarget.selectionStart)
          setFocused(true)
          onSelect?.(event)
        }}
        onBlur={(event) => {
          setFocused(false)
          onBlur?.(event)
        }}
        onKeyDown={(event) => {
          onKeyDown?.(event)
          if (event.defaultPrevented || !open || event.nativeEvent.isComposing)
            return
          if (event.key === 'ArrowDown') setActive((at + 1) % found.length)
          else if (event.key === 'ArrowUp')
            setActive((at - 1 + found.length) % found.length)
          else if (event.key === 'Enter' || event.key === 'Tab') pick(found[at])
          else if (event.key === 'Escape') setClosedAt(from)
          else return
          event.preventDefault()
          event.stopPropagation()
        }}
      />
      {open && (
        <ul
          id={listId}
          role='listbox'
          aria-label={listLabel ?? words.list}
          className='vui-menu vui-mention-list'>
          {found.map((person, index) => (
            <li
              key={person.id}
              id={`${listId}-${person.id}`}
              role='option'
              aria-selected={index === at}
              className={cx('vui-menu-item vui-mention-item')}
              data-highlighted={index === at ? '' : undefined}
              // Before the field loses focus
              onMouseDown={(event) => {
                event.preventDefault()
                pick(person)
              }}>
              <span>{person.name}</span>
              {person.detail && (
                <span className='vui-mention-detail'>{person.detail}</span>
              )}
            </li>
          ))}
        </ul>
      )}
      <span className='vui-sr-only' role='status'>
        {open ? words.found(found.length) : ''}
      </span>
    </div>
  )
}
