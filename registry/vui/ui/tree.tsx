'use client'

import { useId, useMemo, useRef, useState, type ComponentProps, type KeyboardEvent, type ReactNode } from 'react'

import { khongDau } from '@/registry/vui/lib/vi'
import { cx } from '@/registry/vui/lib/vui'

export interface TreeNode {
  /** Unique in the whole tree; the selected and expanded lists hold these. */
  id: string
  label: ReactNode
  /** The text typed to jump to the item, when label is not a plain string. */
  textValue?: string
  /** A small picture before the label (16px SVG); decorative. */
  icon?: ReactNode
  /** A number or short note after the label ("3 đời", "12"); read with the label. */
  count?: ReactNode
  /** Reached with the keyboard but not selected or acted on. */
  disabled?: boolean
  children?: TreeNode[]
}

export type TreeSelectionMode = 'none' | 'single' | 'multiple'

export interface TreeProps extends Omit<ComponentProps<'ul'>, 'children' | 'defaultValue' | 'onSelect'> {
  items: TreeNode[]
  /** list (default): indented rows; pha-do: a family-tree chart, the ancestor on top and each generation a row lower, joined by lines. Same keyboard and ARIA. */
  variant?: 'list' | 'pha-do'
  /** single (default): one item, as a file browser; multiple: checks, Space adds or removes; none: only opens and closes. */
  selectionMode?: TreeSelectionMode
  /** Controlled selection (with onSelectedChange); or defaultSelected and let the tree keep it. */
  selected?: string[]
  defaultSelected?: string[]
  onSelectedChange?: (ids: string[]) => void
  /** Controlled open items (with onExpandedChange); or defaultExpanded. */
  expanded?: string[]
  defaultExpanded?: string[]
  onExpandedChange?: (ids: string[]) => void
  /** Click or Enter on an enabled item: open the file, go to the person's page. */
  onAction?: (node: TreeNode) => void
}

interface Visible {
  node: TreeNode
  parentId?: string
}

const textOf = (node: TreeNode) => node.textValue ?? (typeof node.label === 'string' ? node.label : '')

function useControllable<T>(value: T | undefined, initial: T, onChange?: (next: T) => void) {
  const [inner, setInner] = useState(initial)
  const current = value ?? inner
  const set = (next: T) => {
    if (value === undefined) setInner(next)
    onChange?.(next)
  }
  return [current, set] as const
}

/**
 * Nested items that open and close (folders, a family tree), keyboard as the WAI-ARIA tree
 * pattern: ↓ ↑ move, → opens or goes to the first child, ← closes or goes to the parent,
 * Home / End, * opens the siblings, typing jumps to an item; Enter acts, Space selects.
 * Give it a name with aria-label or aria-labelledby.
 */
