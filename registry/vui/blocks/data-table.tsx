'use client'

import { useId, useState, type ComponentProps } from 'react'

import { Button } from '@/registry/vui/ui/button'
import { EmptyState } from '@/registry/vui/ui/empty-state'
import { Input } from '@/registry/vui/ui/input'
import { Pagination } from '@/registry/vui/ui/pagination'
import {
  Table,
  TableEmpty,
  TableRow,
  TableSelectAll,
  TableSelectCell,
  TableSortHeader,
  type TableSort
} from '@/registry/vui/ui/table'
import { Tag } from '@/registry/vui/ui/tag'
import { Toggle, ToggleGroup } from '@/registry/vui/ui/toggle-group'

export interface RosterMember {
  id: string
  name: string
  /** Village or commune back home. */
  hometown: string
  /** The year they joined. */
  joined: number
  /** Whether this year's dues are paid. */
  paid: boolean
}

type Filter = 'all' | 'paid' | 'owing'

const SAMPLE: RosterMember[] = [
  { id: '1', name: 'Nguyễn Văn Bình', hometown: 'Thôn Đông, Phú Mỹ', joined: 2008, paid: true },
  { id: '2', name: 'Trần Thị Hoa', hometown: 'Thôn Đoài, Phú Mỹ', joined: 2011, paid: true },
  { id: '3', name: 'Lê Văn Tâm', hometown: 'Thôn Trung, Phú Mỹ', joined: 2019, paid: false },
  { id: '4', name: 'Vạn Thị Lan', hometown: 'Thôn Đông, Phú Mỹ', joined: 2015, paid: true },
  { id: '5', name: 'Phạm Đức Anh', hometown: 'Xóm Bến, Phú Mỹ', joined: 2022, paid: false },
  { id: '6', name: 'Đỗ Thị Mai', hometown: 'Thôn Đoài, Phú Mỹ', joined: 2005, paid: true },
  { id: '7', name: 'Hoàng Văn Lộc', hometown: 'Thôn Trung, Phú Mỹ', joined: 2024, paid: false },
  { id: '8', name: 'Bùi Thị Ánh', hometown: 'Xóm Bến, Phú Mỹ', joined: 2013, paid: true }
]

/** Lower case without Vietnamese marks, so "binh" finds "Bình". */
const fold = (text: string) => text.normalize('NFD').replace(/\p{M}/gu, '').replace(/đ/gi, 'd').toLowerCase()
/** Vietnamese names sort by the given name, the last word: "Trần Thị Hoa" files under H. */
const byGivenName = (a: RosterMember, b: RosterMember) => {
  const given = (name: string) => name.split(' ').at(-1) ?? name
  return given(a.name).localeCompare(given(b.name), 'vi') || a.name.localeCompare(b.name, 'vi')
}

const h1 = {
  margin: 0,
  fontFamily: 'var(--vui-font-family-display)',
  fontSize: 'var(--vui-font-size-heading)',
  lineHeight: 'var(--vui-font-line-height-tight)'
}

export interface DataTableProps extends Omit<ComponentProps<'section'>, 'title'> {
  title?: string
  /** A line under the title. */
  description?: string
  members?: RosterMember[]
  /** Rows per page. */
  pageSize?: number
  onAdd?: () => void
  /** The button shown while rows are selected. */
  onRemind?: (members: RosterMember[]) => void
}

/**
 * A table screen: search (without Vietnamese marks too), a filter, columns that sort,
 * rows to select for one action, pages, and an empty row when nothing matches.
 * It works on the members it is given; for a server, lift the state and fetch by it.
 */
