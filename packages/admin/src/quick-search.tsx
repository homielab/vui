'use client'

import { useMemo, useState, type ReactNode } from 'react'

import { Button } from '@homielab/vui-react/button'
import { Command, type CommandItem } from '@homielab/vui-react/command'
import { SearchIcon } from '@homielab/vui-react/icons'

import { useWords } from './messages.js'
import { useAdmin } from './provider.js'
import { isExternal } from './router.js'

interface CommandBase {
  label: string
  /** The heading it is listed under. Default: "Commands". */
  group?: string
  /** More words that find it: ['dark', 'night']. */
  keywords?: string[]
  icon?: ReactNode
}

/** Something of your own in the quick search: a place to go, or a thing to do. */
export type AdminCommand = CommandBase &
  (
    | {
        /** A path of the app, or a full address elsewhere. */
        href: string
        onSelect?: never
      }
    | { onSelect: () => void; href?: never }
  )

/** The search button of the top bar, and the list that it, Ctrl+K and ⌘K open: the menu, then the commands of the config. */
export function QuickSearch() {
  const { menu, commands, router } = useAdmin().config
  const words = useWords()
  const navigate = router.useNavigate()
  const [open, setOpen] = useState(false)

  const items = useMemo(() => {
    const go = (href: string) => (isExternal(href) ? location.assign(href) : navigate(href))
    return [
      ...menu.flatMap((group, i) =>
        group.items.map(
          ({ href, label, icon }, j): CommandItem => ({
            value: `menu-${i}-${j}`,
            label,
            icon,
            group: group.label ?? words.pages,
            keywords: group.label ? [group.label] : [],
            onSelect: () => go(href)
          })
        )
      ),
      ...(commands ?? []).map(
        ({ label, icon, keywords, group = words.commands, href, onSelect }, i): CommandItem => ({
          value: `command-${i}`,
          label,
          icon,
          group,
          keywords,
          onSelect: href === undefined ? onSelect : () => go(href)
        })
      )
    ]
  }, [menu, commands, words, navigate])

  // A question on screen waits for its answer: leaving the page would keep it open over another one
  const change = (next: boolean) => setOpen(next && !document.querySelector('[role="alertdialog"]'))

  return (
    <Command items={items} open={open} onOpenChange={change}>
      <Button
        variant='quiet'
        size='sm'
        icon={<SearchIcon size={16} />}
        aria-label={words.quickSearch}
        aria-haspopup='dialog'
        aria-keyshortcuts='Control+K Meta+K'
        title={`${words.quickSearch} (Ctrl+K / ⌘K)`}
        onClick={() => change(true)}
      />
    </Command>
  )
}
