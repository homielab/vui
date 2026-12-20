import type { ComponentProps, ReactNode } from 'react'

import { cx } from '@/registry/vui/lib/vui'

export interface BadgeProps extends Omit<ComponentProps<'span'>, 'children'> {
  /** The number to show. Leave out with dot. */
  count?: number
  /** Above this, shows "99+". */
  max?: number
  /** Show the badge when count is 0. */
  showZero?: boolean
  /** A dot instead of a number: "something new". */
  dot?: boolean
  tone?: 'primary' | 'neutral'
  /** Read by screen readers in place of the number, e.g. "3 thông báo mới". Required: the number alone means nothing. */
  label: string
  /** Put the badge on the corner of this element. */
  children?: ReactNode
  /** Class of the wrapper that holds children and badge (className goes to the badge itself). */
  anchorClassName?: string
}

/** A count or a dot on something else. For words, use Tag. */
export function Badge({ count, max = 99, showZero, dot, tone = 'primary', label, className, anchorClassName, children, ...props }: BadgeProps) {
  const n = count ?? 0
  const show = dot || (count !== undefined && (n > 0 || (showZero && n === 0)))
  if (!show) return <>{children}</>
  const badge = (
    <span
      className={cx('vui-badge', className)}
      data-tone={tone === 'primary' ? undefined : tone}
      data-dot={dot ? '' : undefined}
      {...props}>
      {!dot && <span aria-hidden='true'>{n > max ? `${max}+` : n}</span>}
      <span className='vui-sr-only'>{label}</span>
    </span>
  )
  return children ? (
    <span className={cx('vui-badge-anchor', anchorClassName)}>
      {children}
      {badge}
    </span>
  ) : (
    badge
  )
}
