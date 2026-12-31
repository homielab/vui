'use client'

import { useId } from 'react'

import {
  ChartFrame,
  ChartLabel,
  ChartSvg,
  chartFormats,
  finite,
  inside,
  points,
  px,
  seriesTable,
  useChartWidth,
  widest,
  type ChartAxisProps,
  type ChartColor
} from '@/registry/vui/lib/chart'
import { useVuiLocale } from '@/registry/vui/lib/locale'
import { chartText } from '@/registry/vui/lib/messages'

export interface HeatmapProps extends Omit<ChartAxisProps, 'formatTick'> {
  /** Writes each value in its cell, where every value fits. Colour alone is hard to read off. */
  showValues?: boolean
  /** Height of a row in px. */
  rowHeight?: number
}

const STEPS: ChartColor[] = ['seq-1', 'seq-2', 'seq-3', 'seq-4', 'seq-5']

/** One quantity over two things at once: visits by weekday and hour. A row per series, a column per label; darker is more. */
export function Heatmap({
  title,
  labels,
  series,
  showValues = true,
  rowHeight = 32,
  width: initialWidth = 480,
  format = 'number',
  labelHeading,
  ...props
}: HeatmapProps) {
  const id = useId()
  const locale = useVuiLocale() ?? 'vi'
  const words = chartText[locale]
  const [ref, width] = useChartWidth(initialWidth)
  const { value: text, tick } = chartFormats(format, locale)

  const all = points(labels, series)
  const values = all.map((p) => p.value)
  const [low, high] = [Math.min(...values), Math.max(...values)]
  const level = (v: number) =>
    high > low ? Math.min(4, Math.floor(((v - low) / (high - low)) * 5)) : 2
  const left = Math.min(width * 0.35, widest(series.map((s) => s.name)) + 10)
  const cell = Math.max(1, (width - left) / Math.max(1, labels.length))
  const height = series.length * rowHeight
  const step = Math.max(1, Math.ceil((widest(labels) + 8) / cell))
  const written =
    showValues && rowHeight >= 20 && widest(values.map(tick), 12) + 4 <= cell
  const sorted = [...all].sort((a, b) => a.value - b.value)
  const said = (p: { name: string; label: string; value: number }) =>
    [{ name: p.name, label: p.label }, text(p.value)] as const
  return (
    <ChartFrame
      title={title}
      titleId={id}
      autoSummary={
        all.length
          ? words.extremes(
              ...said(sorted[sorted.length - 1]),
              ...said(sorted[0])
            )
          : ''
      }
      locale={locale}
      empty={!all.length}
      {...seriesTable(labels, series, labelHeading ?? words.heading, text)}
      {...props}>
      <div className='vui-chart-plot' ref={ref}>
        <ChartSvg titleId={id} w={width} h={height + 24}>
          {series.map(({ name, values: own }, row) => (
            <g key={row}>
              <ChartLabel
                lines={[name]}
                x={left - 10}
                y={row * rowHeight + rowHeight / 2 + 4}
                anchor='end'
              />
              {labels.map((label, i) => {
                const v = own[i]
                const at = {
                  x: px(left + i * cell + 1),
                  y: px(row * rowHeight + 1),
                  width: px(Math.max(1, cell - 2)),
                  height: rowHeight - 2
                }
                if (!finite(v))
                  return <rect key={i} className='vui-heatmap-none' {...at} />
                return (
                  <g
                    key={i}
                    data-color={STEPS[level(v)]}
                    className='vui-heatmap-cell'
                    data-level={level(v) + 1}>
                    <title>{`${name}, ${label}: ${text(v)}`}</title>
                    <rect {...at} />
                    {written && (
                      <text
                        x={px(left + (i + 0.5) * cell)}
                        y={px(row * rowHeight + rowHeight / 2 + 4)}
                        textAnchor='middle'>
                        {tick(v)}
                      </text>
                    )}
                  </g>
                )
              })}
            </g>
          ))}
          {labels.map(
            (label, i) =>
              i % step === 0 && (
                <ChartLabel
                  key={i}
                  lines={[label]}
                  x={inside(left + (i + 0.5) * cell, label, width)}
                  y={height + 18}
                />
              )
          )}
        </ChartSvg>
      </div>
      <div className='vui-heatmap-scale' aria-hidden='true'>
        {text(low)}
        {STEPS.map((one) => (
          <span key={one} data-color={one} />
        ))}
        {text(high)}
      </div>
    </ChartFrame>
  )
}
