import type { ComponentProps, ReactNode } from 'react'

import { cx } from '@/registry/vui/lib/vui'

export interface DescriptionListProps extends ComponentProps<'dl'> {
  /** rows: name on the left, value on the right, one under another. stacked: the value under its name, in as many columns as fit. */
  variant?: 'rows' | 'stacked'
}

/** The facts of one thing, each with its name: an order, a person, a file. For many things with the same facts, use Table. */
export function DescriptionList({
  variant = 'rows',
  className,
  ...props
}: DescriptionListProps) {
  return (
    <dl
      className={cx('vui-description-list', className)}
      data-variant={variant === 'stacked' ? 'stacked' : undefined}
      {...props}
    />
  )
}

export interface DescriptionItemProps extends Omit<
  ComponentProps<'div'>,
  'children'
> {
  /** The name of the fact. */
  term: ReactNode
  /** Its value; several children stand one under another. Nothing: a dash, with "chưa có" left for you to write if it matters. */
  children?: ReactNode
}

export function DescriptionItem({
  term,
  children,
  ...props
}: DescriptionItemProps) {
  const empty = children === undefined || children === null || children === ''
  return (
    <div {...props}>
      <dt>{term}</dt>
      <dd>{empty ? '–' : children}</dd>
    </div>
  )
}
