'use client'

import { mergeProps } from '@base-ui/react/merge-props'
import { useRender } from '@base-ui/react/use-render'
import type { ComponentProps, ReactNode } from 'react'

import { useVuiLocale } from '@/registry/vui/lib/locale'
import { navText } from '@/registry/vui/lib/messages'
import { cx } from '@/registry/vui/lib/vui'

export interface DockProps extends ComponentProps<'nav'> {
  /** Screen-reader name of the navigation. Default 'Chính' ('Main' in English). */
  label?: string
}

/**
 * The bar of 3 to 5 main places at the bottom of a phone screen. It is sticky: render it last
 * in the page and it stays at the bottom without covering the end of the content.
 */
export function Dock({ label, className, children, ...props }: DockProps) {
  const words = navText[useVuiLocale() ?? 'vi']
  return (
    <nav aria-label={label ?? words.main} className={cx('vui-dock', className)} {...props}>
      <ul className='vui-dock-list'>{children}</ul>
    </nav>
  )
}

export interface DockItemProps extends useRender.ComponentProps<'a'> {
  /** Seen above the words; hidden from screen readers. */
  icon: ReactNode
  /** The place you are in: aria-current="page" and a pale ground behind the icon. */
  current?: boolean
}

/**
 * One place, in its own <li>: an icon and its words (children). With href a link, without
 * one a button; your router's link goes in render: <DockItem render={<NextLink href='/' />} icon={<Home />}>Gia phả</DockItem>.
 */
export function DockItem({ icon, current = false, render, className, children, ...props }: DockItemProps) {
  const isLink = props.href != null || render != null
  const item = useRender({
    defaultTagName: isLink ? 'a' : 'button',
    render,
    props: mergeProps<'a'>(
      {
        className: cx('vui-dock-item', typeof className === 'string' && className),
        'aria-current': current ? 'page' : undefined,
        ...(isLink ? null : ({ type: 'button' } as object))
      },
      props,
      {
        children: (
          <>
            <span className='vui-dock-icon' aria-hidden='true'>
              {icon}
            </span>
            <span className='vui-dock-label'>{children}</span>
          </>
        )
      }
    )
  })
  return <li>{item}</li>
}