export function DataTable({
  title = 'Sổ hội viên',
  description = 'Hội đồng hương Phú Mỹ tại TP.HCM',
  members = SAMPLE,
  pageSize = 5,
  onAdd,
  onRemind,
  style,
  ...props
}: DataTableProps) {
  const titleId = useId()
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState<Filter>('all')
  const [sort, setSort] = useState<TableSort>({ column: 'name', direction: 'ascending' })
  const [selected, setSelected] = useState<string[]>([])
  const [page, setPage] = useState(1)

  const found = members.filter(
    (m) =>
      (filter === 'all' || m.paid === (filter === 'paid')) &&
      (fold(m.name).includes(fold(query.trim())) || fold(m.hometown).includes(fold(query.trim())))
  )
  const sorted = sort
    ? [...found].sort((a, b) => (sort.direction === 'ascending' ? 1 : -1) * (sort.column === 'joined' ? a.joined - b.joined : byGivenName(a, b)))
    : found
  const pages = Math.max(1, Math.ceil(sorted.length / pageSize))
  const current = Math.min(page, pages)
  const rows = sorted.slice((current - 1) * pageSize, current * pageSize)
  const picked = members.filter((m) => selected.includes(m.id))
  const reset = () => {
    setQuery('')
    setFilter('all')
    setPage(1)
  }

  return (
    <section aria-labelledby={titleId} style={{ display: 'grid', gap: 'var(--vui-space-4)', inlineSize: '100%', ...style }} {...props}>
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'end', justifyContent: 'space-between', gap: 'var(--vui-space-3)' }}>
        <div style={{ display: 'grid', gap: 'var(--vui-space-1)' }}>
          <h1 id={titleId} style={h1}>
            {title}
          </h1>
          <p style={{ margin: 0, color: 'var(--vui-color-text-muted)' }}>{description}</p>
        </div>
        <Button onClick={onAdd}>Thêm hội viên</Button>
      </div>
      <div role='search' style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'end', gap: 'var(--vui-space-3)' }}>
        <div style={{ flex: '1 1 16rem' }}>
          <Input
            label='Tìm theo tên hoặc quê'
            type='search'
            value={query}
            onChange={(event) => {
              setQuery(event.target.value)
              setPage(1)
            }}
          />
        </div>
        <ToggleGroup
          aria-label='Lọc theo hội phí'
          value={[filter]}
          onValueChange={(value: string[]) => {
            // One is always pressed: pressing the pressed one again keeps it
            if (value[0]) setFilter(value[0] as Filter)
            setPage(1)
          }}>
          <Toggle value='all'>Tất cả</Toggle>
          <Toggle value='paid'>Đã đóng</Toggle>
          <Toggle value='owing'>Còn nợ</Toggle>
        </ToggleGroup>
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 'var(--vui-space-3)', minBlockSize: 32 }}>
        <p role='status' style={{ margin: 0, color: 'var(--vui-color-text-muted)' }}>
          {selected.length > 0 ? `Đã chọn ${selected.length} hội viên` : `${found.length} hội viên`}
        </p>
        {selected.length > 0 && (
          <Button variant='secondary' size='sm' onClick={() => onRemind?.(picked)}>
            Nhắc đóng hội phí
          </Button>
        )}
      </div>
      <Table
        label={title}
        sort={sort}
        onSortChange={(next) => {
          setSort(next)
          setPage(1)
        }}
        selected={selected}
        onSelectedChange={setSelected}
        rowIds={rows.map((m) => m.id)}>
        <thead>
          <tr>
            <TableSelectAll />
            <TableSortHeader column='name'>Họ và tên</TableSortHeader>
            <th scope='col'>Quê</th>
            <TableSortHeader column='joined' data-align='end'>
              Năm vào hội
            </TableSortHeader>
            <th scope='col'>Hội phí 2026</th>
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 ? (
            <TableEmpty colSpan={5}>
              <EmptyState
                headingLevel={2}
                title='Không có hội viên nào khớp'
                description='Thử tìm không dấu, hoặc xem tất cả hội viên.'
                actions={
                  <Button variant='secondary' onClick={reset}>
                    Xoá bộ lọc
                  </Button>
                }
              />
            </TableEmpty>
          ) : (
            rows.map((m) => (
              <TableRow key={m.id} rowId={m.id}>
                <TableSelectCell label={`Chọn ${m.name}`} />
                <th scope='row'>{m.name}</th>
                <td>{m.hometown}</td>
                <td data-align='end'>{m.joined}</td>
                <td>{m.paid ? <Tag tone='success'>Đã đóng</Tag> : <Tag tone='accent'>Còn nợ</Tag>}</td>
              </TableRow>
            ))
          )}
        </tbody>
      </Table>
      <Pagination
        page={current}
        total={pages}
        href={(n) => `#trang-${n}`}
        render={({ href, ...link }) => (
          <a
            {...link}
            href={href}
            onClick={(event) => {
              // Pages change here, not by the address; on a server, use real addresses instead
              event.preventDefault()
              setPage(Number(href.slice('#trang-'.length)))
            }}
          />
        )}
      />
    </section>
  )
}
