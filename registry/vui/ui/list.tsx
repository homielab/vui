'use client'

import { mergeProps } from '@base-ui/react/merge-props'
import { useRender } from '@base-ui/react/use-render'
import type { ComponentProps, MouseEventHandler, ReactNode } from 'react'

import { cx } from '@/registry/vui/lib/vui'

export interface ListProps extends ComponentProps<'ul'> {
  /** An <ol>, when the order means something (a ranking, a queue). */
  ordered?: boolean
  /** No tray: rows only, divided by lines. */
  variant?: 'tray' | 'plain'
}

/** Rows of people or things. Name it when the page has more than one: <List aria-label='Con cháu đời thứ tư'>. */
export function List({ ordered = false, variant = 'tray', className, ...props }: ListProps) {
  const Tag = ordered ? 'ol' : 'ul'
  return (
    <Tag
      className={cx('vui-list', className)}
      data-variant={variant === 'plain' ? 'plain' : undefined}
      {...(props as ComponentProps<'ol'>)}
    />
  )
}

export interface ListItemProps extends Omit<useRender.ComponentProps<'a'>, 'title'> {
  title: ReactNode
  subtitle?: ReactNode
  /** Before the text: an avatar or an icon. */
  start?: ReactNode
  /** After the text: a value, or a button when the row itself is not one. */
  end?: ReactNode
  /** The whole row is a link. */
  href?: string
  /** The whole row is a button (when there is no href). */
  onClick?: MouseEventHandler<HTMLElement>
  /** A chevron after the row, for one that opens another page (it flips right to left). */
  chevron?: boolean
  /** The row of the page you are on: aria-current="page", whatever the row is. */
  current?: boolean
  /**
   * A button is disabled; a link keeps its place but loses href and clicks (aria-disabled),
   * a router link in render is not rendered at all.
   */
  disabled?: boolean
}

/**
 * One row, in its own <li>. With href the row is a link, with onClick a button; your router's
 * link goes in render: <ListItem render={<NextLink href='/an' />} title='An' />.
 * A row that is a link or button must not hold another one: put actions in end only on plain rows.
 */
export function ListItem({
  title,
  subtitle,
  start,
  end,
  href,
  onClick,
  chevron = false,
  current = false,
  disabled = false,
  render,
  className,
  ...props
}: ListItemProps) {
  const children = (
    <>
      {start && <span className='vui-list-start'>{start}</span>}
      <span className='vui-list-body'>
        <span className='vui-list-title'>{title}</span>
        {subtitle && <span className='vui-list-subtitle'>{subtitle}</span>}
      </span>
      {end && <span className='vui-list-end'>{end}</span>}
      {chevron && (
        <svg className='vui-list-chevron' viewBox='0 0 16 16' aria-hidden='true'>
          <path d='m6 3.5 4.5 4.5L6 12.5' fill='none' stroke='currentColor' strokeWidth='1.5' strokeLinecap='round' strokeLinejoin='round' />
        </svg>
      )}
    </>
  )
  const classes = cx('vui-list-item', typeof className === 'string' && className)
  const isLink = href != null || render != null
  const interactive = isLink || onClick != null
  const deadLink = isLink && disabled
  const row = useRender({
    defaultTagName: isLink ? 'a' : 'button',
    // a link that cannot be followed: an <a> with no href, so nothing navigates and it leaves the Tab order
    render: deadLink ? undefined : render,
    enabled: interactive,
    props: mergeProps<'a'>(props, {
      className: classes,
      'aria-current': current ? 'page' : undefined,
      children,
      ...(deadLink
        ? { role: 'link', 'aria-disabled': true }
        : isLink
          ? { href, onClick }
          : ({ type: 'button', disabled, onClick } as object))
    })
  })
  if (!interactive)
    return (
      <li className={classes} aria-current={current ? 'page' : undefined} {...(props as ComponentProps<'li'>)}>
        {children}
      </li>
    )
  return <li>{row}</li>
}
