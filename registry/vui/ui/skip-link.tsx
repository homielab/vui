'use client'

import type { ComponentProps, MouseEvent } from 'react'

import { useVuiLocale } from '@/registry/vui/lib/locale'
import { skipLinkText } from '@/registry/vui/lib/messages'
import { cx } from '@/registry/vui/lib/vui'

export interface SkipLinkProps extends ComponentProps<'a'> {
  /** '#' and the id of the main content, e.g. '#content'. */
  href: `#${string}`
}

/**
 * The first link of the page, seen only while it has the focus: it takes keyboard users past the
 * bar and the menu, to the main content. The address stays as it is, so a router has nothing to
 * follow. Without children it says 'Tới nội dung chính' ('Skip to main content' in English).
 */
export function SkipLink({ href, className, children, onClick, ...props }: SkipLinkProps) {
  const words = skipLinkText[useVuiLocale() ?? 'vi']
  const skip = (event: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(event)
    // With a modifier the browser opens a tab or a window
    if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    const target = document.getElementById(href.slice(1))
    if (!target) return
    event.preventDefault()
    target.focus({ preventScroll: true })
    if (document.activeElement !== target) {
      // A plain <main> takes no focus by itself
      target.tabIndex = -1
      target.focus({ preventScroll: true })
    }
    // Unlike the scroll of focus(), this one always starts at the top of the content
    target.scrollIntoView({ block: 'start' })
  }
  return (
    <a href={href} className={cx('vui-skip-link', className)} onClick={skip} {...props}>
      {children ?? words.label}
    </a>
  )
}
