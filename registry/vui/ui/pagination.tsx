'use client'

import { useRender } from '@base-ui/react/use-render'
import type { ComponentProps, ReactElement, ReactNode } from 'react'

import { useVuiLocale } from '@/registry/vui/lib/locale'
import { paginationText } from '@/registry/vui/lib/messages'
import { cx } from '@/registry/vui/lib/vui'

/** What a page link is given. */
export interface PaginationLinkProps {
  href: string
  className: string
  rel?: 'prev' | 'next'
  /** Set on Previous / Next: keeps the arrow beside the word. */
  'data-step'?: ''
  'aria-label'?: string
  'aria-current'?: 'page'
  children: ReactNode
}

export interface PaginationProps extends Omit<ComponentProps<'nav'>, 'children'> {
  /** The current page, from 1. Kept between 1 and `total`. */
  page: number
  /** Number of pages. Below 1: nothing is shown. */
  total: number
  /** The address of a page. */
  href: (page: number) => string
  /** Pages shown on each side of the current one. */
  siblings?: number
  labels?: { nav?: string; previous?: string; next?: string; page?: (n: number) => string }
  /** Your router's link for every page, e.g. Next.js Link: render={(props) => <Link {...props} />}. Default: <a>. */
  render?: ReactElement | ((props: PaginationLinkProps) => ReactElement)
}

function PageLink({ render, ...props }: PaginationLinkProps & Pick<PaginationProps, 'render'>) {
  return useRender({ defaultTagName: 'a', render: render as useRender.ComponentProps<'a'>['render'], props })
}

/** The page numbers to show, with 'gap' for skipped runs: 1 … 4 5 6 … 20 */
export function pageRange(page: number, total: number, siblings = 1): (number | 'gap')[] {
  const out: (number | 'gap')[] = []
  for (let n = 1; n <= total; n++) {
    if (n === 1 || n === total || Math.abs(n - page) <= siblings) out.push(n)
    else if (out[out.length - 1] !== 'gap') out.push('gap')
  }
  return out
}

/** Moves through long lists one page at a time. Prefer filters and search when people look for one thing. */
export function Pagination({ page, total, href, siblings = 1, labels = {}, className, render, ...props }: PaginationProps) {
  const words = paginationText[useVuiLocale() ?? 'vi']
  const { nav = words.nav, previous = words.previous, next = words.next, page: pageLabel = words.page } = labels
  const last = Number.isFinite(total) ? Math.floor(total) : 0
  if (last < 1) return null
  const current = Math.min(Math.max(Number.isFinite(page) ? Math.floor(page) : 1, 1), last)

  // On the first / last page the step stays in place for the eye but is not a link
  const step = (to: number, rel: 'prev' | 'next', text: string) => {
    const arrow = (
      <span className='vui-page-arrow' aria-hidden='true'>
        {rel === 'prev' ? '←' : '→'}
      </span>
    )
    const content = rel === 'prev' ? <>{arrow} {text}</> : <>{text} {arrow}</>
    return to < 1 || to > last ? (
      <span className='vui-page' data-step data-disabled aria-hidden='true'>
        {content}
      </span>
    ) : (
      <PageLink render={render} href={href(to)} className='vui-page' rel={rel} data-step=''>
        {content}
      </PageLink>
    )
  }
  return (
    <nav aria-label={nav} className={cx('vui-pagination', className)} {...props}>
      <ul>
        <li>{step(current - 1, 'prev', previous)}</li>
        {pageRange(current, last, siblings).map((n, i) => (
          <li key={n === 'gap' ? `gap-${i}` : n}>
            {n === 'gap' ? (
              <span className='vui-page-gap' aria-hidden='true'>
                …
              </span>
            ) : (
              <PageLink render={render} href={href(n)} className='vui-page' aria-label={pageLabel(n)} aria-current={n === current ? 'page' : undefined}>
                {n}
              </PageLink>
            )}
          </li>
        ))}
        <li>{step(current + 1, 'next', next)}</li>
      </ul>
    </nav>
  )
}
