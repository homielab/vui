'use client'

import { useEffect, useId, useRef, useState, type ReactNode } from 'react'

import { useVuiLocale } from '@/registry/vui/lib/locale'
import { transferListText } from '@/registry/vui/lib/messages'
import { timKhongDau } from '@/registry/vui/lib/vi'
import { cx, onFormReset } from '@/registry/vui/lib/vui'
import { Button } from '@/registry/vui/ui/button'
import { Checkbox } from '@/registry/vui/ui/checkbox'
import { SearchInput } from '@/registry/vui/ui/search-input'

export interface TransferItem {
  value: string
  label: string
  disabled?: boolean
}

export interface TransferListProps {
  /** What the choice is about; names the whole group. */
  label: ReactNode
  items: TransferItem[]
  /** Values on the chosen side, in the order they were added. */
  value?: string[]
  defaultValue?: string[]
  onValueChange?: (values: string[]) => void
  /** Titles of the two sides. Default 'Chưa chọn' and 'Đã chọn'. */
  titles?: [from: string, to: string]
  /** A search box on each side; it ignores Vietnamese marks. */
  searchable?: boolean
  /** A form sends one value per chosen item under this name. */
  name?: string
  disabled?: boolean
  /** Words shown or read out. */
  labels?: {
    add?: string
    remove?: string
    search?: (title: string) => string
    empty?: string
    moved?: (count: number, title: string) => string
  }
  className?: string
}

/** Moves things between two lists: who may see a file, which columns to print. For a few choices, checkboxes are plainer. */
export function TransferList({
  label,
  items,
  value,
  defaultValue = [],
  onValueChange,
  titles,
  searchable = false,
  name,
  disabled,
  labels,
  className
}: TransferListProps) {
  const words = { ...transferListText[useVuiLocale() ?? 'vi'], ...labels }
  const [left, right] = titles ?? [words.from, words.to]
  const id = useId()
  const [own, setOwn] = useState(defaultValue)
  const chosen = value ?? own
  const [ticked, setTicked] = useState<string[]>([])
  const [queries, setQueries] = useState(['', ''])
  const [said, setSaid] = useState('')
  const root = useRef<HTMLDivElement>(null)
  const first = useRef(defaultValue)
  useEffect(
    () =>
      onFormReset(root.current, () => {
        setOwn(first.current)
        setTicked([])
      }),
    []
  )

  const sides = [
    items.filter((item) => !chosen.includes(item.value)),
    chosen.flatMap((one) => items.find((item) => item.value === one) ?? [])
  ]
  const tickedOn = (side: 0 | 1) =>
    sides[side]
      .filter((item) => ticked.includes(item.value))
      .map((item) => item.value)

  function move(side: 0 | 1) {
    const moving = tickedOn(side)
    const next =
      side === 0
        ? [...chosen, ...moving]
        : chosen.filter((one) => !moving.includes(one))
    setOwn(next)
    onValueChange?.(next)
    setTicked(ticked.filter((one) => !moving.includes(one)))
    setSaid(words.moved(moving.length, side === 0 ? right : left))
  }

  const pane = (side: 0 | 1) => {
    const title = side === 0 ? left : right
    const shown = sides[side].filter((item) =>
      timKhongDau(item.label, queries[side])
    )
    return (
      <div
        className='vui-transfer-pane'
        role='group'
        aria-labelledby={`${id}-${side}`}>
        <div className='vui-transfer-title' id={`${id}-${side}`}>
          {title}{' '}
          <span className='vui-transfer-count'>({sides[side].length})</span>
        </div>
        {searchable && (
          <SearchInput
            label={words.search(title)}
            hideLabel
            placeholder={words.search(title)}
            disabled={disabled}
            value={queries[side]}
            onValueChange={(text) =>
              setQueries((old) =>
                side === 0 ? [text, old[1]] : [old[0], text]
              )
            }
          />
        )}
        {shown.length ? (
          <ul className='vui-transfer-items'>
            {shown.map((item) => (
              <li key={item.value}>
                <Checkbox
                  label={item.label}
                  disabled={disabled || item.disabled}
                  checked={ticked.includes(item.value)}
                  onChange={(event) =>
                    setTicked(
                      event.currentTarget.checked
                        ? [...ticked, item.value]
                        : ticked.filter((one) => one !== item.value)
                    )
                  }
                />
              </li>
            ))}
          </ul>
        ) : (
          <p className='vui-transfer-empty'>{words.empty}</p>
        )}
      </div>
    )
  }
  // aria-disabled, so the button pressed keeps focus once its side has nothing ticked
  const button = (side: 0 | 1, text: string) => (
    <Button
      variant='secondary'
      size='sm'
      aria-disabled={disabled || !tickedOn(side).length}
      onClick={() => move(side)}>
      {text}
    </Button>
  )

  return (
    <div
      ref={root}
      className={cx('vui-transfer', className)}
      role='group'
      aria-labelledby={`${id}-label`}>
      <div className='vui-label' id={`${id}-label`}>
        {label}
      </div>
      <div className='vui-transfer-panes'>
        {pane(0)}
        <div className='vui-transfer-moves'>
          {button(0, words.add)}
          {button(1, words.remove)}
        </div>
        {pane(1)}
      </div>
      {name &&
        !disabled &&
        chosen.map((one) => (
          <input key={one} type='hidden' name={name} value={one} />
        ))}
      <span className='vui-sr-only' role='status'>
        {said}
      </span>
    </div>
  )
}
