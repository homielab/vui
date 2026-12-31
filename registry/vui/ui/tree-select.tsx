'use client'

import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ReactNode
} from 'react'

import { useVuiLocale } from '@/registry/vui/lib/locale'
import { treeSelectText } from '@/registry/vui/lib/messages'
import { timKhongDau } from '@/registry/vui/lib/vi'
import { cx, onFormReset } from '@/registry/vui/lib/vui'
import { ChevronDownIcon } from '@/registry/vui/ui/icons'
import {
  Popover,
  PopoverContent,
  PopoverTrigger
} from '@/registry/vui/ui/popover'
import { SearchInput } from '@/registry/vui/ui/search-input'
import { Tree, type TreeNode } from '@/registry/vui/ui/tree'

export interface TreeSelectProps {
  label: ReactNode
  hint?: ReactNode
  /** Replaces the hint, in danger colour with a warning mark, and is read out when it appears. */
  error?: ReactNode
  /** The tree, as for Tree. `textValue` is what searching and the closed field use when `label` is not plain text. */
  items: TreeNode[]
  /** Ids of the chosen items: always a list, of one at most without `multiple`. */
  value?: string[]
  defaultValue?: string[]
  onValueChange?: (ids: string[]) => void
  multiple?: boolean
  /** Items open at first. An item chosen from the start has its parents open anyway. */
  defaultExpanded?: string[]
  /** A search box above the tree; it ignores Vietnamese marks. */
  searchable?: boolean
  placeholder?: string
  /** A form sends one value per chosen item under this name. */
  name?: string
  required?: boolean
  disabled?: boolean
  size?: 'md' | 'lg'
  /** Words shown or read out. */
  labels?: {
    placeholder?: string
    search?: string
    empty?: string
    required?: string
  }
  id?: string
  className?: string
  fieldClassName?: string
}

const textOf = (node: TreeNode) =>
  node.textValue ?? (typeof node.label === 'string' ? node.label : node.id)

/** Every item with the ids above it. */
function flatten(
  items: TreeNode[],
  above: string[] = []
): { node: TreeNode; above: string[] }[] {
  return items.flatMap((node) => [
    { node, above },
    ...flatten(node.children ?? [], [...above, node.id])
  ])
}

/** The items whose text matches, with the ones above them so they can be reached. */
function keep(items: TreeNode[], query: string): TreeNode[] {
  return items.flatMap((node) => {
    if (timKhongDau(textOf(node), query)) return [node]
    const children = keep(node.children ?? [], query)
    return children.length ? [{ ...node, children }] : []
  })
}

/** Chooses from things that sit inside other things: a department, a category, a branch of the family. */
export function TreeSelect({
  label,
  hint,
  error,
  items,
  value,
  defaultValue = [],
  onValueChange,
  multiple = false,
  defaultExpanded = [],
  searchable = false,
  placeholder,
  name,
  required,
  disabled,
  size,
  labels,
  id,
  className,
  fieldClassName
}: TreeSelectProps) {
  const words = { ...treeSelectText[useVuiLocale() ?? 'vi'], ...labels }
  const autoId = useId()
  const fieldId = id ?? autoId
  const [own, setOwn] = useState(defaultValue)
  const chosen = value ?? own
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [missing, setMissing] = useState(false)
  const all = useMemo(() => flatten(items), [items])
  const [expanded, setExpanded] = useState(() => [
    ...new Set([
      ...defaultExpanded,
      ...all
        .filter(({ node }) => chosen.includes(node.id))
        .flatMap(({ above }) => above)
    ])
  ])
  const field = useRef<HTMLDivElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const popup = useRef<HTMLDivElement>(null)
  const first = useRef(defaultValue)
  useEffect(
    () =>
      onFormReset(field.current, () => {
        setOwn(first.current)
        setMissing(false)
      }),
    []
  )

  const shown = query ? keep(items, query) : items
  const names = all
    .filter(({ node }) => chosen.includes(node.id))
    .map(({ node }) => textOf(node))
  const shownError =
    error ?? (missing && !chosen.length ? words.required : undefined)
  const noteId = shownError || hint ? `${fieldId}-note` : undefined

  function change(next: string[]) {
    setOwn(next)
    setMissing(false)
    onValueChange?.(next)
  }

  return (
    <div
      ref={field}
      className={cx('vui-field', fieldClassName)}
      data-invalid={shownError ? '' : undefined}>
      <span
        className='vui-label'
        id={`${fieldId}-label`}
        onClick={() => trigger.current?.focus()}>
        {label}
        {required && (
          <span className='vui-required' aria-hidden='true'>
            {' '}
            *
          </span>
        )}
      </span>
      <Popover
        open={open}
        onOpenChange={(next) => {
          setOpen(next)
          if (!next) setQuery('')
        }}>
        <PopoverTrigger
          ref={trigger}
          id={fieldId}
          disabled={disabled}
          className={cx('vui-input-group vui-tree-select', className)}
          data-size={size === 'lg' ? 'lg' : undefined}
          data-disabled={disabled ? '' : undefined}
          aria-labelledby={`${fieldId}-label ${fieldId}-value`}
          aria-describedby={noteId}>
          <span
            id={`${fieldId}-value`}
            className='vui-tree-select-value'
            data-empty={names.length ? undefined : ''}>
            {names.join(', ') || (placeholder ?? words.placeholder)}
          </span>
          <ChevronDownIcon />
        </PopoverTrigger>
        <PopoverContent
          ref={popup}
          className='vui-tree-select-popup'
          align='start'
          sideOffset={6}
          aria-labelledby={`${fieldId}-label`}
          initialFocus={() =>
            popup.current?.querySelector<HTMLElement>(
              searchable ? 'input' : '[role=treeitem][tabindex="0"]'
            )
          }>
          {searchable && (
            <SearchInput
              label={words.search}
              hideLabel
              placeholder={words.search}
              value={query}
              onValueChange={setQuery}
            />
          )}
          {shown.length ? (
            <Tree
              aria-labelledby={`${fieldId}-label`}
              items={shown}
              selectionMode={multiple ? 'multiple' : 'single'}
              selected={chosen}
              onSelectedChange={change}
              // While searching every match is in sight; what was open comes back after
              expanded={
                query ? flatten(shown).map(({ node }) => node.id) : expanded
              }
              onExpandedChange={query ? undefined : setExpanded}
              onAction={(node) => {
                if (!multiple && !node.children?.length) setOpen(false)
              }}
            />
          ) : (
            <p className='vui-tree-select-empty' role='status'>
              {words.empty}
            </p>
          )}
        </PopoverContent>
      </Popover>
      {name &&
        !disabled &&
        chosen.map((one) => (
          <input key={one} type='hidden' name={name} value={one} />
        ))}
      {required && !disabled && (
        // Lets the form's own validation stop on this field and send focus to the button
        <input
          className='vui-sr-only'
          tabIndex={-1}
          aria-hidden='true'
          required
          value={chosen.join()}
          onChange={() => {}}
          onInvalid={(event) => {
            event.preventDefault()
            setMissing(true)
            const invalid = event.currentTarget.form?.querySelector(
              ':invalid:not(fieldset)'
            )
            if (!invalid || invalid === event.currentTarget)
              trigger.current?.focus()
          }}
        />
      )}
      {shownError ? (
        <div key='error' id={noteId} className='vui-hint' role='alert'>
          {shownError}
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
