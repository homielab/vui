import { useId, type ComponentProps, type ReactNode } from 'react'

import { Link, type LinkProps } from '@/registry/vui/ui/link'
import { Seal } from '@/registry/vui/ui/seal'

export interface FooterLink {
  label: ReactNode
  href?: string
  /** Your router's link, e.g. <NextLink href='/gioi-thieu' />. */
  render?: LinkProps['render']
}

export interface FooterGroup {
  title: string
  links: FooterLink[]
}

export interface FooterProps extends ComponentProps<'footer'> {
  /** The site's name, next to the seal. */
  name?: ReactNode
  /** One or two short lines for the seal. */
  seal?: string | string[]
  tagline?: ReactNode
  groups?: FooterGroup[]
  copyright?: ReactNode
  /** Short links on the copyright line: privacy, terms. */
  legal?: FooterLink[]
  /** Names the navigation for screen readers. */
  label?: string
}

const GROUPS: FooterGroup[] = [
  {
    title: 'Gia phả',
    links: [
      { label: 'Sơ đồ cả họ', href: '#' },
      { label: 'Các chi', href: '#' },
      { label: 'Ngày giỗ', href: '#' }
    ]
  },
  {
    title: 'Tư liệu',
    links: [
      { label: 'Gia phả chữ Hán', href: '#' },
      { label: 'Ảnh nhà thờ họ', href: '#' },
      { label: 'Văn tế', href: '#' }
    ]
  },
  {
    title: 'Liên hệ',
    links: [
      { label: 'Ban liên lạc họ', href: '#' },
      { label: 'Góp tư liệu', href: '#' }
    ]
  }
]

const small = { margin: 0, fontSize: 'var(--vui-font-size-small)', color: 'var(--vui-color-text-muted)' }
const list = { display: 'grid', gap: 'var(--vui-space-2)', margin: 0, padding: 0, listStyle: 'none' }

function FooterAnchor({ label, href, render }: FooterLink) {
  return (
    <Link href={href} render={render}>
      {label}
    </Link>
  )
}

/** The end of a page: the name with its seal, columns of links in one named <nav>, and the copyright line. */
export function Footer({
  name = 'Gia phả họ Vạn',
  seal = 'Vạn',
  tagline = 'Mười bốn đời, một cuốn sổ chung cho cả họ.',
  groups = GROUPS,
  copyright = '© 2026 Họ Vạn, làng Đại Phùng.',
  legal = [
    { label: 'Quyền riêng tư', href: '#' },
    { label: 'Điều khoản', href: '#' }
  ],
  label = 'Chân trang',
  style,
  children,
  ...props
}: FooterProps) {
  const id = useId()
  return (
    <footer
      style={{
        display: 'grid',
        gap: 'var(--vui-space-6)',
        boxSizing: 'border-box',
        inlineSize: '100%',
        padding: 'var(--vui-space-6) var(--vui-space-5)',
        borderBlockStart: '1px solid var(--vui-color-border-default)',
        ...style
      }}
      {...props}>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--vui-space-6) var(--vui-space-7)' }}>
        <div style={{ flex: '1 1 16rem', display: 'grid', alignContent: 'start', gap: 'var(--vui-space-3)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--vui-space-3)' }}>
            <Seal decorative>{seal}</Seal>
            <strong style={{ fontFamily: 'var(--vui-font-family-display)', fontSize: 'var(--vui-font-size-heading)' }}>{name}</strong>
          </div>
          {tagline && <p style={small}>{tagline}</p>}
          {children}
        </div>
        <nav aria-label={label} style={{ flex: '2 1 24rem', display: 'flex', flexWrap: 'wrap', gap: 'var(--vui-space-5) var(--vui-space-6)' }}>
          {groups.map((group, i) => (
            <div key={i} style={{ flex: '1 1 9rem', display: 'grid', alignContent: 'start', gap: 'var(--vui-space-3)' }}>
              <h2 id={`${id}-${i}`} style={{ margin: 0, fontSize: 'var(--vui-font-size-label)', fontWeight: 'var(--vui-font-weight-semibold)' }}>
                {group.title}
              </h2>
              <ul aria-labelledby={`${id}-${i}`} style={list}>
                {group.links.map((link, j) => (
                  <li key={j}>
                    <FooterAnchor {...link} />
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
      </div>
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          gap: 'var(--vui-space-2) var(--vui-space-5)',
          paddingBlockStart: 'var(--vui-space-4)',
          borderBlockStart: '1px solid var(--vui-color-border-default)'
        }}>
        <p style={small}>{copyright}</p>
        {legal.length > 0 && (
          <ul style={{ ...list, display: 'flex', flexWrap: 'wrap', gap: 'var(--vui-space-2) var(--vui-space-4)', fontSize: 'var(--vui-font-size-small)' }}>
            {legal.map((link, j) => (
              <li key={j}>
                <FooterAnchor {...link} />
              </li>
            ))}
          </ul>
        )}
      </div>
    </footer>
  )
}
