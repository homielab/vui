'use client'

import { useRender } from '@base-ui/react/use-render'
import type { ComponentProps, ReactElement, ReactNode } from 'react'

import { useVuiLocale } from '@/registry/vui/lib/locale'
import { breadcrumbText } from '@/registry/vui/lib/messages'
import { cx } from '@/registry/vui/lib/vui'

export interface BreadcrumbItem {
  label: ReactNode
  /** Leave out on the last item: it is the current page. */
  href?: string
}

/** What a link of the trail is given. */
export interface BreadcrumbLinkProps {
  href: string
  children: ReactNode
}

export interface BreadcrumbProps extends ComponentProps<'nav'> {
  items: BreadcrumbItem[]
  /** Screen-reader name of the navigation. Default 'Đường dẫn' ('Breadcrumb' in English). */
  label?: string
  /** Your router's link for every item, e.g. Next.js Link: render={(props) => <Link {...props} />}. Default: <a>. */
  render?: ReactElement | ((props: BreadcrumbLinkProps) => ReactElement)
}

function Crumb({ render, ...props }: BreadcrumbLinkProps & Pick<BreadcrumbProps, 'render'>) {
  return useRender({ defaultTagName: 'a', render: render as useRender.ComponentProps<'a'>['render'], props })
}

/** Where this page sits: Trang chủ / Họ Vạn / Đời thứ 5 / Vạn Thị Lan. */
export function Breadcrumb({ items, label, className, render, ...props }: BreadcrumbProps) {
  const words = breadcrumbText[useVuiLocale() ?? 'vi']
  return (
    <nav aria-label={label ?? words.label} className={cx('vui-breadcrumb', className)} {...props}>
      <ol>
        {items.map((item, i) => {
          const last = i === items.length - 1
          return (
            <li key={i}>
              {last || !item.href ? (
                <span aria-current={last ? 'page' : undefined}>{item.label}</span>
              ) : (
                <Crumb render={render} href={item.href}>
                  {item.label}
                </Crumb>
              )}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
