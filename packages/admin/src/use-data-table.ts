'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'

import type { TableSort } from '@homielab/vui-react/table'

import type { PageQuery, PageRequest, PageResult, PagesAdapter } from './paging.js'

export interface DataColumn<T> {
  id: string
  header: string
  /** What the column holds: shown as it is without `cell`, and used by clientPages() to search and sort. */
  value?: (row: T) => string | number | boolean | Date | null | undefined
  /** What the cell shows. */
  cell?: (row: T) => ReactNode
  sortable?: boolean
  /**
   * How clientPages() sorts it. Default: words in the Vietnamese alphabet, numbers and dates by
   * size. 'name': people's names by the given name, the last word.
   */
  compare?: 'name' | ((a: T, b: T) => number)
  /** false: clientPages() does not search it. Only words are searched. */
  searchable?: boolean
  /** end: for numbers, so their digits line up. */
  align?: 'end'
  /** Long text may run over several lines. */
  wrap?: boolean
}

export interface DataFilter<T> {
  id: string
  label: string
  options: readonly { value: string; label: string }[]
  /** For clientPages(): whether a row belongs to the chosen option. A server filters by itself. */
  match?: (row: T, value: string) => boolean
}

export interface DataTableOptions<T> {
  /** clientPages(), offsetPages(), cursorPages() or your own adapter. */
  pages: PagesAdapter<T>
  /** The first one names the row. */
  columns: readonly DataColumn<T>[]
  filters?: readonly DataFilter<T>[]
  /** What tells rows apart. */
  rowId: (row: T) => string
  /** Rows per page. Default 20. Another number starts again from the first page. */
  size?: number
  /** The order at first. */
  sort?: TableSort
  /** Starts again from the first page when it changes, e.g. the shop whose orders these are. */
  resetKey?: string | number
}

/** All that DataTable and Pager show, and what they can do. */
export interface DataTableModel<T> extends PageQuery {
  columns: readonly DataColumn<T>[]
  filterList: readonly DataFilter<T>[]
  rowId: (row: T) => string
  rows: readonly T[]
  /** True also while another page loads; the rows on screen stay until it is there. */
  loading: boolean
  error: unknown
  /** The page on screen, from 1. */
  page: number
  /** How many pages and rows there are, when the adapter knows. */
  pages: number | undefined
  total: number | undefined
  hasPrevious: boolean
  hasNext: boolean
  previous: () => void
  next: () => void
  setSearch: (search: string) => void
  setFilter: (id: string, value: string) => void
  setSort: (sort: TableSort) => void
  /** No search, no filter. */
  clear: () => void
  /** Loads the same page again, e.g. after a change. */
  reload: () => void
  /** Ids of the chosen rows. They stay chosen from page to page, not when the search or a filter changes. */
  selected: string[]
  setSelected: (ids: string[]) => void
}

interface View extends PageQuery {
  index: number
  /** The cursor of each page up to this one. */
  cursors: unknown[]
  /** Milliseconds to wait before loading, while someone is typing. */
  delay: number
}

/** The answer to one view: another view on screen means that its answer is still to come. */
interface Settled<T> {
  view: View
  result?: PageResult<T>
  error?: unknown
}

const FIRST = { index: 0, cursors: [undefined], delay: 0 }
const TYPING = 250

/** The state of a DataTable: search, filters, order, page, chosen rows, and the rows themselves. */
export function useDataTable<T>(options: DataTableOptions<T>): DataTableModel<T> {
  const { pages, columns, rowId, filters: filterList = [], size = 20, sort = null, resetKey } = options
  const [view, setView] = useState<View>({ ...FIRST, search: '', filters: {}, sort })
  const [settled, setSettled] = useState<Settled<T> | null>(null)
  const [selected, setSelected] = useState<string[]>([])
  const [shown, setShown] = useState({ resetKey, size })
  if (shown.resetKey !== resetKey || shown.size !== size) {
    setShown({ resetKey, size })
    setView({ ...view, ...FIRST })
    setSettled(null)
    setSelected([])
  }

  const request = ({ index, cursors, search, filters, sort: order }: View): PageRequest<T> => ({
    index, size, cursor: cursors[index], search: search.trim(), filters, sort: order, table: { columns, filters: filterList }
  })

  // The adapter may be written anew on every render: only a new view loads
  const latest = useRef({ pages, request })
  useEffect(() => {
    latest.current = { pages, request }
  })
  useEffect(() => {
    const { pages: source, request: ask } = latest.current
    if (!('load' in source)) return
    const stop = new AbortController()
    const timer = setTimeout(async () => {
      try {
        const result = await source.load(ask(view), stop.signal)
        if (stop.signal.aborted) return
        // The last rows of the last page are gone: show the page before
        if (result.rows.length === 0 && view.index > 0) setView({ ...view, index: view.index - 1, delay: 0 })
        else setSettled({ view, result })
      } catch (error) {
        if (!stop.signal.aborted) setSettled({ view, error })
      }
    }, view.delay)
    return () => {
      clearTimeout(timer)
      stop.abort()
    }
  }, [view])

  const held = 'now' in pages ? pages.now(request(view)) : null
  const result = held ?? settled?.result
  const loading = held ? (held.loading ?? false) : settled?.view !== view
  const error = held ? held.error : loading ? undefined : settled?.error
  // While the next page loads, the rows and their number stay those of the page before
  const index = held ? (held.index ?? view.index) : result ? settled!.view.index : view.index
  const total = result?.total
  const hasNext = total === undefined ? result?.next != null : (index + 1) * size < total

  const ask = (change: Partial<PageQuery>, delay = 0) => {
    setView({ ...view, ...FIRST, ...change, delay })
    if (!('sort' in change)) setSelected([])
  }
  return {
    search: view.search,
    filters: view.filters,
    sort: view.sort,
    columns,
    filterList,
    rowId,
    rows: result?.rows ?? [],
    loading,
    error,
    page: index + 1,
    pages: total === undefined ? undefined : Math.max(1, Math.ceil(total / size)),
    total,
    hasPrevious: index > 0,
    hasNext,
    previous: () => {
      if (!loading && index > 0) setView({ ...view, index: index - 1, delay: 0 })
    },
    next: () => {
      if (loading || !hasNext) return
      const cursors = view.cursors.slice(0, index + 1)
      cursors[index + 1] = result?.next
      setView({ ...view, index: index + 1, cursors, delay: 0 })
    },
    setSearch: (search) => ask({ search }, TYPING),
    setFilter: (id, value) => {
      const { [id]: _, ...others } = view.filters
      ask({ filters: value ? { ...others, [id]: value } : others })
    },
    setSort: (order) => ask({ sort: order }),
    clear: () => ask({ search: '', filters: {} }),
    reload: () => {
      if (held) held.retry?.()
      else setView({ ...view, delay: 0 })
    },
    selected,
    setSelected
  }
}
