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
  type ChartAxisProps,
  type ChartSeries
} from '@/registry/vui/lib/chart'
import { useVuiLocale } from '@/registry/vui/lib/locale'
import { chartText } from '@/registry/vui/lib/messages'

export interface BarChartProps extends ChartAxisProps {
  /** 'horizontal' for long names or many of them: each name gets its own row. */
  orientation?: 'vertical' | 'horizontal'
  /** Puts the series of a label on top of each other instead of side by side: parts and their total. Values under zero stack the other way. */
  stacked?: boolean
  /** Writes each value at the end of its bar, where it fits; the total when `stacked`. */
  showValues?: boolean
  /** Height of the drawing in px when vertical; horizontal bars take what their rows need. */
  height?: number
}

const GAP = 2
const LINE = 16

/** What a stack reaches up and down to, and what it adds up to. */
function sumsOf(series: readonly ChartSeries[], index: number) {
  const values = series.map(({ values: own }) => own[index]).filter(finite)
  const up = values.reduce((sum, v) => sum + Math.max(0, v), 0)
  const down = values.reduce((sum, v) => sum + Math.min(0, v), 0)
  // 0.1 + 0.2: the noise after the digits is not part of the total
  const clean = (v: number) => Number(v.toPrecision(12))
  return { some: values.length > 0, up: clean(up), down: clean(down), total: clean(up + down) }
}

function BarValue({ text, end, middle, away, gap, flat }: { text: string; end: number; middle: number; away: 1 | -1; gap: number; flat: boolean }) {
  const at = flat
    ? { x: px(end + away * gap), y: px(middle + 4), textAnchor: away < 0 ? ('end' as const) : ('start' as const) }
    : { x: px(middle), y: px(end - away * gap + (away < 0 ? 8 : 0)), textAnchor: 'middle' as const }
  return (
    <text className='vui-chart-value' {...at}>
      {text}
    </text>
  )
}

/** The parts of one label, from the zero line outwards in the order of the series. */
function Stack({ index, series, at, side, thick, flat }: { index: number; series: readonly ChartSeries[]; at: (value: number) => number; side: number; thick: number; flat: boolean }) {
  const reached = { up: 0, down: 0 }
  const parts = series.map(({ values, color }, s) => {
    const v = values[index]
    if (!finite(v) || v === 0) return null
    const way = v < 0 ? 'down' : 'up'
    const [a, b] = [at(reached[way]), at(reached[way] + v)]
    const outer = reached[way] !== 0
    reached[way] += v
    const size = Math.abs(b - a)
    // A line of ground between two parts; a part too thin for it stays whole
    const cut = outer && size > 3 ? 1 : 0
    const near = Math.min(a, b) + (a < b ? cut : 0)
    const drawn = size - cut
    return { s, color, near, drawn }
  })
  return parts.map(
    (part) =>
      part && (
        <g key={part.s} data-color={colorOf(part.s, part.color)}>
          <rect
            className='vui-chart-bar'
            {...(flat
              ? { x: px(part.near), y: px(side), width: px(part.drawn), height: px(thick) }
              : { x: px(side), y: px(part.near), width: px(thick), height: px(part.drawn) })}
          />
          {part.drawn >= 12 && thick >= 10 && (
            <g data-inside>
              <ChartSymbol index={part.s} x={flat ? part.near + part.drawn / 2 : side + thick / 2} y={flat ? side + thick / 2 : part.near + part.drawn / 2} />
            </g>
          )}
        </g>
      )
  )
}

/** Amounts side by side, one bar per label, a group or a stack of them (up to eight series), always measured from zero. */
export function BarChart({
  title,
  labels,
  series,
  orientation = 'vertical',
  stacked: stack = false,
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
  const many = series.length > 1
  const stacked = stack && many
  const totals = stacked ? labels.map((_, i) => sumsOf(series, i)) : []
  // How far the bars reach
  const values = stacked ? totals.flatMap(({ up, down }) => [up, down]) : all.map((p) => p.value)
  const lo = Math.min(0, ...values)
  const hi = Math.max(0, ...values)
  const whole = values.every(Number.isInteger)
  const k = stacked ? 1 : Math.max(1, series.length)
  const flat = orientation === 'horizontal'
  // Past the end of a bar: the shape of its series, then its value
  const tail = (many && !stacked ? 12 : 0) + (showValues ? (flat ? widest((stacked ? totals.map((t) => t.total) : values).map(text), 12) + 6 : 16) : 0)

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

  const compared = stacked ? labels.flatMap((label, i) => (totals[i].some ? [{ name: words.total, label, value: totals[i].total }] : [])) : all
  const high = compared.reduce((a, b) => (b.value > a.value ? b : a), compared[0])
  const low = compared.reduce((a, b) => (b.value < a.value ? b : a), compared[0])
  // The total is a column of the table and a line of the tooltip, not a bar
  const told = stacked ? [...series, { name: words.total, values: totals.map(({ some, total }) => (some ? total : null)) }] : series
  return (
    <ChartFrame
      title={title}
      titleId={id}
      autoSummary={all.length ? words.extremes(high, text(high.value), low, text(low.value)) : ''}
      locale={locale}
      empty={!all.length}
      {...seriesTable(labels, told, labelHeading ?? words.heading, text)}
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
                <title>{hint(label, i, told, text)}</title>
                <rect
                  className='vui-chart-band'
                  {...(flat
                    ? { x: px(left), y: px(start), width: px(plot.w), height: px(space) }
                    : { x: px(start), y: px(top), width: px(space), height: px(plot.h) })}
                />
                {stacked && <Stack index={i} series={series} at={at} side={first} thick={thick} flat={flat} />}
                {stacked && showValues && totals[i].some && (flat || textWidth(text(totals[i].total), 12) <= band) && (
                  <BarValue text={text(totals[i].total)} end={at(totals[i].total < 0 ? totals[i].down : totals[i].up)} middle={first + thick / 2} away={totals[i].total < 0 ? -1 : 1} gap={6} flat={flat} />
                )}
                {(stacked ? [] : series).map(({ values: own, color }, s) => {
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
                      {fits && <BarValue text={written} end={end} middle={middle} away={away} gap={many ? 16 : 6} flat={flat} />}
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
