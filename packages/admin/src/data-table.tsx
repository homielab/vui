'use client'

import type { ReactNode } from 'react'

import { Button } from '@homielab/vui-react/button'
import { EmptyState } from '@homielab/vui-react/empty-state'
import { ChevronLeftIcon, ChevronRightIcon, CircleQuestionMarkIcon, TriangleAlertIcon } from '@homielab/vui-react/icons'
import { Input } from '@homielab/vui-react/input'
import { Popover, PopoverContent, PopoverTrigger } from '@homielab/vui-react/popover'
import { Select } from '@homielab/vui-react/select'
import { Table, TableEmpty, TableLoadingRows, TableRow, TableSelectAll, TableSelectCell, TableSortHeader } from '@homielab/vui-react/table'

import { useFormat } from './format.js'
import { useWords } from './messages.js'
import { messageOf, RequestId } from './pages.js'
import type { DataColumn, DataTableModel } from './use-data-table.js'

const muted = { margin: 0, color: 'var(--vui-color-text-muted)' }
const row = { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 'var(--vui-space-3)' } as const

export interface PagerProps {
  /** From useDataTable(). */
  table: Pick<DataTableModel<unknown>, 'rows' | 'from' | 'page' | 'pages' | 'total' | 'size' | 'sizes' | 'setSize' | 'hasPrevious' | 'hasNext' | 'previous' | 'next' | 'loading'>
  /** The name of what it turns the pages of. */
  label: string
}

/**
 * Previous, next, where you are and the rows per page, the same for every paging adapter. Nothing
 * shows when all rows fit on the smallest page.
 */
export function Pager({ table, label }: PagerProps) {
  const words = useWords()
  const format = useFormat()
  const { rows, from, page, pages, total, size, sizes, setSize, hasPrevious, hasNext, previous, next, loading } = table
  const onePage = !hasPrevious && !hasNext
  if (rows.length === 0 && !hasPrevious) return null
  if (onePage && rows.length <= Math.min(size, ...sizes)) return null
  const place = [
    rows.length > 0 && words.range(format.number(from), format.number(from + rows.length - 1), total === undefined ? undefined : format.number(total)),
    words.page(format.number(page), pages === undefined ? undefined : format.number(pages))
  ]
  // aria-disabled, not disabled: the button just pressed keeps the focus
  return (
    <nav aria-label={words.pagerOf(label)} style={{ ...row, justifyContent: 'end' }}>
      {sizes.length > 0 && (
        <label style={{ ...row, gap: 'var(--vui-space-2)', marginInlineEnd: 'auto' }}>
          <span style={muted}>{words.perPage}</span>
          <span className='vui-select-wrap'>
            <select className='vui-select' data-size='sm' value={size} onChange={(event) => setSize(Number(event.target.value))}>
              {[...new Set([...sizes, size])].sort((a, b) => a - b).map((one) => (
                <option key={one} value={one}>
                  {format.number(one)}
                </option>
              ))}
            </select>
          </span>
        </label>
      )}
      <Button variant='secondary' size='sm' icon={<ChevronLeftIcon size={16} />} aria-disabled={!hasPrevious || loading || undefined} onClick={previous}>
        {words.previous}
      </Button>
      <span role='status'>{place.filter(Boolean).join(' · ')}</span>
      <Button variant='secondary' size='sm' aria-disabled={!hasNext || loading || undefined} onClick={next}>
        {words.next}
        <ChevronRightIcon size={16} />
      </Button>
    </nav>
  )
}

const plain = (value: string | number | boolean | Date | null | undefined) => (value == null ? '–' : value instanceof Date ? value.toLocaleDateString() : String(value))

export interface DataTableProps<T> {
  /** From useDataTable(). */
  table: DataTableModel<T>
  /** Names the table for screen readers. */
  label: string
  /** What the search looks in, shown over its box: "Name or phone". false: no search. */
  search?: string | false
  /** Makes the first cell of a row a button, e.g. to open a RecordSheet. */
  onOpen?: (row: T) => void
  /** Shown while rows are chosen; giving it adds the checkboxes. */
  bulkActions?: (ids: string[]) => ReactNode
  /** Which rows can be chosen, with bulkActions. Default: all of them. */
  selectable?: (row: T) => boolean
  /** A third press on a header takes the order off, back to that of the server. */
  clearableSort?: boolean
  /** What to say when there are no rows at all. */
  empty?: { title?: ReactNode; description?: ReactNode; actions?: ReactNode; /** In place of the lotus; null for none. */ art?: ReactNode }
  /** false: no "42 results" over the table. */
  count?: boolean
  density?: 'normal' | 'compact'
}

