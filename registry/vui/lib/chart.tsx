'use client'

// What the charts share: scales, text fitting, number formats, and the frame around the drawing
// (title, legend, summary, data table). No chart library: a chart is one SVG on the chart tokens.
import { useCallback, useState, type ComponentProps, type CSSProperties, type ReactNode } from 'react'

import type { VuiLocale } from '@/registry/vui/lib/locale'
import { chartText } from '@/registry/vui/lib/messages'
import { dinhDangSo, tien } from '@/registry/vui/lib/vi'
import { cx } from '@/registry/vui/lib/vui'
import { Table } from '@/registry/vui/ui/table'

/** A chart token: 1 to 8 for series, 'seq-1' to 'seq-5' for one quantity from low to high. */
export type ChartColor = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 'seq-1' | 'seq-2' | 'seq-3' | 'seq-4' | 'seq-5'

export interface ChartSeries {
  name: string
  /** One value per label; null leaves a gap. */
  values: readonly (number | null)[]
  /** Defaults to the series' place: the first takes chart-1, the second chart-2… */
  color?: ChartColor
}

/** 'number' → 1.234,5; 'vnd' → 1.234.500 ₫ (short on the axis: "1,2 tr"); or your own function. */
export type ChartFormat = 'number' | 'vnd' | ((value: number) => string)

export interface ChartBaseProps extends Omit<ComponentProps<'figure'>, 'title' | 'children'> {
  /** The name of the chart: what is measured, where, when. */
  title: ReactNode
  /** One or two sentences on what the chart shows, under the title. Without it a summary for screen readers is made from the data. */
  summary?: ReactNode
  /** Shows the data table under the chart; otherwise only screen readers get it. */
  showTable?: boolean
  /** How values are written: 'number' (1.234,5), 'vnd' (1.234.500 ₫, shorter on the axis) or your own function. */
  format?: ChartFormat
}

export interface ChartAxisProps extends ChartBaseProps {
  /** The categories or points in time, in order. */
  labels: readonly string[]
  /** The rows of numbers: { name, values, color? }, one value per label; null leaves a gap. */
  series: readonly ChartSeries[]
  /** Width the drawing starts with, in px, until the page measures its place: for server rendering and copied SVG. */
  width?: number
  /** Numbers on the axis; defaults to `format`, shortened for 'vnd'. */
  formatTick?: (value: number) => string
  /** The heading of the first table column: "Quý", "Tháng". */
  labelHeading?: string
}

/** The value when there is one to draw. */
export const finite = (value: number | null | undefined): value is number => typeof value === 'number' && Number.isFinite(value)

export function chartFormats(format: ChartFormat, locale: VuiLocale) {
  if (typeof format === 'function') return { value: format, tick: format }
  const number = locale === 'en' ? (v: number, digits = 3) => new Intl.NumberFormat('en-US', { maximumFractionDigits: digits }).format(v) : dinhDangSo
  if (format === 'number') return { value: (v: number) => number(v), tick: (v: number) => number(v) }
  const units = chartText[locale].units
  return {
    value: (v: number) => (locale === 'en' ? `${number(v, 0)}\u00a0₫` : tien(v)),
    tick: (v: number) => {
      const unit = units.find(([size]) => Math.abs(v) >= size)
      return unit ? `${number(v / unit[0], 1)}${unit[1]}` : number(v)
    }
  }
}

/** Round numbers that cover lo to hi in about `count` steps. */
export function niceTicks(lo: number, hi: number, count: number, whole = false) {
  if (lo === hi) {
    if (lo === 0) hi = 1
    else [lo, hi] = [Math.min(lo, 0), Math.max(hi, 0)]
  }
  const raw = (hi - lo) / Math.max(1, count)
  const power = 10 ** Math.floor(Math.log10(raw))
  let step = [1, 2, 2.5, 5, 10].map((m) => m * power).find((s) => s >= raw * 0.999) ?? raw
  if (whole) step = Math.max(1, Math.ceil(step))
  const ticks: number[] = []
  for (let i = Math.floor(lo / step + 1e-9); i <= Math.ceil(hi / step - 1e-9); i++) ticks.push(Number((i * step).toPrecision(12)))
  return ticks
}

