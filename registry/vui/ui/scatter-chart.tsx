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
  niceTicks,
  px,
  useChartWidth,
  widest,
  type ChartBaseProps,
  type ChartColor,
  type ChartFormat
} from '@/registry/vui/lib/chart'
import { useVuiLocale } from '@/registry/vui/lib/locale'
import { chartText } from '@/registry/vui/lib/messages'

export interface ScatterPoint {
  x: number
  y: number
  /** What the point is, in its tooltip and in the table. */
  label?: string
}

export interface ScatterSeries {
  name: string
  points: readonly ScatterPoint[]
  color?: ChartColor
}

export interface ScatterChartProps extends ChartBaseProps {
  /** Up to four groups: each has its own shape as well as its colour. */
  series: readonly ScatterSeries[]
  /** What the two axes measure, with the unit: 'Diện tích (m²)'. */
  xLabel: string
  yLabel: string
  /** How numbers along x are written; `format` is for y. */
  xFormat?: ChartFormat
  /** Height of the drawing in px. */
  height?: number
  /** Width the drawing starts with, in px, until the page measures its place. */
  width?: number
}

/** Two numbers for each thing, to see whether they go together: the size of a house and its price. */
export function ScatterChart({
  title,
  series,
  xLabel,
  yLabel,
  format = 'number',
  xFormat = 'number',
  height = 280,
  width: initialWidth = 480,
  ...props
}: ScatterChartProps) {
  const id = useId()
  const locale = useVuiLocale() ?? 'vi'
  const words = chartText[locale]
  const [ref, width] = useChartWidth(initialWidth)
  const [xs, ys] = [chartFormats(xFormat, locale), chartFormats(format, locale)]
  const drawn = series.map((one) => ({
    ...one,
    points: one.points.filter((p) => finite(p.x) && finite(p.y))
  }))
  const all = drawn.flatMap(({ name, points }) =>
    points.map((p) => ({ ...p, name }))
  )
  const range = (own: number[], count: number) =>
    niceTicks(
      Math.min(...own),
      Math.max(...own),
      count,
      own.every(Number.isInteger)
    )
  const yTicks = range(
    all.map((p) => p.y),
    Math.max(2, Math.floor((height - 60) / 44))
  )
  const left = widest(yTicks.map(ys.tick), 12) + 10
  const plot = {
    w: Math.max(1, width - left - 12),
    h: Math.max(1, height - 24 - 44)
  }
  const xTicks = range(
    all.map((p) => p.x),
    Math.max(2, Math.floor(plot.w / 80))
  )
  const [x0, x1, y0, y1] = [
    xTicks[0],
    xTicks[xTicks.length - 1],
    yTicks[0],
    yTicks[yTicks.length - 1]
  ]
  const x = (v: number) => left + ((v - x0) / (x1 - x0)) * plot.w
  const y = (v: number) => 24 + ((y1 - v) / (y1 - y0)) * plot.h
  const ends = (own: number[], text: (v: number) => string) =>
    `${text(Math.min(...own))} – ${text(Math.max(...own))}`
  return (
    <ChartFrame
      title={title}
      titleId={id}
      autoSummary={
        all.length
          ? words.scatter(
              all.length,
              xLabel,
              ends(
                all.map((p) => p.x),
                xs.value
              ),
              yLabel,
              ends(
                all.map((p) => p.y),
                ys.value
              )
            )
          : ''
      }
      locale={locale}
      empty={!all.length}
      head={[words.heading, xLabel, yLabel]}
      rows={all.map((p, i) => [
        p.label
          ? series.length > 1
            ? `${p.label} (${p.name})`
            : p.label
          : `${p.name} ${i + 1}`,
        xs.value(p.x),
        ys.value(p.y)
      ])}
      {...props}>
      {series.length > 1 && <ChartLegend items={series} />}
      <div className='vui-chart-plot' ref={ref}>
        <ChartSvg titleId={id} w={width} h={height}>
          <text className='vui-chart-label' x={0} y={12}>
            {yLabel}
          </text>
          {yTicks.map((t) => (
            <g key={t}>
              <path
                className='vui-chart-grid'
                d={`M${px(left)} ${px(y(t))}H${px(left + plot.w)}`}
              />
              <text
                className='vui-chart-tick'
                x={px(left - 8)}
                y={px(y(t) + 4)}
                textAnchor='end'>
                {ys.tick(t)}
              </text>
            </g>
          ))}
          {xTicks.map((t, i) => (
            <text
              key={t}
              className='vui-chart-tick'
              x={px(x(t))}
              y={px(24 + plot.h + 18)}
              textAnchor={i === xTicks.length - 1 ? 'end' : 'middle'}>
              {xs.tick(t)}
            </text>
          ))}
          <text
            className='vui-chart-label'
            x={px(left + plot.w)}
            y={height - 6}
            textAnchor='end'>
            {xLabel}
          </text>
          {drawn.map(({ name, points, color }, s) => (
            <g key={s} data-color={colorOf(s, color)}>
              {points.map((p, i) => (
                <g key={i} className='vui-scatter-point'>
                  <title>{`${p.label ?? name}\n${xLabel}: ${xs.value(p.x)}\n${yLabel}: ${ys.value(p.y)}`}</title>
                  {/* 24px to point at, 11px to see */}
                  <circle
                    className='vui-scatter-target'
                    cx={px(x(p.x))}
                    cy={px(y(p.y))}
                    r={12}
                  />
                  <g
                    transform={`translate(${px(x(p.x))} ${px(y(p.y))}) scale(1.4)`}>
                    <ChartSymbol index={s} x={0} y={0} />
                  </g>
                </g>
              ))}
            </g>
          ))}
        </ChartSvg>
      </div>
    </ChartFrame>
  )
}