/** A table with search, filters, sorting, pages, rows to choose, and words for loading, empty and failed. */
export function DataTable<T>({ table, label, search, onOpen, bulkActions, selectable, clearableSort, empty, count: counts = true, density }: DataTableProps<T>) {
  const words = useWords()
  const format = useFormat()
  const { columns, filterList, rows, rowId, loading, error, total, selected } = table
  const span = columns.length + (bulkActions ? 1 : 0)
  const narrowed = table.search.trim() !== '' || Object.keys(table.filters).length > 0

  const nameOf = (item: T) => {
    const name = columns[0]?.value?.(item)
    return name == null ? rowId(item) : plain(name)
  }
  const content = ({ cell, value }: DataColumn<T>, item: T) => (cell ? cell(item) : value ? plainCell(value(item)) : null)
  const plainCell = (value: Parameters<typeof plain>[0]) =>
    typeof value === 'number' ? format.number(value) : value instanceof Date ? format.date(value) : plain(value)
  const failed = error !== undefined && error !== null
  const count = failed || (loading && rows.length === 0) ? '' : total === undefined ? words.onPage(format.number(rows.length)) : words.results(format.number(total))

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 'var(--vui-space-4)' }}>
      {(search !== false || filterList.length > 0) && (
        <div role='search' aria-label={label} style={{ ...row, alignItems: 'end' }}>
          {search !== false && (
            <div style={{ flex: '1 1 16rem' }}>
              <Input label={search ?? words.search} type='search' value={table.search} onChange={(event) => table.setSearch(event.target.value)} />
            </div>
          )}
          {filterList.map(({ id, label: name, options }) => (
            <div key={id} style={{ flex: '0 1 12rem' }}>
              <Select label={name} value={table.filters[id] ?? ''} onChange={(event) => table.setFilter(id, event.target.value)}>
                <option value=''>{words.all}</option>
                {options.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </Select>
            </div>
          ))}
        </div>
      )}
      {(counts || bulkActions) && (
        <div style={{ ...row, minBlockSize: 32 }}>
          <p role='status' style={muted}>
            {selected.length > 0 ? words.selected(format.number(selected.length)) : counts && count}
          </p>
          {selected.length > 0 && bulkActions?.(selected)}
        </div>
      )}
      <Table
        label={label}
        density={density}
        loading={loading}
        sort={table.sort}
        onSortChange={table.setSort}
        selected={selected}
        onSelectedChange={table.setSelected}
        rowIds={(selectable ? rows.filter(selectable) : rows).map(rowId)}>
        <thead>
          <tr>
            {bulkActions && <TableSelectAll />}
            {columns.map(({ id, header, sortable, sortFirst, hint, align, hideBelow }, i) =>
              sortable ? (
                <TableSortHeader
                  key={id}
                  column={id}
                  first={sortFirst}
                  clearable={clearableSort}
                  abbr={hint ? header : undefined}
                  after={hint && <ColumnHint header={header}>{hint}</ColumnHint>}
                  data-align={align}
                  data-hide-below={i > 0 ? hideBelow : undefined}>
                  {header}
                </TableSortHeader>
              ) : (
                <th key={id} scope='col' abbr={hint ? header : undefined} data-align={align} data-hide-below={i > 0 ? hideBelow : undefined}>
                  {header}
                  {hint && <ColumnHint header={header}>{hint}</ColumnHint>}
                </th>
              )
            )}
          </tr>
        </thead>
        <tbody>
          {failed ? (
            <TableEmpty colSpan={span}>
              <EmptyState
                role='alert'
                headingLevel={2}
                art={<TriangleAlertIcon size={48} />}
                title={words.loadFailed}
                description={
                  <>
                    {messageOf(error)}
                    <span style={{ display: 'block' }}>
                      <RequestId error={error} />
                    </span>
                  </>
                }
                actions={
                  <Button variant='secondary' onClick={table.reload}>
                    {words.retry}
                  </Button>
                }
              />
            </TableEmpty>
          ) : rows.length > 0 ? (
            rows.map((item) => {
              const id = rowId(item)
              return (
                <TableRow key={id} rowId={id}>
                  {bulkActions && <TableSelectCell label={words.select(nameOf(item))} disabled={selectable && !selectable(item)} />}
                  {columns.map((column, i) => {
                    const Cell = i === 0 ? 'th' : 'td'
                    return (
                      <Cell key={column.id} scope={i === 0 ? 'row' : undefined} data-align={column.align} data-wrap={column.wrap ? '' : undefined} data-hide-below={i > 0 ? column.hideBelow : undefined}>
                        {i === 0 && onOpen ? (
                          <button type='button' className='vui-link' style={OPEN} onClick={() => onOpen(item)}>
                            {content(column, item)}
                          </button>
                        ) : (
                          content(column, item)
                        )}
                      </Cell>
                    )
                  })}
                </TableRow>
              )
            })
          ) : loading ? (
            <TableLoadingRows
              rows={5}
              columns={span}
              hideBelow={[...(bulkActions ? [undefined] : []), ...columns.map(({ hideBelow }, i) => (i > 0 ? hideBelow : undefined))]}
            />
          ) : (
            <TableEmpty colSpan={span}>
              {narrowed ? (
                <EmptyState
                  headingLevel={2}
                  title={words.noMatchTitle}
                  description={words.noMatchText}
                  actions={
                    <Button variant='secondary' onClick={table.clear}>
                      {words.clearFilters}
                    </Button>
                  }
                />
              ) : (
                <EmptyState headingLevel={2} title={empty?.title ?? words.emptyTitle} description={empty?.description} actions={empty?.actions} art={empty?.art} />
              )}
            </TableEmpty>
          )}
        </tbody>
      </Table>
      <Pager table={table} label={label} />
    </div>
  )
}

/** What a column means. A popover, not a tooltip: it opens by touch too. */
function ColumnHint({ header, children }: { header: string; children: ReactNode }) {
  const words = useWords()
  return (
    <Popover>
      <PopoverTrigger
        className='vui-btn'
        data-variant='quiet'
        data-size='sm'
        data-icon=''
        aria-label={words.about(header)}
        // 24px: the smallest target that is easy to hit, in a row of words
        style={{ inlineSize: 24, minBlockSize: 24, marginInlineStart: 'var(--vui-space-1)' }}>
        <CircleQuestionMarkIcon size={14} />
      </PopoverTrigger>
      <PopoverContent aria-label={header} style={{ maxInlineSize: '20rem', fontWeight: 'var(--vui-font-weight-regular)', textAlign: 'start', whiteSpace: 'normal' }}>
        {children}
      </PopoverContent>
    </Popover>
  )
}

/** A button that reads as a link in its row. */
const OPEN = { padding: 0, border: 0, background: 'none', font: 'inherit', textAlign: 'start', cursor: 'pointer' } as const
