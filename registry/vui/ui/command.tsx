'use client'

import { Autocomplete } from '@base-ui/react/autocomplete'
import { Dialog as BaseDialog } from '@base-ui/react/dialog'
import { useEffect, useMemo, useState, type ComponentProps, type ReactNode } from 'react'

import { useVuiLocale } from '@/registry/vui/lib/locale'
import { commandText } from '@/registry/vui/lib/messages'
import { timKhongDau } from '@/registry/vui/lib/vi'
import { cx, type WithClassName } from '@/registry/vui/lib/vui'

export interface CommandItem {
  /** Unique among the items. */
  value: string
  /** Shown in the list, and what typing is matched against. */
  label: string
  /** Heading of the group the item is listed under; items keep the order of their first group. */
  group?: string
  /** More words that find the item: ['giao diện', 'tối']. */
  keywords?: string[]
  /** Keys of its own shortcut, shown at the end: ['Ctrl', 'N']. Showing them does not bind them. */
  shortcut?: string[]
  /** An icon before the label (decorative). */
  icon?: ReactNode
  disabled?: boolean
  /** Runs when the item is chosen, by click or Enter; then the palette closes. */
  onSelect?: () => void
}

interface CommandGroup {
  value: string
  items: CommandItem[]
}

/** Matches the label and keywords, ignoring case and Vietnamese marks: 'ha noi' finds 'Hà Nội'. */
export function matchCommand(item: CommandItem, query: string) {
  return [item.label, ...(item.keywords ?? [])].some((text) => timKhongDau(text, query))
}

export interface CommandProps {
  items: CommandItem[]
  /** A CommandTrigger, or anything else that should sit inside the palette's root. */
  children?: ReactNode
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  /** Letter that opens and closes it with ⌘ (Mac) or Ctrl (others; on a Mac too, outside text fields). Default 'k'; null for none. */
  hotkey?: string | null
  /** Runs after the chosen item's own onSelect. */
  onSelect?: (item: CommandItem) => void
  /** The typed text, controlled: for loading results as people type. */
  query?: string
  onQueryChange?: (query: string) => void
  /** Results are being fetched: the list says so instead of "nothing found". */
  loading?: boolean
  /** Custom matching; the default ignores case and Vietnamese marks and reads keywords. */
  filter?: (item: CommandItem, query: string) => boolean
  /** Default 'Gõ lệnh hoặc tên cần tìm…' ('Type a command or a name…' in English). */
  placeholder?: string
  /** Words read out or shown; Vietnamese unless a VuiProvider says otherwise. */
  labels?: {
    /** Name of the dialog, for screen readers. */
    title?: string
    /** Name of the search field. */
    input?: string
    empty?: ReactNode
    loading?: ReactNode
    /** The key hints at the bottom; null to leave them out. */
    hints?: { move?: string; run?: string; close?: string } | null
  }
  /** Classes for the dialog box. */
  className?: string
}

const searchIcon = (
  <svg className='vui-command-icon' width='18' height='18' viewBox='0 0 18 18' fill='none' stroke='currentColor' strokeWidth='1.8' strokeLinecap='round' aria-hidden='true'>
    <circle cx='8' cy='8' r='5.5' />
    <path d='m12.2 12.2 3.8 3.8' />
  </svg>
)

const isMac = () => typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent)

/**
 * A command palette: a dialog with a search field over a grouped list of commands.
 * ⌘K / Ctrl+K opens it, typing narrows the list (marks optional), ↓ ↑ move, Enter runs,
 * Esc closes and focus goes back to where it was.
 */
