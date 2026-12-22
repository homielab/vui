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
  hint,
  inside,
  niceTicks,
  points,
  px,
  seriesTable,
  useChartWidth,
  widest,
  type ChartAxisProps
} from '@/registry/vui/lib/chart'
import { useVuiLocale } from '@/registry/vui/lib/locale'
import { chartText } from '@/registry/vui/lib/messages'

export interface LineChartProps extends ChartAxisProps {
  /** Tints the space between each line and zero; the axis then starts at zero. */
  area?: boolean
  /** Starts the axis at zero; otherwise it covers the data. */
  fromZero?: boolean
  /** Height of the drawing in px. */
  height?: number
}

/** Moves the names at the line ends apart, keeping their order, so none covers another. */
function spread(ends: { y: number; s: number }[], top: number, bottom: number) {
  const sorted = [...ends].sort((a, b) => a.y - b.y)
  sorted.forEach((end, i) => (end.y = Math.max(end.y, i ? sorted[i - 1].y + 16 : top)))
  for (let i = sorted.length - 1; i >= 0; i--) sorted[i].y = Math.min(sorted[i].y, i === sorted.length - 1 ? bottom : sorted[i + 1].y - 16)
  return sorted
}

/** One to four series over time: each line has its own dashes and its name at the end. */
export function LineChart({
  title,
  labels,
  series,
  area = false,
  fromZero = false,
  height = 240,
  width: initialWidth = 480,
  format = 'number',
  formatTick,
  labelHeading,
  ...props
}: LineChartProps) {
  const id = useId()
  const locale = useVuiLocale() ?? 'vi'
  const words = chartText[locale]
  const [ref, width] = useChartWidth(initialWidth)
  const { value: text, tick } = chartFormats(format, locale)
  const tickText = formatTick ?? tick

  const all = points(labels, series)
  const values = all.map((p) => p.value)
  const base = area || fromZero ? [0] : []
  const ticks = niceTicks(Math.min(...values, ...base), Math.max(...values, ...base), Math.max(2, Math.floor((height - 40) / 44)), values.every(Number.isInteger))
  const many = series.length > 1
  // Names at the line ends while they leave the lines enough room, else a legend
  const nameSpace = many ? widest(series.map((s) => s.name)) + 10 : 0
  const direct = many && nameSpace <= width * 0.3
  const left = widest(ticks.map(tickText), 12) + 10
  const right = direct ? nameSpace : 8
  const top = 10
  const plot = { w: Math.max(1, width - left - right), h: Math.max(1, height - top - 28) }
  const [from, to] = [ticks[0], ticks[ticks.length - 1]]
  const y = (v: number) => top + ((to - v) / (to - from)) * plot.h
  const gap = labels.length > 1 ? plot.w / (labels.length - 1) : plot.w
  const x = (i: number) => (labels.length > 1 ? left + i * gap : left + plot.w / 2)
  const step = Math.max(1, Math.ceil((widest(labels) + 12) / gap))

  // Runs of points without a gap between them
  const runs = series.map(({ values: own }) => {
    const out: { i: number; v: number }[][] = []
    labels.forEach((_, i) => {
      const v = own[i]
      if (!finite(v)) return
      const run = out[out.length - 1]
      if (run && run[run.length - 1].i === i - 1) run.push({ i, v })
      else out.push([{ i, v }])
    })
    return out
  })
  const ends = spread(
    runs.flatMap((own, s) => (own.length ? [{ s, y: y(own[own.length - 1].slice(-1)[0].v) }] : [])),
    top,
    top + plot.h
  )
  const summary = series.flatMap(({ name }) => {
    const own = all.filter((p) => p.name === name)
    if (!own.length) return []
    const said = (p: { label: string; value: number }) => `${text(p.value)} (${p.label})`
    const by = [...own].sort((a, b) => a.value - b.value)
    return [words.trend(name, said(own[0]), said(own[own.length - 1]), said(by[0]), said(by[by.length - 1]))]
  })
  return (
    <ChartFrame
      title={title}
      titleId={id}
      autoSummary={summary.join(' ')}
      locale={locale}
      empty={!all.length}
      {...seriesTable(labels, series, labelHeading ?? words.heading, text)}
      {...props}>
      {many && !direct && <ChartLegend items={series} line />}
      <div className='vui-chart-plot' ref={ref}>
        <ChartSvg titleId={id} w={width} h={height}>
          {ticks.map((t) => (
            <g key={t}>
              <path className='vui-chart-grid' data-zero={t === 0 || undefined} d={`M${px(left)} ${px(y(t))}H${px(left + plot.w)}`} />
              <text className='vui-chart-tick' x={px(left - 8)} y={px(y(t) + 4)} textAnchor='end'>
                {tickText(t)}
              </text>
            </g>
          ))}
          {labels.map((label, i) => i % step === 0 && <ChartLabel key={i} lines={[label]} x={inside(x(i), label, width)} y={height - 8} />)}
          {runs.map((own, s) => (
            <g key={s} data-color={colorOf(s, series[s].color)}>
              {own.map((run) => {
                const line = run.map(({ i, v }, n) => `${n ? 'L' : 'M'}${px(x(i))} ${px(y(v))}`).join('')
                return (
                  <g key={run[0].i}>
                    {area && run.length > 1 && <path className='vui-chart-area' d={`${line}V${px(y(0))}H${px(x(run[0].i))}Z`} />}
                    {run.length > 1 ? (
                      <path className='vui-chart-line' data-dash={s || undefined} d={line} />
                    ) : (
                      <circle className='vui-chart-point' cx={px(x(run[0].i))} cy={px(y(run[0].v))} r={4} />
                    )}
                  </g>
                )
              })}
            </g>
          ))}
          {direct &&
            ends.map((end) => (
              <text key={end.s} className='vui-chart-name' x={px(left + plot.w + 8)} y={px(end.y + 4)}>
                {series[end.s].name}
              </text>
            ))}
          {labels.map((label, i) => (
            <g key={i} className='vui-chart-hit'>
              <title>{hint(label, i, series, text)}</title>
              <rect className='vui-chart-target' x={px(x(i) - gap / 2)} y={top} width={px(gap)} height={px(plot.h)} />
              <path className='vui-chart-cursor' d={`M${px(x(i))} ${top}V${px(top + plot.h)}`} />
              {series.map(({ values: own, color }, s) => {
                const v = own[i]
                return finite(v) && <circle key={s} className='vui-chart-dot' data-color={colorOf(s, color)} cx={px(x(i))} cy={px(y(v))} r={4} />
              })}
            </g>
          ))}
        </ChartSvg>
      </div>
    </ChartFrame>
  )
}
