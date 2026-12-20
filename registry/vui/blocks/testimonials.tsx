import { useId, type ComponentProps, type ReactNode } from 'react'

import { Avatar } from '@/registry/vui/ui/avatar'

export interface Testimonial {
  quote: ReactNode
  /** Full name: for the avatar's initials and colour too. */
  name: string
  /** Who they are, e.g. 'Trưởng họ Nguyễn, Nam Định'. */
  role?: ReactNode
  /** A photo; without one, the initials. */
  avatar?: string
}

export interface TestimonialsProps extends Omit<ComponentProps<'section'>, 'title'> {
  title?: ReactNode
  items?: Testimonial[]
  headingLevel?: 2 | 3
}

const ITEMS: Testimonial[] = [
  {
    quote: 'Cuốn gia phả chữ Hán của họ chỉ còn mình tôi đọc được. Giờ các cháu ở Sài Gòn, ở Đức đều mở ra xem, biết cụ nào sinh ra chi nào.',
    name: 'Nguyễn Văn Thành',
    role: 'Trưởng họ Nguyễn, Nam Định'
  },
  {
    quote: 'Năm nay lần đầu không ai quên giỗ cụ tổ. Điện thoại nhắc trước ba ngày, cả họ về đủ.',
    name: 'Trần Thị Mai',
    role: 'Giữ sổ chi ba, họ Trần, Thái Bình'
  },
  {
    quote: 'Chúng tôi ghép được hai chi thất lạc từ năm 1954 nhờ đối chiếu tên trong cây.',
    name: 'Lê Quang Huy',
    role: 'Ban liên lạc họ Lê, Huế'
  }
]

/** What people say: quotes in <figure> / <blockquote>, each signed with an avatar, a name and who they are. */
export function Testimonials({ title = 'Các họ đang ghi gia phả cùng chúng tôi', items = ITEMS, headingLevel = 2, style, ...props }: TestimonialsProps) {
  const Heading = `h${headingLevel}` as const
  const titleId = useId()
  return (
    <section aria-labelledby={titleId} style={{ display: 'grid', gap: 'var(--vui-space-6)', boxSizing: 'border-box', inlineSize: '100%', ...style }} {...props}>
      <Heading
        id={titleId}
        style={{
          margin: 0,
          fontFamily: 'var(--vui-font-family-display)',
          fontSize: 'var(--vui-font-size-title)',
          lineHeight: 'var(--vui-font-line-height-tight)',
          textWrap: 'balance'
        }}>
        {title}
      </Heading>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 17rem), 1fr))', gap: 'var(--vui-space-5)' }}>
        {items.map((item, i) => (
          <figure
            key={i}
            style={{
              display: 'grid',
              alignContent: 'space-between',
              gap: 'var(--vui-space-5)',
              margin: 0,
              padding: 'var(--vui-space-5)',
              border: '1px solid var(--vui-color-border-default)',
              borderRadius: 'var(--vui-mai-radius-lg)',
              background: 'var(--vui-color-bg-raised)'
            }}>
            <blockquote style={{ margin: 0, fontSize: 'var(--vui-font-size-body-lg)', lineHeight: 'var(--vui-font-line-height-normal)' }}>
              <p style={{ margin: 0 }}>“{item.quote}”</p>
            </blockquote>
            <figcaption style={{ display: 'flex', alignItems: 'center', gap: 'var(--vui-space-3)' }}>
              <Avatar name={item.name} src={item.avatar} decorative />
              <span style={{ display: 'grid' }}>
                <strong>{item.name}</strong>
                {item.role && <span style={{ fontSize: 'var(--vui-font-size-small)', color: 'var(--vui-color-text-muted)' }}>{item.role}</span>}
              </span>
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  )
}
