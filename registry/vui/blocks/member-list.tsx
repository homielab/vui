'use client'

import { useId, type ComponentProps } from 'react'

import { Button } from '@/registry/vui/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from '@/registry/vui/ui/dropdown-menu'
import { EmptyState } from '@/registry/vui/ui/empty-state'
import { Pagination } from '@/registry/vui/ui/pagination'
import { Table } from '@/registry/vui/ui/table'
import { Tag } from '@/registry/vui/ui/tag'

export interface Member {
  id: string
  name: string
  generation: number
  born?: number
  status: 'verified' | 'pending' | 'incomplete'
}

const STATUS = {
  verified: { tone: 'success', label: 'Đã xác minh' },
  pending: { tone: 'accent', label: 'Chờ duyệt' },
  incomplete: { tone: 'neutral', label: 'Thiếu thông tin' }
} as const

const SAMPLE: Member[] = [
  { id: '1', name: 'Vạn Văn Minh', generation: 4, born: 1928, status: 'verified' },
  { id: '2', name: 'Vạn Thị Lan', generation: 5, born: 1956, status: 'verified' },
  { id: '3', name: 'Vạn Đức Hùng', generation: 5, born: 1961, status: 'pending' },
  { id: '4', name: 'Vạn Thị Ánh', generation: 6, status: 'incomplete' }
]

const heading = {
  margin: 0,
  fontFamily: 'var(--vui-font-family-display)',
  fontSize: 'var(--vui-font-size-title)',
  lineHeight: 'var(--vui-font-line-height-tight)'
}

export interface MemberListProps extends Omit<ComponentProps<'section'>, 'title'> {
  title?: string
  members?: Member[]
  page?: number
  pages?: number
  href?: (page: number) => string
  onAdd?: () => void
  onEdit?: (member: Member) => void
  onRemove?: (member: Member) => void
}

/** A list screen: heading and one primary button, a table with a status tag and an actions menu per row, pages; an empty state when there is nobody. */
export function MemberList({
  title = 'Thành viên chi trưởng',
  members = SAMPLE,
  page = 1,
  pages = 5,
  href = (n) => `?trang=${n}`,
  onAdd,
  onEdit,
  onRemove,
  style,
  ...props
}: MemberListProps) {
  const titleId = useId()
  return (
    <section aria-labelledby={titleId} style={{ display: 'grid', gap: 'var(--vui-space-4)', inlineSize: '100%', ...style }} {...props}>
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 'var(--vui-space-3)' }}>
        <h2 id={titleId} style={heading}>
          {title}
        </h2>
        {members.length > 0 && <Button onClick={onAdd}>Thêm thành viên</Button>}
      </div>
      {members.length === 0 ? (
        <EmptyState
          headingLevel={3}
          title='Chi này chưa có ai'
          description='"Cây có cội, nước có nguồn." Bắt đầu từ người đời trước nhất mà bạn biết.'
          actions={<Button onClick={onAdd}>Thêm người đầu tiên</Button>}
        />
      ) : (
        <>
          <Table label={title}>
            <thead>
              <tr>
                <th scope='col'>Họ và tên</th>
                <th scope='col' data-align='end'>
                  Đời
                </th>
                <th scope='col' data-align='end'>
                  Năm sinh
                </th>
                <th scope='col'>Trạng thái</th>
                <th scope='col'>
                  <span className='vui-sr-only'>Thao tác</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {members.map((m) => (
                <tr key={m.id}>
                  <th scope='row'>{m.name}</th>
                  <td data-align='end'>{m.generation}</td>
                  <td data-align='end' className={m.born ? undefined : 'vui-table-muted'}>
                    {m.born ?? 'Chưa rõ'}
                  </td>
                  <td>
                    <Tag tone={STATUS[m.status].tone}>{STATUS[m.status].label}</Tag>
                  </td>
                  <td data-align='end'>
                    <DropdownMenu>
                      <DropdownMenuTrigger
                        render={<Button variant='quiet' size='sm' icon={<MoreIcon />} aria-label={`Thao tác cho ${m.name}`} />}
                      />
                      <DropdownMenuContent align='end'>
                        <DropdownMenuItem onClick={() => onEdit?.(m)}>Sửa thông tin</DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem tone='danger' onClick={() => onRemove?.(m)}>
                          Xoá khỏi cây
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
          <Pagination page={page} total={pages} href={href} />
        </>
      )}
    </section>
  )
}

function MoreIcon() {
  return (
    <svg width='16' height='16' viewBox='0 0 24 24' fill='currentColor' aria-hidden='true'>
      <circle cx='5' cy='12' r='2' />
      <circle cx='12' cy='12' r='2' />
      <circle cx='19' cy='12' r='2' />
    </svg>
  )
}
