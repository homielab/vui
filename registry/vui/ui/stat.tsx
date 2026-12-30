'use client'

import { useRender } from '@base-ui/react/use-render'
import { createContext, useContext, type ComponentProps, type ReactElement, type ReactNode } from 'react'

import { useVuiLocale } from '@/registry/vui/lib/locale'
import { statText } from '@/registry/vui/lib/messages'
import { cx } from '@/registry/vui/lib/vui'

const InGroup = createContext(false)

export interface StatsProps extends ComponentProps<'dl'> {
  orientation?: 'horizontal' | 'vertical'
}

/** A row of Stat on one tray, with dividers; it wraps on narrow screens. */
export function Stats({ orientation = 'horizontal', className, ...props }: StatsProps) {
  return (
    <InGroup.Provider value={true}>
      <dl
        className={cx('vui-stats', className)}
        data-orientation={orientation === 'vertical' ? 'vertical' : undefined}
        {...props}
      />
    </InGroup.Provider>
  )
}

export type StatTrend = 'up' | 'down' | 'flat'

export interface StatProps extends Omit<ComponentProps<'div'>, 'title'> {
  label: ReactNode
  value: ReactNode
  /** A line under the value; it follows the trend when there is one. */
  description?: ReactNode
  trend?: StatTrend
  /** Which way is good news, for the colour of the trend. 'down': costs, errors, waiting time. Default 'up'. */
  goodTrend?: 'up' | 'down'
  /** How much it changed, read after the trend word: '8%' → "Tăng 8%". */
  change?: ReactNode
  /** The word for the trend; defaults to "Tăng", "Giảm", "Không đổi" ("Up", "Down", "No change" in English). */
  trendText?: string
  /** Decoration at the top end; hidden from screen readers. */
  icon?: ReactNode
  /** Colours the value when it needs a look. Say why in the label or the description: colour alone is not read out. */
  tone?: 'accent' | 'danger'
  /** Makes the whole stat a link, named by its label. */
  href?: string
  /** Your router's link in place of the <a>: render={<Link to='/orders' />}. */
  render?: ReactElement
}

/** One figure: a label, a big value, an optional trend in words and a line under it. */
export function Stat({
  label,
  value,
  description,
  trend,
  goodTrend = 'up',
  change,
  trendText,
  icon,
  tone,
  href,
  render,
  className,
  ...props
}: StatProps) {
  const words = statText[useVuiLocale() ?? 'vi']
  const inGroup = useContext(InGroup)
  const link = useRender({ defaultTagName: 'a', render, props: { className: 'vui-stat-link', ...(href !== undefined && { href }), children: label } })
  const body = (
    <>
      <dt className='vui-stat-label'>
        {href !== undefined || render ? link : label}
        {icon && (
          <span className='vui-stat-icon' aria-hidden='true'>
            {icon}
          </span>
        )}
      </dt>
      <dd className='vui-stat-value'>{value}</dd>
      {(trend || description) && (
        <dd className='vui-stat-desc'>
          {trend && (
            <span className='vui-stat-trend' data-trend={trend} data-good={goodTrend === 'down' ? 'down' : undefined}>
              {trendText ?? words[trend]}
              {change != null && <> {change}</>}
            </span>
          )}
          {trend && description && ' '}
          {description}
        </dd>
      )}
    </>
  )
  if (inGroup)
    return (
      <div className={cx('vui-stat', className)} data-tone={tone} {...props}>
        {body}
      </div>
    )
  return (
    <dl className={cx('vui-stat', className)} data-tone={tone} {...(props as ComponentProps<'dl'>)}>
      {body}
    </dl>
  )
}
