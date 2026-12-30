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
  /** The order of the first press on its header. 'descending' for figures, where the largest matter. Default 'ascending'. */
  sortFirst?: 'ascending' | 'descending'
  /** What the column means, behind a small button in its header. */
  hint?: ReactNode
  /** Leaves the column out while the table is narrower than 32rem (sm), 44rem (md), 60rem (lg) or 76rem (xl). Not for the first column. */
  hideBelow?: 'sm' | 'md' | 'lg' | 'xl'
}

export interface DataFilter<T> {
  id: string
  label: string
  options: readonly { value: string; label: string }[]
  /** For clientPages(): whether a row belongs to the chosen option. A server filters by itself. */
  match?: (row: T, value: string) => boolean
}

/** Where someone is in a table: enough to write in the address and come back to. */
export interface TableView extends PageQuery {
  /** From 1. */
  page: number
  /** Rows per page. */
  size: number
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
  /** What Pager offers as rows per page, e.g. [10, 25, 50, 100]. Without it, there is no choice. */
  sizes?: readonly number[]
  /**
   * The parts of the view kept outside the table, usually in the address: the table starts there
   * and follows when they change, e.g. on Back. A part given as undefined is at its default; a part
   * left out stays with the table.
   */
  view?: Partial<TableView>
  /** Told of every change the user makes, to write it where `view` comes from. */
  onViewChange?: (view: TableView) => void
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
  /** The number of the first row on screen among all of them, from 1. */
  from: number
  /** How many pages and rows there are, when the adapter knows. */
  pages: number | undefined
  total: number | undefined
  /** Rows per page, and the sizes to choose from. */
  size: number
  sizes: readonly number[]
  /** Starts again from the first page. */
  setSize: (size: number) => void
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
  size: number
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
/** Milliseconds an address may take to follow the table. */
const ECHO = 1000

const NO_SIZES: readonly number[] = []

const publicView = ({ search, filters, sort, size, index }: View): TableView => ({ search, filters, sort, size, page: index + 1 })

/** One text for one state, whatever the order of the filters. */
const written = (value: unknown) =>
  JSON.stringify(value, (_, part: unknown) =>
    typeof part === 'object' && part !== null && !Array.isArray(part) ? Object.fromEntries(Object.entries(part).sort(([a], [b]) => (a < b ? -1 : 1))) : part
  )

/** The parts of the view that come from outside, with the default for each one that is undefined. */
function partsOf(view: Partial<TableView>, defaults: TableView): Partial<TableView> {
  const parts = Object.keys(defaults)
    .filter((name) => name in view)
    .map((name) => [name, view[name as keyof TableView] ?? defaults[name as keyof TableView]] as const)
  const known: Partial<TableView> = Object.fromEntries(parts)
  if (known.filters) known.filters = Object.fromEntries(Object.entries(known.filters).filter(([, value]) => value))
  return known
}

/** Whether a view has the given parts. */
const has = (view: TableView, parts: Partial<TableView>) => written({ ...view, ...parts }) === written(view)

/** The view as the given parts make it. The page stays only when it is one of them or nothing else changes. */
function moved(view: View, parts: Partial<TableView>, sequential: boolean): View {
  const { page, ...query } = parts
  const next = { ...view, ...query, delay: 0 }
  const same = written(publicView(next)) === written(publicView(view))
  const cursors = same ? view.cursors : FIRST.cursors
  const index = page === undefined ? (same ? view.index : 0) : Math.max(0, Math.trunc(page) - 1 || 0)
  return { ...next, cursors, index: sequential && index > 0 && cursors[index] === undefined ? 0 : index }
}

/** The state of a DataTable: search, filters, order, page, chosen rows, and the rows themselves. */
export function useDataTable<T>(options: DataTableOptions<T>): DataTableModel<T> {
  const { pages, columns, rowId, filters: filterList = [], size: ownSize = 20, sizes = NO_SIZES, sort = null, resetKey, onViewChange } = options
  const sequential = 'load' in pages && pages.sequential === true
  const parts = options.view && partsOf(options.view, { search: '', filters: {}, sort, page: 1, size: ownSize })
  const given = written(parts ?? null)
  const [view, setView] = useState<View>(() => moved({ ...FIRST, search: '', filters: {}, sort, size: ownSize }, parts ?? {}, sequential))
  const [settled, setSettled] = useState<Settled<T> | null>(null)
  const [selected, setSelected] = useState<string[]>([])
  const [shown, setShown] = useState({ resetKey, ownSize })
  const [seen, setSeen] = useState(given)
  // Views told to onViewChange, which come back as `view` a little later
  const [told, setTold] = useState<TableView[]>([])
  // Both may change in one render: the new address applies to the list as it starts again
  let base = view
  if (shown.resetKey !== resetKey || shown.ownSize !== ownSize) {
    setShown({ resetKey, ownSize })
    base = { ...view, ...FIRST, ...(shown.ownSize !== ownSize && { size: ownSize }) }
    setView(base)
    setSettled(null)
    setSelected([])
  }
  if (parts && seen !== given) {
    setSeen(given)
    const echo = told.findIndex((one) => has(one, parts))
    if (has(publicView(base), parts)) setTold([])
    // The answer to an earlier key press: the table is already further on
    else if (echo >= 0) setTold(told.slice(echo + 1))
    else {
      setTold([])
      setView(moved(base, parts, sequential))
      if ('search' in parts || 'filters' in parts) {
        if (!has(publicView(view), { search: parts.search ?? view.search, filters: parts.filters ?? view.filters })) setSelected([])
      }
    }
  }

  const request = ({ index, size, cursors, search, filters, sort: order }: View): PageRequest<T> => ({
    index, size, cursor: cursors[index], search: search.trim(), filters, sort: order, table: { columns, filters: filterList }
  })

  // Written by the handlers too, so two changes in one of them add up
  const current = useRef(view)
  const tell = (now: TableView) => {
    if (parts) setTold((all) => [...all, now].slice(-50))
    onViewChange?.(now)
  }
  const change = (next: View) => {
    const before = written(publicView(current.current))
    current.current = next
    setView(next)
    const now = publicView(next)
    if (written(now) !== before) tell(now)
  }
  // The list started again by itself: the address still has the page of the one before
  const restarted = () => {
    if (parts && !has(publicView(view), parts)) tell(publicView(view))
  }

  // The adapter may be written anew on every render: only a new view loads
  const latest = useRef({ pages, request, change, restarted })
  useEffect(() => {
    latest.current = { pages, request, change, restarted }
    current.current = view
  })
  const started = useRef(shown)
  useEffect(() => {
    if (started.current === shown) return
    started.current = shown
    latest.current.restarted()
  }, [shown])
  // Two changes that cancel out may never reach the address: what was told is then forgotten,
  // or a later visit to it would pass for its echo
  useEffect(() => {
    if (told.length === 0) return
    const timer = setTimeout(() => setTold([]), ECHO)
    return () => clearTimeout(timer)
  }, [told])
  useEffect(() => {
    const { pages: source, request: ask } = latest.current
    if (!('load' in source)) return
    const stop = new AbortController()
    const timer = setTimeout(async () => {
      try {
        const result = await source.load(ask(view), stop.signal)
        if (stop.signal.aborted) return
        if (result.rows.length === 0 && view.index > 0) {
          // The last rows of the last page are gone, or the address asks for a page past the end
          const last = result.total === undefined ? view.index - 1 : Math.min(view.index, Math.ceil(result.total / view.size)) - 1
          const index = source.sequential && view.cursors[last] === undefined ? 0 : Math.max(0, last)
          latest.current.change({ ...view, index, delay: 0 })
        } else setSettled({ view, result })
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
  const size = result && !held ? settled!.view.size : view.size
  const total = result?.total
  const hasNext = total === undefined || result?.next !== undefined ? result?.next != null : (index + 1) * size < total

  const ask = (query: Partial<PageQuery>, delay = 0) => {
    change({ ...current.current, ...FIRST, ...query, delay })
    if (!('sort' in query)) setSelected([])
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
    from: index * size + 1,
    pages: total === undefined ? undefined : Math.max(1, Math.ceil(total / size)),
    total,
    size: view.size,
    sizes,
    setSize: (rows) => change({ ...current.current, ...FIRST, size: rows }),
    hasPrevious: index > 0,
    hasNext,
    previous: () => {
      if (!loading && index > 0) change({ ...current.current, index: index - 1, delay: 0 })
    },
    next: () => {
      if (loading || !hasNext) return
      const cursors = view.cursors.slice(0, index + 1)
      cursors[index + 1] = result?.next
      change({ ...current.current, index: index + 1, cursors, delay: 0 })
    },
    setSearch: (search) => ask({ search }, TYPING),
    setFilter: (id, value) => {
      const { [id]: _, ...others } = current.current.filters
      ask({ filters: value ? { ...others, [id]: value } : others })
    },
    setSort: (order) => ask({ sort: order }),
    clear: () => ask({ search: '', filters: {} }),
    reload: () => {
      if (held) held.retry?.()
      else change({ ...current.current, delay: 0 })
    },
    selected,
    setSelected
  }
}
