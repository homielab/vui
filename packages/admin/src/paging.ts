// Where the rows of a table come from. Each adapter turns one kind of answer into a PageResult,
// so the table and its Pager work the same on all of them.
import { khongDau, soSanhTen } from '@homielab/vui/vi'
import type { TableSort } from '@homielab/vui-react/table'

import type { DataColumn, DataFilter } from './use-data-table.js'

/** What the user asked of the table. */
export interface PageQuery {
  /** '' when they search for nothing. */
  search: string
  /** The chosen option of each filter, by its id; a filter set to "All" is not there. */
  filters: Record<string, string>
  sort: TableSort
}

export interface PageRequest<T> extends PageQuery {
  /** The page, from 0. */
  index: number
  /** Rows per page. */
  size: number
  /** What the page before gave as `next`; undefined on the first. */
  cursor: unknown
  table: { columns: readonly DataColumn<T>[]; filters: readonly DataFilter<T>[] }
}

export interface PageResult<T> {
  rows: readonly T[]
  /** How many rows there are on all pages, when that is known. */
  total?: number
  /** Leads to the next page. Null on the last one; left out, the total says whether there is one. */
  next?: unknown
}

/** Rows that come from a server, one page at a time. */
export interface LoadedPages<T> {
  load: (request: PageRequest<T>, signal: AbortSignal) => Promise<PageResult<T>>
  /** Each page needs the `next` of the one before, so a page number from outside starts at the first. */
  sequential?: boolean
}

/** Rows the app already holds. */
export interface HeldPages<T> {
  now: (request: PageRequest<T>) => PageResult<T> & {
    /** The page given, when the one asked for is past the end. */
    index?: number
    loading?: boolean
    error?: unknown
    retry?: () => void
  }
}

export type PagesAdapter<T> = LoadedPages<T> | HeldPages<T>

const collator = new Intl.Collator('vi', { numeric: true })

function compare(a: unknown, b: unknown) {
  if (typeof a === 'string' && typeof b === 'string') return collator.compare(a, b)
  return Number(a) - Number(b)
}

function sorted<T>(rows: readonly T[], sort: TableSort, columns: readonly DataColumn<T>[]) {
  const column = sort && columns.find(({ id }) => id === sort.column)
  if (!sort || !column) return rows
  const { value, compare: own } = column
  const turn = sort.direction === 'ascending' ? 1 : -1
  if (typeof own === 'function') return [...rows].sort((a, b) => turn * own(a, b))
  return [...rows].sort((a, b) => {
    const [one, other] = [value?.(a) ?? '', value?.(b) ?? '']
    // Rows without a value stay at the end, whichever way the column is sorted
    if (one === '' || other === '') return Number(one === '') - Number(other === '')
    return turn * (own === 'name' ? soSanhTen(String(one), String(other)) : compare(one, other))
  })
}

export interface ClientPagesState {
  /** Why the rows could not load. */
  error?: unknown
  /** What "Try again" does. */
  retry?: () => void
}

/**
 * Rows the app holds, all of them: the table searches, filters and sorts them itself.
 * undefined while they are on their way: clientPages(query.data, { error: query.error, retry: query.refetch }).
 */
export function clientPages<T>(rows: readonly T[] | undefined, { error, retry }: ClientPagesState = {}): HeldPages<T> {
  return {
    now: ({ index, size, search, filters, sort, table }) => {
      if (!rows) return { rows: [], loading: !error, error, retry }
      const wanted = khongDau(search.trim())
      const searched = table.columns.filter(({ searchable, value }) => value && searchable !== false)
      const found = rows.filter(
        (row) =>
          table.filters.every(({ id, match }) => !filters[id] || !match || match(row, filters[id])) &&
          (!wanted ||
            searched.some(({ value }) => {
              const text = value!(row)
              return typeof text === 'string' && khongDau(text).includes(wanted)
            }))
      )
      const page = Math.min(index, Math.max(0, Math.ceil(found.length / size) - 1))
      return { rows: sorted(found, sort, table.columns).slice(page * size, (page + 1) * size), total: found.length, index: page, retry }
    }
  }
}

/** A server that counts: it gets { offset, limit } and answers { items, total }. */
export function offsetPages<T>(
  load: (request: PageQuery & { offset: number; limit: number; signal: AbortSignal }) => Promise<{ items: readonly T[]; total: number }>
): LoadedPages<T> {
  return {
    load: async ({ index, size, search, filters, sort }, signal) => {
      const { items, total } = await load({ offset: index * size, limit: size, search, filters, sort, signal })
      return { rows: items, total }
    }
  }
}

/** A server that hands out a cursor: it gets { cursor, limit } and answers { items, next_cursor }, with the total when it knows it. */
export function cursorPages<T>(
  load: (request: PageQuery & { cursor: string | undefined; limit: number; signal: AbortSignal }) => Promise<{ items: readonly T[]; next_cursor?: string | null; total?: number }>
): LoadedPages<T> {
  return {
    sequential: true,
    load: async ({ cursor, size, search, filters, sort }, signal) => {
      const { items, next_cursor, total } = await load({ cursor: cursor as string | undefined, limit: size, search, filters, sort, signal })
      return { rows: items, total, next: next_cursor || null }
    }
  }
}
