'use client'

import { useId } from 'react'

import {
  ChartFrame,
  ChartLabel,
  ChartLegend,
  ChartSvg,
  ChartSymbol,
  chartFormats,
  colorOf,
  finite,
  hint,
  inside,
  niceTicks,
  points,
  px,
  seriesTable,
  textWidth,
  useChartWidth,
  widest,
  wrapText,
  type ChartAxisProps
} from '@/registry/vui/lib/chart'
import { useVuiLocale } from '@/registry/vui/lib/locale'
import { chartText } from '@/registry/vui/lib/messages'

export interface BarChartProps extends ChartAxisProps {
  /** 'horizontal' for long names or many of them: each name gets its own row. */
  orientation?: 'vertical' | 'horizontal'
  /** Writes each value at the end of its bar, where it fits. */
  showValues?: boolean
  /** Height of the drawing in px when vertical; horizontal bars take what their rows need. */
  height?: number
}

const GAP = 2
const LINE = 16

/** Amounts side by side, one bar per label or a group of them (up to eight series), always measured from zero. */
export function BarChart({
  title,
  labels,
  series,
  orientation = 'vertical',
  showValues = false,
  height = 240,
  width: initialWidth = 480,
  format = 'number',
  formatTick,
  labelHeading,
  ...props
}: BarChartProps) {
  const id = useId()
  const locale = useVuiLocale() ?? 'vi'
  const words = chartText[locale]
  const [ref, width] = useChartWidth(initialWidth)
  const { value: text, tick } = chartFormats(format, locale)
  const tickText = formatTick ?? tick

  const all = points(labels, series)
  const values = all.map((p) => p.value)
  const lo = Math.min(0, ...values)
  const hi = Math.max(0, ...values)
  const whole = values.every(Number.isInteger)
  const k = Math.max(1, series.length)
  const many = series.length > 1
  const flat = orientation === 'horizontal'
  // Past the end of a bar: the shape of its series, then its value
  const tail = (many ? 12 : 0) + (showValues ? (flat ? widest(values.map(text), 12) + 6 : 16) : 0)

  let w = width
  let h = height
  let left: number
  let top = 8
  let right = 4
  let bottom: number
  let ticks: number[]
  let names: string[][]
  let step = 1
  let rows: number[] = []
  if (flat) {
    const room = Math.min(width * 0.4, widest(labels) + 2)
    names = labels.map((label) => wrapText(label, room))
    left = Math.max(...names.map((lines) => widest(lines)), 0) + 10
    right = Math.max(tail + 4, 16)
    bottom = 24
    ticks = niceTicks(lo, hi, Math.max(2, Math.floor((width - left - right) / 90)), whole)
    if (lo < 0) left += tail
    rows = names.map((lines) => Math.max(k * 14 + (k - 1) * GAP, lines.length * LINE) + 14)
    h = top + rows.reduce((sum, row) => sum + row, 0) + bottom
  } else {
    top += tail
    ticks = niceTicks(lo, hi, Math.max(2, Math.floor((height - 60) / 44)), whole)
    left = widest(ticks.map(tickText), 12) + 10
    const band = (width - left - right) / Math.max(1, labels.length)
    names = labels.map((label) => wrapText(label, band - 6))
    if (names.some((lines) => widest(lines) > band - 2)) {
      // A word wider than its band: write every second, third… name on one line
      step = Math.ceil((widest(labels) + 10) / band)
      names = labels.map((label) => [label])
    }
    bottom = Math.max(1, ...names.map((lines) => lines.length)) * LINE + 10 + (lo < 0 ? tail : 0)
  }
  const plot = { w: Math.max(1, w - left - right), h: Math.max(1, h - top - bottom) }
  const [from, to] = [ticks[0], ticks[ticks.length - 1]]
  const at = (v: number) => (flat ? left + ((v - from) / (to - from)) * plot.w : top + ((to - v) / (to - from)) * plot.h)
  const zero = at(0)
  const starts = rows.map((_, i) => top + rows.slice(0, i).reduce((sum, row) => sum + row, 0))
  const band = plot.w / Math.max(1, labels.length)

  const high = all.reduce((a, b) => (b.value > a.value ? b : a), all[0])
  const low = all.reduce((a, b) => (b.value < a.value ? b : a), all[0])
  return (
    <ChartFrame
      title={title}
      titleId={id}
      autoSummary={all.length ? words.extremes(high, text(high.value), low, text(low.value)) : ''}
      locale={locale}
      empty={!all.length}
      {...seriesTable(labels, series, labelHeading ?? words.heading, text)}
      {...props}>
      {many && <ChartLegend items={series} />}
      <div className='vui-chart-plot' ref={ref}>
        <ChartSvg titleId={id} w={w} h={h}>
          {ticks.map((t) => (
            <g key={t}>
              <path className='vui-chart-grid' data-zero={t === 0 || undefined} d={flat ? `M${px(at(t))} ${px(top)}V${px(top + plot.h)}` : `M${px(left)} ${px(at(t))}H${px(left + plot.w)}`} />
              {flat ? (
                <text className='vui-chart-tick' x={px(at(t))} y={px(h - 6)} textAnchor='middle'>
                  {tickText(t)}
                </text>
              ) : (
                <text className='vui-chart-tick' x={px(left - 8)} y={px(at(t) + 4)} textAnchor='end'>
                  {tickText(t)}
                </text>
              )}
            </g>
          ))}
          {labels.map((label, i) => {
            const [start, space] = flat ? [starts[i], rows[i]] : [left + i * band, band]
            const thick = flat ? 14 : Math.max(1, Math.min(28, (space * 0.72 - (k - 1) * GAP) / k))
            const first = start + (space - (k * thick + (k - 1) * GAP)) / 2
            return (
              <g key={i} className='vui-chart-hit'>
                <title>{hint(label, i, series, text)}</title>
                <rect
                  className='vui-chart-band'
                  {...(flat
                    ? { x: px(left), y: px(start), width: px(plot.w), height: px(space) }
                    : { x: px(start), y: px(top), width: px(space), height: px(plot.h) })}
                />
                {series.map(({ values: own, color }, s) => {
                  const v = own[i]
                  if (!finite(v)) return null
                  const side = first + s * (thick + GAP)
                  const end = at(v)
                  const away = v < 0 ? -1 : 1
                  const middle = side + thick / 2
                  const written = text(v)
                  const fits = showValues && (flat || textWidth(written, 12) <= (many ? thick + GAP : band))
                  const size = Math.abs(end - zero)
                  const near = Math.min(end, zero)
                  return (
                    <g key={s} data-color={colorOf(s, color)}>
                      <rect
                        className='vui-chart-bar'
                        rx={Math.min(2, size / 2)}
                        {...(flat
                          ? { x: px(near), y: px(side), width: px(size), height: px(thick) }
                          : { x: px(side), y: px(near), width: px(thick), height: px(size) })}
                      />
                      {many && (flat ? <ChartSymbol index={s} x={end + away * 8} y={middle} /> : <ChartSymbol index={s} x={middle} y={end - away * 8} />)}
                      {fits &&
                        (flat ? (
                          <text className='vui-chart-value' x={px(end + away * (many ? 16 : 6))} y={px(middle + 4)} textAnchor={v < 0 ? 'end' : 'start'}>
                            {written}
                          </text>
                        ) : (
                          <text className='vui-chart-value' x={px(middle)} y={px(end - away * (many ? 16 : 6) + (v < 0 ? 8 : 0))} textAnchor='middle'>
                            {written}
                          </text>
                        ))}
                    </g>
                  )
                })}
                {flat ? (
                  <ChartLabel lines={names[i]} x={left - (lo < 0 ? tail : 0) - 10} y={start + space / 2 + 5 - ((names[i].length - 1) * LINE) / 2} anchor='end' />
                ) : (
                  i % step === 0 && (
                    <ChartLabel lines={names[i]} x={step > 1 ? inside(start + space / 2, label, w) : start + space / 2} y={top + plot.h + (lo < 0 ? tail : 0) + 18} />
                  )
                )}
              </g>
            )
          })}
        </ChartSvg>
      </div>
    </ChartFrame>
  )
}