export function Command({
  items,
  children,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  hotkey = 'k',
  onSelect,
  query: queryProp,
  onQueryChange,
  loading = false,
  filter = matchCommand,
  placeholder: ownPlaceholder,
  labels = {},
  className
}: CommandProps) {
  const words = commandText[useVuiLocale() ?? 'vi']
  const placeholder = ownPlaceholder ?? words.placeholder
  const {
    title = words.title,
    input = words.input,
    empty = words.empty,
    loading: loadingText = words.loading,
    hints = {}
  } = labels
  const [openState, setOpenState] = useState(defaultOpen)
  const open = openProp ?? openState
  const [queryState, setQueryState] = useState('')
  const query = queryProp ?? queryState
  // Closed by the parent through `open`: the next opening starts with an empty search too
  const [wasOpen, setWasOpen] = useState(open)
  if (wasOpen !== open) {
    setWasOpen(open)
    if (!open) setQueryState('')
  }

  const setOpen = (next: boolean) => {
    if (openProp === undefined) setOpenState(next)
    onOpenChange?.(next)
    if (!next) setQuery('')
  }
  const setQuery = (next: string) => {
    if (queryProp === undefined) setQueryState(next)
    onQueryChange?.(next)
  }

  useEffect(() => {
    if (!hotkey) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key?.toLowerCase() !== hotkey.toLowerCase() || event.altKey || event.shiftKey) return
      // Ctrl works on a Mac too, except where people type: there Ctrl+K deletes to the end of the line
      const typing = event.target instanceof HTMLElement && event.target.closest('input, textarea, [contenteditable]')
      if (!(isMac() ? event.metaKey || (event.ctrlKey && !typing) : event.ctrlKey)) return
      event.preventDefault()
      setOpen(!open)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  const groups = useMemo(() => {
    const byName = new Map<string, CommandGroup>()
    for (const item of items) {
      const name = item.group ?? ''
      if (!byName.has(name)) byName.set(name, { value: name, items: [] })
      byName.get(name)!.items.push(item)
    }
    return [...byName.values()]
  }, [items])

  const choose = (item: CommandItem) => {
    if (item.disabled) return
    item.onSelect?.()
    onSelect?.(item)
    setOpen(false)
  }

  const { move = words.move, run = words.run, close = words.close } = hints ?? {}

  return (
    <BaseDialog.Root open={open} onOpenChange={setOpen}>
      {children}
      <BaseDialog.Portal>
        <BaseDialog.Backdrop className='vui-overlay' />
        <BaseDialog.Popup className={cx('vui-dialog vui-command', className)}>
          <BaseDialog.Title className='vui-sr-only'>{title}</BaseDialog.Title>
          <Autocomplete.Root
            inline
            open
            items={groups}
            value={query}
            onValueChange={(next) => setQuery(next)}
            filter={(item: CommandItem, text: string) => filter(item, text)}
            itemToStringValue={(item: CommandItem) => item.label}
            autoHighlight='always'
            loopFocus={false}>
            <div className='vui-command-search'>
              {searchIcon}
              <Autocomplete.Input className='vui-command-input' aria-label={input} placeholder={placeholder} />
            </div>
            {/* Both stay mounted, so screen readers hear their words change */}
            <Autocomplete.Status className='vui-command-status'>
              {loading ? (
                <>
                  <span className='vui-spinner' data-size='sm' aria-hidden='true' />
                  {loadingText}
                </>
              ) : null}
            </Autocomplete.Status>
            <Autocomplete.Empty className='vui-command-empty'>{loading ? null : empty}</Autocomplete.Empty>
            <Autocomplete.List className='vui-command-list'>
              {(group: CommandGroup) => (
                <Autocomplete.Group key={group.value} items={group.items} className='vui-command-group'>
                  {group.value && <Autocomplete.GroupLabel className='vui-menu-label'>{group.value}</Autocomplete.GroupLabel>}
                  <Autocomplete.Collection>
                    {(item: CommandItem) => (
                      <Autocomplete.Item
                        key={item.value}
                        value={item}
                        disabled={item.disabled}
                        className='vui-menu-item vui-command-item'
                        onClick={() => choose(item)}>
                        {item.icon && (
                          <span className='vui-menu-icon' aria-hidden='true'>
                            {item.icon}
                          </span>
                        )}
                        <span className='vui-command-item-label'>{item.label}</span>
                        {item.shortcut && (
                          <span className='vui-menu-shortcut vui-command-shortcut'>
                            {item.shortcut.map((key) => (
                              <kbd key={key} className='vui-kbd'>
                                {key}
                              </kbd>
                            ))}
                          </span>
                        )}
                      </Autocomplete.Item>
                    )}
                  </Autocomplete.Collection>
                </Autocomplete.Group>
              )}
            </Autocomplete.List>
          </Autocomplete.Root>
          {hints !== null && (
            <div className='vui-command-hints' aria-hidden='true'>
              <span>
                <kbd className='vui-kbd'>↑</kbd>
                <kbd className='vui-kbd'>↓</kbd> {move}
              </span>
              <span>
                <kbd className='vui-kbd'>Enter</kbd> {run}
              </span>
              <span>
                <kbd className='vui-kbd'>Esc</kbd> {close}
              </span>
            </div>
          )}
        </BaseDialog.Popup>
      </BaseDialog.Portal>
    </BaseDialog.Root>
  )
}

/** Opens the palette; renders a <button>. Your own: <CommandTrigger render={<Button>Open</Button>} />. */
export const CommandTrigger = BaseDialog.Trigger
export type CommandTriggerProps = WithClassName<ComponentProps<typeof BaseDialog.Trigger>>