export function Tree({
  items,
  variant = 'list',
  selectionMode = 'single',
  selected: selectedProp,
  defaultSelected = [],
  onSelectedChange,
  expanded: expandedProp,
  defaultExpanded = [],
  onExpandedChange,
  onAction,
  className,
  onKeyDown,
  ...props
}: TreeProps) {
  const [selected, setSelected] = useControllable(selectedProp, defaultSelected, onSelectedChange)
  const [expanded, setExpanded] = useControllable(expandedProp, defaultExpanded, onExpandedChange)
  const [focusedId, setFocusedId] = useState<string>()
  const nodes = useRef(new Map<string, HTMLLIElement>())
  const typed = useRef({ text: '', at: 0 })
  const baseId = useId()

  const expandedSet = useMemo(() => new Set(expanded), [expanded])
  const selectedSet = useMemo(() => new Set(selected), [selected])

  // Every item, and the ones on screen in order (children of closed items are not)
  const { all, visible, order } = useMemo(() => {
    const all = new Map<string, Visible>()
    // DOM ids by position: item ids such as "Văn" and "Vân", or "a/b" and "a.b", stay apart
    const order = new Map<string, number>()
    const visible: Visible[] = []
    const walk = (list: TreeNode[], parentId: string | undefined, shown: boolean) => {
      for (const node of list) {
        all.set(node.id, { node, parentId })
        order.set(node.id, order.size)
        if (shown) visible.push({ node, parentId })
        if (node.children?.length) walk(node.children, node.id, shown && expandedSet.has(node.id))
      }
    }
    walk(items, undefined, true)
    return { all, visible, order }
  }, [items, expandedSet])
  const domId = (id: string) => `${baseId}-${order.get(id)}`

  const isParent = (node: TreeNode) => Boolean(node.children?.length)
  const enabled = (node: TreeNode) => !node.disabled
  const tabStop =
    visible.find((item) => item.node.id === focusedId)?.node.id ??
    visible.find((item) => selectedSet.has(item.node.id))?.node.id ??
    visible[0]?.node.id

  const moveTo = (id: string | undefined) => {
    if (id) nodes.current.get(id)?.focus()
  }

  const setOpen = (node: TreeNode, open: boolean) => {
    if (!isParent(node) || expandedSet.has(node.id) === open) return
    setExpanded(open ? [...expanded, node.id] : expanded.filter((id) => id !== node.id))
    // Closing an item that holds the focus would drop it on the page: keep it on the item
    if (!open && focusedId && focusedId !== node.id) {
      for (let up = all.get(focusedId)?.parentId; up; up = all.get(up)?.parentId) {
        if (up === node.id) return moveTo(node.id)
      }
    }
  }

  const select = (node: TreeNode, mode: 'toggle' | 'add' | 'only') => {
    if (selectionMode === 'none' || !enabled(node)) return
    if (selectionMode === 'single') {
      if (!(selected.length === 1 && selected[0] === node.id)) setSelected([node.id])
      return
    }
    const has = selectedSet.has(node.id)
    if (mode === 'add' && has) return
    setSelected(has && mode === 'toggle' ? selected.filter((id) => id !== node.id) : [...selected, node.id])
  }

  const act = (node: TreeNode) => {
    if (!enabled(node)) return
    if (selectionMode !== 'multiple') select(node, 'only')
    else select(node, 'toggle')
    if (isParent(node) && selectionMode !== 'multiple') setOpen(node, !expandedSet.has(node.id))
    onAction?.(node)
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLUListElement>) => {
    onKeyDown?.(event)
    // Keys typed in a control inside an item (an input, a button) are that control's
    if (event.defaultPrevented || !(event.target as Element).matches('[role="treeitem"]')) return
    // Alt, Cmd and Ctrl with an arrow, Home or End belong to the browser and the system
    if ((event.altKey || event.metaKey || event.ctrlKey) && event.key?.length > 1) return
    const at = visible.findIndex((item) => item.node.id === focusedId)
    const current = visible[at]
    if (!current) return
    const { node, parentId } = current
    const multiple = selectionMode === 'multiple'
    const go = (index: number) => {
      const next = visible[index]
      if (!next) return
      moveTo(next.node.id)
      if (multiple && event.shiftKey) select(next.node, 'add')
    }
    let handled = true
    switch (event.key) {
      case 'ArrowDown':
        go(at + 1)
        break
      case 'ArrowUp':
        go(at - 1)
        break
      case 'ArrowRight':
        if (isParent(node)) {
          if (!expandedSet.has(node.id)) setOpen(node, true)
          else moveTo(node.children![0].id)
        }
        break
      case 'ArrowLeft':
        if (isParent(node) && expandedSet.has(node.id)) setOpen(node, false)
        else moveTo(parentId)
        break
      case 'Home':
        go(0)
        break
      case 'End':
        go(visible.length - 1)
        break
      case 'Enter':
        act(node)
        break
      case ' ':
        if (selectionMode === 'none') setOpen(node, !expandedSet.has(node.id))
        else select(node, multiple ? 'toggle' : 'only')
        break
      case '*': {
        const siblings = parentId ? all.get(parentId)!.node.children! : items
        const closed = siblings.filter((sibling) => isParent(sibling) && !expandedSet.has(sibling.id))
        if (closed.length) setExpanded([...expanded, ...closed.map((sibling) => sibling.id)])
        break
      }
      default:
        if (multiple && (event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'a') {
          setSelected([...all.values()].filter((item) => enabled(item.node)).map((item) => item.node.id))
        } else if (event.key?.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
          // Type to jump: letters typed within half a second add up ("Va", "Van")
          const now = event.timeStamp
          typed.current = { text: (now - typed.current.at < 500 ? typed.current.text : '') + khongDau(event.key), at: now }
          const search = typed.current.text
          const repeat = search.length > 1 && [...search].every((letter) => letter === search[0])
          // A word being typed ("Va", "Van") may still match the item it is on; a first or repeated letter moves on
          const from = search.length > 1 && !repeat ? at : at + 1
          const ring = [...visible.slice(from), ...visible.slice(0, from)]
          const hit =
            ring.find((item) => khongDau(textOf(item.node)).startsWith(search)) ??
            (repeat ? ring.find((item) => khongDau(textOf(item.node)).startsWith(search[0])) : undefined)
          moveTo(hit?.node.id)
        } else handled = false
    }
    if (handled) event.preventDefault()
  }

  const render = (list: TreeNode[], level: number): ReactNode =>
    list.map((node, index) => {
      const parent = isParent(node)
      const open = parent && expandedSet.has(node.id)
      const isSelected = selectedSet.has(node.id)
      const id = domId(node.id)
      return (
        <li
          key={node.id}
          ref={(element) => {
            if (element) nodes.current.set(node.id, element)
            else nodes.current.delete(node.id)
          }}
          role='treeitem'
          className='vui-tree-item'
          aria-labelledby={node.count == null ? `${id}-label` : `${id}-label ${id}-count`}
          aria-level={level}
          aria-setsize={list.length}
          aria-posinset={index + 1}
          aria-expanded={parent ? open : undefined}
          aria-selected={selectionMode === 'multiple' ? isSelected : selectionMode === 'single' && isSelected ? true : undefined}
          aria-disabled={node.disabled || undefined}
          tabIndex={node.id === tabStop ? 0 : -1}
          onFocus={(event) => {
            if (event.target === event.currentTarget) setFocusedId(node.id)
          }}
        >
          <div
            className='vui-tree-row'
            onClick={() => {
              moveTo(node.id)
              act(node)
            }}
          >
            <span
              className='vui-tree-toggle'
              aria-hidden='true'
              onClick={
                parent
                  ? (event) => {
                      // The arrow only opens and closes, the rest of the row selects
                      event.stopPropagation()
                      moveTo(node.id)
                      setOpen(node, !open)
                    }
                  : undefined
              }
            />
            {selectionMode === 'multiple' && <span className='vui-tree-check' aria-hidden='true' />}
            {node.icon && (
              <span className='vui-tree-icon' aria-hidden='true'>
                {node.icon}
              </span>
            )}
            <span className='vui-tree-label' id={`${id}-label`}>
              {node.label}
            </span>
            {node.count != null && (
              <span className='vui-tree-count' id={`${id}-count`}>
                {node.count}
              </span>
            )}
          </div>
          {open && (
            <ul role='group' className='vui-tree-group'>
              {render(node.children!, level + 1)}
            </ul>
          )}
        </li>
      )
    })

  return (
    <ul
      role='tree'
      aria-multiselectable={selectionMode === 'multiple' || undefined}
      data-variant={variant === 'list' ? undefined : variant}
      className={cx('vui-tree', className)}
      onKeyDown={handleKeyDown}
      {...props}
    >
      {render(items, 1)}
    </ul>
  )
}
