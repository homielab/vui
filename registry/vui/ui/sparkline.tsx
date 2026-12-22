'use client'

import type { ComponentProps } from 'react'

import { chartFormats, finite, px, type ChartColor, type ChartFormat } from '@/registry/vui/lib/chart'
import { useVuiLocale } from '@/registry/vui/lib/locale'
import { chartText } from '@/registry/vui/lib/messages'
import { cx } from '@/registry/vui/lib/vui'

export interface SparklineProps extends Omit<ComponentProps<'span'>, 'children' | 'color'> {
  /** The numbers in order; null leaves a gap. */
  values: readonly (number | null)[]
  /** What the line shows: "Lượt xem 12 tuần qua". Read out with a summary and the numbers. */
  label: string
  color?: ChartColor
  format?: ChartFormat
  width?: number
  height?: number
  /** Hides it from screen readers, when the same numbers stand beside it. */
  decorative?: boolean
}

/** A line the size of a word, beside a figure or in a table cell: the shape of the change, no axis. */
export function Sparkline({ values, label, color = 1, format = 'number', width = 96, height = 28, decorative = false, className, ...props }: SparklineProps) {
  const locale = useVuiLocale() ?? 'vi'
  const words = chartText[locale]
  const text = chartFormats(format, locale).value
  const own = values.filter(finite)
  const [lo, hi] = [Math.min(...own), Math.max(...own)]
  const pad = 4
  const x = (i: number) => (values.length > 1 ? pad + (i / (values.length - 1)) * (width - 2 * pad) : width / 2)
  const y = (v: number) => (hi > lo ? height - pad - ((v - lo) / (hi - lo)) * (height - 2 * pad) : height / 2)
  const last = values.reduce<number>((found, v, i) => (finite(v) ? i : found), -1)
  const line = values.map((v, i) => (finite(v) ? `${i && finite(values[i - 1]) ? 'L' : 'M'}${px(x(i))} ${px(y(v))}` : '')).join('')
  return (
    <span className={cx('vui-sparkline', className)} aria-hidden={decorative || undefined} {...props}>
      {!decorative && (
        <span className='vui-sr-only'>
          {label}: {own.length ? `${words.line(text(own[0]), text(own[own.length - 1]), text(lo), text(hi))} ${own.map(text).join('; ')}.` : words.empty}
        </span>
      )}
      <svg data-color={color} width={width} height={height} viewBox={`0 0 ${width} ${height}`} aria-hidden='true'>
        {own.length > 0 ? (
          <>
            <path className='vui-chart-line' d={line} />
            <circle className='vui-chart-point' cx={px(x(last))} cy={px(y(values[last] as number))} r={3} />
          </>
        ) : (
          <path className='vui-chart-grid' d={`M${pad} ${height / 2}H${width - pad}`} />
        )}
      </svg>
    </span>
  )
}
