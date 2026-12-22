'use client'

import { useId } from 'react'

import {
  ChartFrame,
  ChartLegend,
  ChartSvg,
  ChartSymbol,
  chartFormats,
  colorOf,
  finite,
  px,
  textWidth,
  type ChartBaseProps,
  type ChartColor
} from '@/registry/vui/lib/chart'
import { useVuiLocale } from '@/registry/vui/lib/locale'
import { chartText } from '@/registry/vui/lib/messages'
import { dinhDangSo } from '@/registry/vui/lib/vi'

export interface DonutChartItem {
  name: string
  /** Zero or more: a part of a whole cannot be negative, so a negative value gets no slice. */
  value: number
  color?: ChartColor
}

export interface DonutChartProps extends ChartBaseProps {
  /** The parts, largest first. Past eight, the last ones are drawn as one slice "Khác" ("Other"). */
  items: readonly DonutChartItem[]
  /** The big text in the middle; defaults to the total. */
  centerValue?: string
  /** A small line under it, e.g. "đồng". */
  centerLabel?: string
  /** The heading of the first table column. */
  labelHeading?: string
  /** Width of the ring in px. */
  size?: number
}

const RING = 22

/** The parts of one whole as a ring, with each part's name and share beside it. */
export function DonutChart({ title, items, centerValue, centerLabel, labelHeading, size = 176, format = 'number', ...props }: DonutChartProps) {
  const id = useId()
  const locale = useVuiLocale() ?? 'vi'
  const words = chartText[locale]
  const { value: text } = chartFormats(format, locale)

  const amount = (value: number) => (finite(value) && value > 0 ? value : 0)
  const total = items.reduce((sum, item) => sum + amount(item.value), 0)
  const share = (value: number) => {
    const percent = total ? (amount(value) / total) * 100 : 0
    const digits = percent > 0 && percent < 1 ? 1 : 0
    return `${locale === 'en' ? percent.toFixed(digits) : dinhDangSo(percent, digits)}%`
  }
  const shown: readonly DonutChartItem[] =
    items.length > 8 ? [...items.slice(0, 7), { name: words.other, value: items.slice(7).reduce((sum, item) => sum + amount(item.value), 0) }] : items

  const r = size / 2 - RING / 2 - 14
  const around = 2 * Math.PI * r
  const slices = shown.map((item, i) => ({
    ...item,
    i,
    part: total ? amount(item.value) / total : 0,
    start: total ? shown.slice(0, i).reduce((sum, before) => sum + amount(before.value), 0) / total : 0
  }))
  const drawn = slices.filter((slice) => slice.part > 0)
  const gap = drawn.length > 1 ? 2 : 0
  const middle = centerValue ?? text(total)
  const fontSize = Math.min(22, (2 * r - RING - 14) / textWidth(middle, 1))
  const largest = drawn.reduce((a, b) => (b.value > a.value ? b : a), drawn[0])
  return (
    <ChartFrame
      title={title}
      titleId={id}
      autoSummary={largest ? words.parts(text(total), largest.name, share(largest.value)) : ''}
      locale={locale}
      empty={!total}
      head={[labelHeading ?? words.heading, words.value, words.share]}
      rows={items.map((item) => [item.name, finite(item.value) ? text(item.value) : '–', share(item.value)])}
      {...props}>
      <div className='vui-chart-ring'>
        <ChartSvg titleId={id} w={size} h={size}>
          {drawn.map(({ name, value, color, part, start, i }) => {
            const long = Math.max(1, part * around - gap)
            const angle = (start + part / 2) * 2 * Math.PI
            const out = r + RING / 2 + 8
            return (
              <g key={i} data-color={colorOf(i, color)}>
                <title>{`${name}: ${text(value)} (${share(value)})`}</title>
                <circle
                  className='vui-chart-slice'
                  cx={size / 2}
                  cy={size / 2}
                  r={px(r)}
                  strokeWidth={RING}
                  strokeDasharray={`${px(long)} ${px(around - long)}`}
                  strokeDashoffset={px(around / 4 - start * around - gap / 2)}
                />
                <ChartSymbol index={i} x={size / 2 + Math.sin(angle) * out} y={size / 2 - Math.cos(angle) * out} />
              </g>
            )
          })}
          <text className='vui-chart-center' x={size / 2} y={px(size / 2 + (centerLabel ? 1 : fontSize * 0.35))} textAnchor='middle' style={{ fontSize: `${px(fontSize)}px` }}>
            {middle}
          </text>
          {centerLabel && (
            <text className='vui-chart-label' x={size / 2} y={size / 2 + 20} textAnchor='middle'>
              {centerLabel}
            </text>
          )}
        </ChartSvg>
        <ChartLegend items={shown.map((item) => ({ ...item, value: share(item.value) }))} />
      </div>
    </ChartFrame>
  )
}