/** About how wide a text is drawn; a little generous, so nothing is cut. Known without a page, so a server draws the same. */
export function textWidth(text: string, size = 13) {
  let em = 0
  for (const char of text.normalize('NFC')) em += /[\s.,:;'|ijlIt()-]/.test(char) ? 0.34 : /[mwMW%₫@]/.test(char) ? 0.9 : /\p{Lu}/u.test(char) ? 0.74 : 0.62
  return em * size
}

export const widest = (texts: readonly string[], size = 13) => Math.max(0, ...texts.map((text) => textWidth(text, size)))

/** Breaks a text between words so each line fits; a word wider than the space keeps its line. */
export function wrapText(text: string, width: number) {
  const lines: string[] = []
  for (const word of text.split(/\s+/)) {
    const joined = lines.length ? `${lines[lines.length - 1]} ${word}` : word
    if (lines.length && textWidth(joined) <= width) lines[lines.length - 1] = joined
    else lines.push(word)
  }
  return lines
}

/** Keeps a centred text inside 0…width. */
export const inside = (x: number, text: string, width: number) => {
  const half = textWidth(text) / 2
  return Math.max(half, Math.min(width - half, x))
}

/** Round for the markup: a tenth of a pixel is enough. */
export const px = (value: number) => Math.round(value * 10) / 10

/** The width of the frame, so text keeps its size at every width. Until it is measured the drawing scales. */
export function useChartWidth(initial: number) {
  const [width, setWidth] = useState(initial)
  const ref = useCallback((node: HTMLElement | null) => {
    if (!node || typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(([entry]) => {
      const next = Math.round(entry.contentRect.width)
      if (next > 0) setWidth(Math.max(200, next))
    })
    observer.observe(node)
    return () => observer.disconnect()
  }, [])
  return [ref, width] as const
}

// Eight shapes around 0,0, about 8px across: a series is told by its shape as well as its colour
const SYMBOLS = [
  'M-3.5 0a3.5 3.5 0 1 0 7 0a3.5 3.5 0 1 0-7 0z',
  'M-3.2-3.2h6.4v6.4h-6.4z',
  'M0-4 4 3.2h-8z',
  'M0-4.4 4.4 0 0 4.4-4.4 0z',
  'M0 4-4-3.2h8z',
  'M-1.3-4h2.6v2.7h2.7v2.6h-2.7v2.7h-2.6v-2.7h-2.7v-2.6h2.7z',
  'M-4-2.2-2.2-4 0-1.8 2.2-4 4-2.2 1.8 0 4 2.2 2.2 4 0 1.8-2.2 4-4 2.2-1.8 0z',
  'M-4 0a4 4 0 1 0 8 0a4 4 0 1 0-8 0zM-1.8 0a1.8 1.8 0 1 1 3.6 0a1.8 1.8 0 1 1-3.6 0z'
]

export function ChartSymbol({ index, x, y }: { index: number; x: number; y: number }) {
  return <path className='vui-chart-symbol' d={SYMBOLS[Math.min(index, 7)]} transform={`translate(${px(x)} ${px(y)})`} fillRule='evenodd' />
}

export const colorOf = (index: number, color?: ChartColor) => color ?? Math.min(index + 1, 8)

export interface ChartLegendItem {
  name: string
  color?: ChartColor
  /** After the name, e.g. the share of a slice. */
  value?: string
}

/** The names beside their marks. Hidden from screen readers: the table says the same. */
export function ChartLegend({ items, line }: { items: readonly ChartLegendItem[]; line?: boolean }) {
  return (
    <ul className='vui-chart-legend' aria-hidden='true'>
      {items.map((item, i) => (
        <li key={i}>
          <svg className='vui-chart-key' data-color={colorOf(i, item.color)} width={line ? 24 : 10} height={10} viewBox={line ? '-12 -5 24 10' : '-5 -5 10 10'}>
            {line ? <path className='vui-chart-line' data-dash={i || undefined} d='M-11 0H11' /> : <ChartSymbol index={i} x={0} y={0} />}
          </svg>
          {item.name}
          {item.value && <strong>{item.value}</strong>}
        </li>
      ))}
    </ul>
  )
}

export interface ChartFrameProps extends Omit<ComponentProps<'figure'>, 'title'> {
  title: ReactNode
  titleId: string
  summary?: ReactNode
  /** Read out when there is no `summary`. */
  autoSummary: string
  showTable?: boolean
  locale: VuiLocale
  head: readonly string[]
  rows: readonly (readonly string[])[]
  empty: boolean
}

/** Title, summary, the drawing, then the data as a table; or a line that says there is no data. */
export function ChartFrame({ title, titleId, summary, autoSummary, showTable, locale, head, rows, empty, className, children, ...props }: ChartFrameProps) {
  const table = (
    <>
      <thead>
        <tr>
          {head.map((cell, i) => (
            <th key={i} scope='col' data-align={i ? 'end' : undefined}>
              {cell}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map(([name, ...cells], i) => (
          <tr key={i}>
            <th scope='row'>{name}</th>
            {cells.map((cell, j) => (
              <td key={j} data-align='end'>
                {cell}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </>
  )
  return (
    <figure className={cx('vui-chart', className)} {...props}>
      <figcaption>
        <span className='vui-chart-title' id={titleId}>
          {title}
        </span>
        {summary ? (
          <span className='vui-chart-summary' id={`${titleId}-s`}>
            {summary}
          </span>
        ) : (
          !empty && (
            <span className='vui-sr-only' id={`${titleId}-s`}>
              {autoSummary}
            </span>
          )
        )}
      </figcaption>
      {empty ? <p className='vui-chart-empty'>{chartText[locale].empty}</p> : children}
      {!empty &&
        (showTable ? (
          <Table density='compact' aria-labelledby={titleId} label={chartText[locale].table}>
            {table}
          </Table>
        ) : (
          <div className='vui-sr-only'>
            <table aria-labelledby={titleId}>{table}</table>
          </div>
        ))}
    </figure>
  )
}

export interface ChartSvgProps extends ComponentProps<'svg'> {
  titleId: string
  w: number
  h: number
}

/** The drawing: one image named by the title and described by the summary. */
export function ChartSvg({ titleId, w, h, ...props }: ChartSvgProps) {
  return (
    <svg
      className='vui-chart-svg'
      role='img'
      aria-labelledby={titleId}
      aria-describedby={`${titleId}-s`}
      width={px(w)}
      height={px(h)}
      viewBox={`0 0 ${px(w)} ${px(h)}`}
      {...props}
    />
  )
}

/** Every value of every series that can be drawn, with its place. */
export function points(labels: readonly string[], series: readonly ChartSeries[]) {
  return series.flatMap(({ name, values }) => labels.flatMap((label, i) => (finite(values[i]) ? [{ name, label, value: values[i] as number }] : [])))
}

/** The table of a chart with labels and series: a row per label, a column per series. */
export function seriesTable(labels: readonly string[], series: readonly ChartSeries[], heading: string, format: (value: number) => string) {
  return {
    head: [heading, ...series.map((s) => s.name)],
    rows: labels.map((label, i) => [label, ...series.map(({ values }) => (finite(values[i]) ? format(values[i] as number) : '–'))])
  }
}

/** The native tooltip of one label: its name, then a line per series. */
export const hint = (label: string, i: number, series: readonly ChartSeries[], format: (value: number) => string) =>
  [label, ...series.flatMap(({ name, values }) => (finite(values[i]) ? [`${name}: ${format(values[i] as number)}`] : []))].join('\n')

/** A label under or beside its mark, broken over lines. */
export function ChartLabel({ lines, x, y, anchor = 'middle', style }: { lines: readonly string[]; x: number; y: number; anchor?: 'start' | 'middle' | 'end'; style?: CSSProperties }) {
  return (
    <text className='vui-chart-label' x={px(x)} y={px(y)} textAnchor={anchor} style={style}>
      {lines.length === 1
        ? lines[0]
        : lines.map((line, i) => (
            <tspan key={i} x={px(x)} dy={i ? 16 : 0}>
              {line}
            </tspan>
          ))}
    </text>
  )
}
