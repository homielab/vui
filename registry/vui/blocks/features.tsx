import { useId, type ComponentProps, type ReactNode } from 'react'

import { Seal } from '@/registry/vui/ui/seal'

export interface Feature {
  title: ReactNode
  description: ReactNode
  /** An icon (aria-hidden). Without one, a small seal numbers the point. */
  icon?: ReactNode
}

export interface FeaturesProps extends Omit<ComponentProps<'section'>, 'title'> {
  title?: ReactNode
  description?: ReactNode
  /** Three to six points; the grid fits as many columns as there is room for. */
  items?: Feature[]
  /** Level of the section title; each point is one level below. */
  headingLevel?: 2 | 3
}

const ITEMS: Feature[] = [
  { title: 'Cả họ cùng ghi', description: 'Mỗi chi cử một người giữ sổ; ai sửa gì cũng để lại tên và ngày, trưởng họ duyệt trước khi vào cây.' },
  { title: 'Nhớ ngày giỗ theo âm lịch', description: 'Ngày giỗ ghi theo lịch âm, tự đổi sang dương lịch mỗi năm và nhắc trước ba ngày.' },
  { title: 'Giữ bản chữ Hán', description: 'Chụp từng trang gia phả cũ, ghi phiên âm và bản dịch cạnh nhau để đời sau còn đọc được.' },
  { title: 'In ra thành sách', description: 'Xuất cây và tiểu sử thành tệp PDF khổ A4, đóng thành quyển để thờ ở nhà thờ họ.' }
]

const heading = { margin: 0, fontFamily: 'var(--vui-font-family-display)', lineHeight: 'var(--vui-font-line-height-tight)' }

/** What a product does: a title, then a grid of three to six points, each with an icon or a numbered seal. */
export function Features({
  title = 'Một cuốn sổ chung cho cả họ',
  description = 'Những việc trước đây phải nhờ cụ trưởng họ nhớ giúp.',
  items = ITEMS,
  headingLevel = 2,
  style,
  ...props
}: FeaturesProps) {
  const Heading = `h${headingLevel}` as const
  const Item = `h${headingLevel + 1}` as 'h3' | 'h4'
  const titleId = useId()
  return (
    <section aria-labelledby={titleId} style={{ display: 'grid', gap: 'var(--vui-space-6)', boxSizing: 'border-box', inlineSize: '100%', ...style }} {...props}>
      <div style={{ display: 'grid', gap: 'var(--vui-space-2)', maxInlineSize: '40rem' }}>
        <Heading id={titleId} style={{ ...heading, fontSize: 'var(--vui-font-size-title)', textWrap: 'balance' }}>
          {title}
        </Heading>
        {description && <p style={{ margin: 0, fontSize: 'var(--vui-font-size-body-lg)', color: 'var(--vui-color-text-muted)' }}>{description}</p>}
      </div>
      <ul
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 15rem), 1fr))',
          gap: 'var(--vui-space-6) var(--vui-space-5)',
          margin: 0,
          padding: 0,
          listStyle: 'none'
        }}>
        {items.map((item, i) => (
          <li key={i} style={{ display: 'grid', alignContent: 'start', justifyItems: 'start', gap: 'var(--vui-space-3)' }}>
            {item.icon ? (
              <span aria-hidden='true' style={{ display: 'inline-flex', color: 'var(--vui-color-primary-default)' }}>
                {item.icon}
              </span>
            ) : (
              <Seal size='sm' decorative>
                {i + 1}
              </Seal>
            )}
            <Item style={{ ...heading, fontSize: 'var(--vui-font-size-heading)' }}>{item.title}</Item>
            <p style={{ margin: 0, color: 'var(--vui-color-text-muted)' }}>{item.description}</p>
          </li>
        ))}
      </ul>
    </section>
  )
}
