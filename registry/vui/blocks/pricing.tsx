import { useId, type ComponentProps, type ReactNode } from 'react'

import { buttonProps } from '@/registry/vui/lib/vui'
import { Table } from '@/registry/vui/ui/table'
import { Tag } from '@/registry/vui/ui/tag'

export interface PricingPlan {
  name: string
  /** The price as people say it, e.g. '490.000 ₫'. */
  price: ReactNode
  /** After the price, e.g. 'mỗi năm'. */
  period?: ReactNode
  description?: ReactNode
  /** The plan most people should take: a border, a tag and the primary button. One at most. */
  featured?: boolean
  action: { label: ReactNode; href: string }
}

/** One row of the comparison: true / false (Có / Không) or a short value per plan, in plan order. */
export interface PricingRow {
  label: string
  values: (boolean | string)[]
}

export interface PricingLabels {
  /** The tag on the featured plan. */
  featured?: string
  yes?: string
  no?: string
  /** Caption of the comparison table. */
  compare?: string
  /** Header of the first column. */
  feature?: string
}

export interface PricingProps extends Omit<ComponentProps<'section'>, 'title'> {
  title?: ReactNode
  description?: ReactNode
  /** Two or three plans. */
  plans?: PricingPlan[]
  /** The comparison table under the plans; leave empty for none. */
  rows?: PricingRow[]
  labels?: PricingLabels
  headingLevel?: 2 | 3
}

const PLANS: PricingPlan[] = [
  { name: 'Chi nhỏ', price: '0 ₫', description: 'Cho một chi hay một gia đình bắt đầu ghi.', action: { label: 'Dùng miễn phí', href: '#' } },
  {
    name: 'Cả họ',
    price: '490.000 ₫',
    period: 'mỗi năm',
    description: 'Cho cả họ, nhiều người cùng ghi và duyệt.',
    featured: true,
    action: { label: 'Chọn gói Cả họ', href: '#' }
  },
  { name: 'Nhiều họ', price: '1.200.000 ₫', period: 'mỗi năm', description: 'Cho hội đồng hương, nhà thờ họ có nhiều chi lớn.', action: { label: 'Liên hệ', href: '#' } }
]

const ROWS: PricingRow[] = [
  { label: 'Số người trong cây', values: ['200', '2.000', 'Không giới hạn'] },
  { label: 'Người cùng ghi', values: ['2', '20', 'Không giới hạn'] },
  { label: 'Nhắc ngày giỗ âm lịch', values: [true, true, true] },
  { label: 'Lưu ảnh gia phả chữ Hán', values: [false, true, true] },
  { label: 'In thành sách PDF', values: [false, true, true] },
  { label: 'Tên miền riêng của họ', values: [false, false, true] }
]

const heading = { margin: 0, fontFamily: 'var(--vui-font-family-display)', lineHeight: 'var(--vui-font-line-height-tight)' }

function Mark({ value, labels }: { value: boolean | string; labels: Required<PricingLabels> }) {
  if (typeof value === 'string') return <>{value}</>
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 'var(--vui-space-1)', color: value ? 'var(--vui-color-text-default)' : 'var(--vui-color-text-muted)' }}>
      <svg width='16' height='16' viewBox='0 0 16 16' aria-hidden='true'>
        <path d={value ? 'M3 8.5l3.2 3L13 4.5' : 'M4 8h8'} fill='none' stroke='currentColor' strokeWidth='1.8' strokeLinecap='round' strokeLinejoin='round' />
      </svg>
      {value ? labels.yes : labels.no}
    </span>
  )
}

/** Plans side by side, one picked out, and a table that compares them for screen readers too. */
export function Pricing({
  title = 'Chọn gói cho họ của bạn',
  description = 'Trả theo năm, đổi gói lúc nào cũng được. Dữ liệu luôn là của họ: tải về bất cứ lúc nào.',
  plans = PLANS,
  rows = ROWS,
  labels,
  headingLevel = 2,
  style,
  ...props
}: PricingProps) {
  const l: Required<PricingLabels> = { featured: 'Nhiều họ chọn', yes: 'Có', no: 'Không', compare: 'So sánh các gói', feature: 'Tính năng', ...labels }
  const Heading = `h${headingLevel}` as const
  const Plan = `h${headingLevel + 1}` as 'h3' | 'h4'
  const titleId = useId()
  return (
    <section aria-labelledby={titleId} style={{ display: 'grid', gap: 'var(--vui-space-6)', boxSizing: 'border-box', inlineSize: '100%', ...style }} {...props}>
      <div style={{ display: 'grid', gap: 'var(--vui-space-2)', maxInlineSize: '40rem' }}>
        <Heading id={titleId} style={{ ...heading, fontSize: 'var(--vui-font-size-title)', textWrap: 'balance' }}>
          {title}
        </Heading>
        {description && <p style={{ margin: 0, color: 'var(--vui-color-text-muted)' }}>{description}</p>}
      </div>
      <ul
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 11rem), 1fr))',
          alignItems: 'stretch',
          gap: 'var(--vui-space-4)',
          margin: 0,
          padding: 0,
          listStyle: 'none'
        }}>
        {plans.map((plan, i) => (
          <li
            key={i}
            style={{
              display: 'grid',
              gridTemplateRows: 'auto auto 1fr auto',
              gap: 'var(--vui-space-3)',
              padding: 'var(--vui-space-5)',
              border: plan.featured ? '2px solid var(--vui-color-primary-default)' : '1px solid var(--vui-color-border-default)',
              borderRadius: 'var(--vui-mai-radius-lg)',
              background: 'var(--vui-color-bg-raised)'
            }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 'var(--vui-space-2)' }}>
              <Plan style={{ ...heading, fontSize: 'var(--vui-font-size-heading)' }}>{plan.name}</Plan>
              {plan.featured && <Tag tone='primary'>{l.featured}</Tag>}
            </div>
            <p style={{ margin: 0 }}>
              <strong style={{ fontFamily: 'var(--vui-font-family-display)', fontSize: 'var(--vui-font-size-title)', fontVariantNumeric: 'lining-nums' }}>{plan.price}</strong>
              {plan.period && <span style={{ color: 'var(--vui-color-text-muted)' }}> {plan.period}</span>}
            </p>
            <p style={{ margin: 0, color: 'var(--vui-color-text-muted)' }}>{plan.description}</p>
            <a {...buttonProps({ variant: plan.featured ? 'primary' : 'secondary' })} href={plan.action.href} style={{ justifySelf: 'stretch' }}>
              {plan.action.label}
            </a>
          </li>
        ))}
      </ul>
      {rows.length > 0 && (
        <Table caption={l.compare}>
          <thead>
            <tr>
              <th scope='col'>{l.feature}</th>
              {plans.map((plan, i) => (
                <th key={i} scope='col'>
                  {plan.name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, i) => (
              <tr key={i}>
                <th scope='row'>{row.label}</th>
                {row.values.map((value, j) => (
                  <td key={j}>
                    <Mark value={value} labels={l} />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </Table>
      )}
    </section>
  )
}
