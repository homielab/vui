'use client'

import { useId } from 'react'

import {
  ChartFrame,
  ChartLabel,
  ChartLegend,
  ChartSvg,
  chartFormats,
  colorOf,
  finite,
  points,
  px,
  seriesTable,
  useChartWidth,
  wrapText,
  type ChartAxisProps
} from '@/registry/vui/lib/chart'
import { useVuiLocale } from '@/registry/vui/lib/locale'
import { chartText } from '@/registry/vui/lib/messages'

export interface RadarChartProps extends Omit<ChartAxisProps, 'formatTick'> {
  /** The value at the rim, the same for every axis. Default: a little above the highest value. */
  max?: number
  /** Height of the drawing in px. */
  height?: number
}

/** The shape of one to three things over three to eight measures on one scale. To compare amounts exactly, use BarChart. */
export function RadarChart({
  title,
  labels,
  series,
  max,
  height = 300,
  width: initialWidth = 420,
  format = 'number',
  labelHeading,
  ...props
}: RadarChartProps) {
  const id = useId()
  const locale = useVuiLocale() ?? 'vi'
  const words = chartText[locale]
  const [ref, width] = useChartWidth(initialWidth)
  const { value: text } = chartFormats(format, locale)
  const all = points(labels, series)
  const most = max ?? Math.max(...all.map((p) => p.value), 0) * 1.05
  const rim = most > 0 ? most : 1
  const side = Math.min(120, width * 0.26)
  const radius = Math.max(20, Math.min(width / 2 - side, height / 2 - 34))
  const [cx, cy] = [width / 2, height / 2]
  const place = (i: number, share: number) => {
    const turn = (i / labels.length) * 2 * Math.PI - Math.PI / 2
    return [
      cx + Math.cos(turn) * radius * share,
      cy + Math.sin(turn) * radius * share
    ] as const
  }
  const ring = (share: (i: number) => number) =>
    `${labels.map((_, i) => place(i, share(i)).map(px).join(' ')).reduce((path, at, i) => `${path}${i ? 'L' : 'M'}${at}`, '')}Z`
  const share = (v: number | null | undefined) =>
    finite(v) ? Math.min(1, Math.max(0, v / rim)) : 0
  const sorted = [...all].sort((a, b) => a.value - b.value)
  return (
    <ChartFrame
      title={title}
      titleId={id}
      autoSummary={
        all.length
          ? words.extremes(
              sorted[sorted.length - 1],
              text(sorted[sorted.length - 1].value),
              sorted[0],
              text(sorted[0].value)
            )
          : ''
      }
      locale={locale}
      empty={!all.length || labels.length < 3}
      {...seriesTable(labels, series, labelHeading ?? words.heading, text)}
      {...props}>
      {series.length > 1 && <ChartLegend items={series} line />}
      <div className='vui-chart-plot' ref={ref}>
        <ChartSvg titleId={id} w={width} h={height}>
          {[0.25, 0.5, 0.75, 1].map((one) => (
            <path
              key={one}
              className='vui-chart-grid'
              data-zero={one === 1 || undefined}
              d={ring(() => one)}
            />
          ))}
          {labels.map((label, i) => {
            const [x, y] = place(i, 1)
            const [lx, ly] = place(i, 1 + 12 / radius)
            const beside = Math.abs(x - cx) > 2
            const lines = wrapText(label, beside ? side - 14 : width / 2)
            // Above the top point, below the bottom one, centred on the others
            const up =
              ly < cy - radius * 0.9
                ? (lines.length - 1) * 16
                : ly > cy + radius * 0.9
                  ? -10
                  : ((lines.length - 1) * 16) / 2 - 4
            return (
              <g key={i}>
                <path
                  className='vui-chart-grid'
                  d={`M${px(cx)} ${px(cy)}L${px(x)} ${px(y)}`}
                />
                <ChartLabel
                  lines={lines}
                  x={lx}
                  y={ly - up}
                  anchor={beside ? (x > cx ? 'start' : 'end') : 'middle'}
                />
              </g>
            )
          })}
          {series.map(({ name, values, color }, s) => (
            <g key={s} data-color={colorOf(s, color)}>
              <path
                className='vui-radar-area'
                d={ring((i) => share(values[i]))}
              />
              <path
                className='vui-chart-line'
                data-dash={s || undefined}
                d={ring((i) => share(values[i]))}
              />
              {labels.map((label, i) => {
                const [x, y] = place(i, share(values[i]))
                return (
                  finite(values[i]) && (
                    <circle
                      key={i}
                      className='vui-chart-point'
                      cx={px(x)}
                      cy={px(y)}
                      r={3.5}>
                      <title>{`${name}, ${label}: ${text(values[i])}`}</title>
                    </circle>
                  )
                )
              })}
            </g>
          ))}
        </ChartSvg>
      </div>
    </ChartFrame>
  )
}
