'use client'

import { useId, type ComponentProps } from 'react'

import { BarChart, type BarChartProps } from '@/registry/vui/ui/bar-chart'
import { Button } from '@/registry/vui/ui/button'
import { Link } from '@/registry/vui/ui/link'
import { Stat, Stats, type StatProps } from '@/registry/vui/ui/stat'
import { Table } from '@/registry/vui/ui/table'
import { Timeline, TimelineItem, type TimelineStatus } from '@/registry/vui/ui/timeline'

export interface FundEntry {
  id: string
  /** The household that paid. */
  name: string
  /** What it was for: "Công đức", "Đóng góp sửa đình". */
  kind: string
  /** In đồng. */
  amount: number
}

export interface FundActivity {
  id: string
  /** As shown: "Hôm nay", "12/12". */
  time: string
  /** The machine-readable date, e.g. 2026-12-12. */
  dateTime?: string
  title: string
  description?: string
  status?: TimelineStatus
}

const STATS: StatProps[] = [
  { label: 'Quỹ hiện có', value: '128,4 triệu ₫', trend: 'up', change: '8%', description: 'so với cuối năm ngoái' },
  { label: 'Thu tháng này', value: '18,2 triệu ₫', trend: 'up', change: '12%', description: 'nhờ dịp giỗ Thành hoàng' },
  { label: 'Chi tháng này', value: '6,5 triệu ₫', description: 'Thay ngói mái tam quan' },
  { label: 'Hộ đã đóng góp', value: '212 / 240', description: 'Còn 28 hộ chưa đóng năm nay' }
]

const ENTRIES: FundEntry[] = [
  { id: '1', name: 'Gia đình ông Nguyễn Văn Bình', kind: 'Công đức', amount: 2_000_000 },
  { id: '2', name: 'Gia đình bà Trần Thị Hoa', kind: 'Đóng góp sửa đình', amount: 1_500_000 },
  { id: '3', name: 'Họ Vạn chi trưởng', kind: 'Công đức', amount: 5_000_000 },
  { id: '4', name: 'Gia đình anh Lê Văn Tâm', kind: 'Quỹ khuyến học', amount: 500_000 }
]

const ACTIVITY: FundActivity[] = [
  { id: '1', time: '02/12', dateTime: '2026-12-02', title: 'Họp ban quản lý đình', description: 'Thống nhất thay ngói mái tam quan trước Tết.', status: 'done' },
  { id: '2', time: '12/12', dateTime: '2026-12-12', title: 'Giỗ Thành hoàng làng', description: 'Thu 11,6 triệu ₫ công đức trong ngày.', status: 'done' },
  { id: '3', time: 'Hôm nay', dateTime: '2026-12-20', title: 'Thợ bắt đầu lợp ngói', status: 'current' },
  { id: '4', time: '27/1', dateTime: '2027-01-27', title: 'Lễ khao vọng đầu xuân', description: 'Mời các cụ từ 70 tuổi trở lên.' }
]

const FUNDS: BarChartProps = {
  title: 'Thu chi 6 tháng qua',
  format: 'vnd',
  height: 220,
  labelHeading: 'Tháng',
  labels: ['Tháng 7', 'Tháng 8', 'Tháng 9', 'Tháng 10', 'Tháng 11', 'Tháng 12'],
  series: [
    { name: 'Thu', values: [9_400_000, 12_100_000, 7_800_000, 10_500_000, 16_300_000, 18_200_000] },
    { name: 'Chi', values: [5_200_000, 8_700_000, 4_100_000, 13_600_000, 7_900_000, 6_500_000] }
  ]
}

const money = (amount: number) => `${new Intl.NumberFormat('vi-VN').format(amount)} ₫`

const h1 = {
  margin: 0,
  fontFamily: 'var(--vui-font-family-display)',
  fontSize: 'var(--vui-font-size-heading)',
  lineHeight: 'var(--vui-font-line-height-tight)'
}
const h2 = {
  margin: 0,
  fontFamily: 'var(--vui-font-family-display)',
  fontSize: 'var(--vui-font-size-title)',
  lineHeight: 'var(--vui-font-line-height-tight)'
}
const muted = { margin: 0, color: 'var(--vui-color-text-muted)' }

export interface DashboardProps extends Omit<ComponentProps<'section'>, 'title'> {
  title?: string
  /** A line under the title: what the figures cover. */
  description?: string
  stats?: StatProps[]
  /** The columns under the figures; null leaves them out. */
  chart?: BarChartProps | null
  /** The latest entries, newest first; only these are shown. */
  entries?: FundEntry[]
  activity?: FundActivity[]
  /** Where "Xem mọi khoản thu" leads. */
  entriesHref?: string
  onAdd?: () => void
}

/** An overview screen: title and one primary button, a row of Stat, a BarChart, the latest entries in a Table and a Timeline of what happened. */
export function Dashboard({
  title = 'Quỹ đình làng Phú Mỹ',
  description = 'Năm 2026, số liệu đến sáng nay.',
  stats = STATS,
  chart = FUNDS,
  entries = ENTRIES,
  activity = ACTIVITY,
  entriesHref = '#khoan-thu',
  onAdd,
  style,
  ...props
}: DashboardProps) {
  const titleId = useId()
  const entriesId = useId()
  const activityId = useId()
  return (
    <section aria-labelledby={titleId} style={{ display: 'grid', gap: 'var(--vui-space-5)', inlineSize: '100%', ...style }} {...props}>
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'end', justifyContent: 'space-between', gap: 'var(--vui-space-3)' }}>
        <div style={{ display: 'grid', gap: 'var(--vui-space-1)' }}>
          <h1 id={titleId} style={h1}>
            {title}
          </h1>
          <p style={muted}>{description}</p>
        </div>
        <Button onClick={onAdd}>Ghi khoản thu</Button>
      </div>
      <Stats>
        {stats.map((stat) => (
          <Stat key={String(stat.label)} {...stat} />
        ))}
      </Stats>
      {chart && <BarChart {...chart} />}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 22rem), 1fr))', alignItems: 'start', gap: 'var(--vui-space-5)' }}>
        <section aria-labelledby={entriesId} style={{ display: 'grid', gap: 'var(--vui-space-3)', minInlineSize: 0 }}>
          <h2 id={entriesId} style={h2}>
            Khoản thu gần đây
          </h2>
          <Table label='Khoản thu gần đây' density='compact'>
            <thead>
              <tr>
                <th scope='col'>Người đóng</th>
                <th scope='col'>Khoản</th>
                <th scope='col' data-align='end'>
                  Số tiền
                </th>
              </tr>
            </thead>
            <tbody>
              {entries.map((entry) => (
                <tr key={entry.id}>
                  <th scope='row'>{entry.name}</th>
                  <td>{entry.kind}</td>
                  <td data-align='end'>{money(entry.amount)}</td>
                </tr>
              ))}
            </tbody>
          </Table>
          <p style={{ margin: 0 }}>
            <Link href={entriesHref}>Xem mọi khoản thu</Link>
          </p>
        </section>
        <section aria-labelledby={activityId} style={{ display: 'grid', gap: 'var(--vui-space-3)', minInlineSize: 0 }}>
          <h2 id={activityId} style={h2}>
            Việc của đình
          </h2>
          <Timeline aria-labelledby={activityId}>
            {activity.map((item) => (
              <TimelineItem
                key={item.id}
                time={item.time}
                dateTime={item.dateTime}
                title={item.title}
                description={item.description}
                status={item.status}
              />
            ))}
          </Timeline>
        </section>
      </div>
    </section>
  )
}
