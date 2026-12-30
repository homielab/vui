// The charts: the data table is what was passed in, and odd data (none, one point, negative,
// gaps) still draws. Sizes and wording are left out: they may change.
import { afterEach, expect, test } from 'bun:test'
import type { ReactElement } from 'react'

import { chartFormats, niceTicks, wrapText } from '../../registry/vui/lib/chart'
import { VuiProvider } from '../../registry/vui/lib/locale'
import { chartText } from '../../registry/vui/lib/messages'
import { dinhDangSo, tien } from '../../registry/vui/lib/vi'
import { BarChart } from '../../registry/vui/ui/bar-chart'
import { DonutChart } from '../../registry/vui/ui/donut-chart'
import { LineChart } from '../../registry/vui/ui/line-chart'
import { Sparkline } from '../../registry/vui/ui/sparkline'
import { cleanup, mount } from './dom'

afterEach(cleanup)

const labels = ['Quý một', 'Quý hai', 'Quý ba']
const series = [
  { name: 'Chi trưởng', values: [1200.5, -80, 0] },
  { name: 'Chi thứ', values: [30, null, Number.NaN] }
]
const cells = (host: Element) => [...host.querySelectorAll('table tr')].map((row) => [...row.children].map((cell) => cell.textContent))
/** No coordinate came out as NaN or Infinity. */
const drawn = (host: Element) => {
  expect(host.querySelector('figure svg, .vui-sparkline svg')).toBeTruthy()
  expect(host.innerHTML).not.toMatch(/NaN|Infinity|undefined/)
}

const axisCharts: [string, (props: { labels: string[]; series: { name: string; values: (number | null)[] }[]; showTable?: boolean; format?: 'vnd' }) => ReactElement][] = [
  ['BarChart', (props) => <BarChart title='Lượt xem' {...props} />],
  ['BarChart horizontal', (props) => <BarChart title='Lượt xem' orientation='horizontal' showValues {...props} />],
  ['LineChart', (props) => <LineChart title='Lượt xem' {...props} />],
  ['LineChart area', (props) => <LineChart title='Lượt xem' area {...props} />]
]

for (const [name, chart] of axisCharts) {
  test(`${name}: named, described, and its table is the data passed in`, async () => {
    const host = await mount(chart({ labels, series }))
    drawn(host)
    const svg = host.querySelector('svg[role=img]')!
    expect(document.getElementById(svg.getAttribute('aria-labelledby')!)!.textContent).toBe('Lượt xem')
    expect(document.getElementById(svg.getAttribute('aria-describedby')!)!.textContent).toContain(dinhDangSo(1200.5))
    expect(cells(host)).toEqual([
      [chartText.vi.heading, 'Chi trưởng', 'Chi thứ'],
      ['Quý một', dinhDangSo(1200.5), '30'],
      ['Quý hai', dinhDangSo(-80), '–'],
      ['Quý ba', '0', '–']
    ])
    // Hidden from sight until asked for
    expect(host.querySelector('.vui-sr-only table')).toBeTruthy()
    await cleanup()
    const shown = await mount(chart({ labels, series, showTable: true, format: 'vnd' }))
    expect(shown.querySelector('.vui-sr-only table')).toBeNull()
    expect(cells(shown)[1][2]).toBe(tien(30))
  })

  test(`${name}: no data, one point, only negative or equal values`, async () => {
    for (const empty of [{ labels: [], series: [] }, { labels, series: [] }, { labels, series: [{ name: 'A', values: [null, Number.NaN, null] }] }]) {
      const host = await mount(chart(empty))
      expect(host.querySelector('svg, table')).toBeNull()
      expect(host.querySelector('figure')!.textContent).toContain(chartText.vi.empty)
      await cleanup()
    }
    for (const values of [[5], [0], [-5], [-3, -9, -1], [7, 7, 7]]) {
      const host = await mount(chart({ labels: labels.slice(0, values.length), series: [{ name: 'A', values }] }))
      drawn(host)
      expect(cells(host)).toHaveLength(values.length + 1)
      for (const rect of host.querySelectorAll('rect')) expect(Number(rect.getAttribute('width'))).toBeGreaterThanOrEqual(0)
      await cleanup()
    }
  })
}

test('LineChart breaks the line at a gap and keeps a lone point', async () => {
  const host = await mount(<LineChart title='Khách' labels={['1', '2', '3', '4', '5']} series={[{ name: 'Khách', values: [1, 2, null, 4, null] }]} />)
  expect(host.querySelectorAll('.vui-chart-line')).toHaveLength(1)
  expect(host.querySelectorAll('.vui-chart-point')).toHaveLength(1)
})

test('a series is told by more than its colour', async () => {
  const three = ['A', 'B', 'C'].map((name) => ({ name, values: [1, 2, 3] }))
  const bars = await mount(<BarChart title='x' labels={labels} series={three} />)
  expect(new Set([...bars.querySelectorAll('.vui-chart-legend path')].map((path) => path.getAttribute('d'))).size).toBe(3)
  await cleanup()
  const lines = await mount(<LineChart title='x' labels={labels} series={three} />)
  expect(new Set([...lines.querySelectorAll('.vui-chart-svg .vui-chart-line')].map((path) => path.getAttribute('data-dash'))).size).toBe(3)
})

test('DonutChart: every part is in the table, small ones fold into one slice, negatives get none', async () => {
  const items = Array.from({ length: 11 }, (_, i) => ({ name: `Khoản ${i + 1}`, value: 11 - i }))
  const host = await mount(<DonutChart title='Chi phí' items={items} />)
  drawn(host)
  expect(host.querySelectorAll('.vui-chart-slice')).toHaveLength(8)
  expect(cells(host).slice(1).map((row) => row[0])).toEqual(items.map((item) => item.name))
  await cleanup()
  const odd = await mount(<DonutChart title='Chi phí' items={[{ name: 'A', value: 3 }, { name: 'B', value: -2 }, { name: 'C', value: 0 }]} />)
  drawn(odd)
  expect(odd.querySelectorAll('.vui-chart-slice')).toHaveLength(1)
  expect(cells(odd).slice(1).map((row) => row.at(-1))).toEqual(['100%', '0%', '0%'])
  await cleanup()
  const none = await mount(<DonutChart title='Chi phí' items={[]} />)
  expect(none.querySelector('svg')).toBeNull()
})

test('Sparkline reads its label and numbers; decorative ones are skipped; odd data draws', async () => {
  const host = await mount(<Sparkline label='Lượt xem' values={[1, null, 1234.5]} />)
  drawn(host)
  expect(host.querySelector('.vui-sr-only')!.textContent).toContain('Lượt xem')
  expect(host.querySelector('.vui-sr-only')!.textContent).toContain(dinhDangSo(1234.5))
  await cleanup()
  const quiet = await mount(<Sparkline label='Lượt xem' values={[1, 2]} decorative />)
  expect(quiet.querySelector('.vui-sparkline')!.getAttribute('aria-hidden')).toBe('true')
  await cleanup()
  for (const values of [[], [null], [5], [-4, -4], [Number.NaN, 2]]) {
    drawn(await mount(<Sparkline label='Lượt xem' values={values} />))
    await cleanup()
  }
})

test('in English the charts carry no Vietnamese of their own', async () => {
  const host = await mount(
    <VuiProvider locale='en'>
      <BarChart title='Views' labels={['Q1']} series={[{ name: 'A', values: [1234.5] }]} />
      <LineChart title='Views' labels={['Q1']} series={[]} />
      <DonutChart title='Cost' format='vnd' items={Array.from({ length: 9 }, (_, i) => ({ name: `P${i}`, value: 1_000_000 }))} />
      <Sparkline label='Views' values={[1, 2]} />
    </VuiProvider>
  )
  expect(host.textContent!.replaceAll('₫', '')).not.toMatch(/[^\u0000-\u024f\u2010-\u2027]|[ăâđêôơưĂÂĐÊÔƠƯàáãèéìíòóõùúý]/)
  expect(cells(host)[1][1]).toBe('1,234.5')
})

test('ticks are round, cover the data and stay whole for whole numbers', () => {
  for (const [lo, hi] of [[0, 0], [0, 7], [-13, 41], [16.4, 29.4], [-9, -1], [5, 5], [0, 18_200_000]]) {
    const ticks = niceTicks(lo, hi, 4)
    expect(ticks[0]).toBeLessThanOrEqual(lo)
    expect(ticks.at(-1)!).toBeGreaterThanOrEqual(hi)
    expect(ticks.length).toBeGreaterThan(1)
    expect(ticks.length).toBeLessThan(9)
  }
  expect(niceTicks(0, 2, 4, true).every(Number.isInteger)).toBe(true)
})

test('labels break between words and keep every word; đồng is short on the axis only', () => {
  expect(wrapText('Xóm Bãi ngoài đê Nghĩa Hưng', 60).join(' ')).toBe('Xóm Bãi ngoài đê Nghĩa Hưng')
  const { value, tick } = chartFormats('vnd', 'vi')
  expect(value(12_500_000)).toBe(tien(12_500_000))
  expect(tick(12_500_000).length).toBeLessThan(value(12_500_000).length)
})

for (const orientation of ['vertical', 'horizontal'] as const) {
  test(`BarChart stacked, ${orientation}: parts add up from the zero line, and the table has the total`, async () => {
    const stack = [
      { name: 'A', values: [10, 30, null] },
      { name: 'B', values: [20, -10, null] },
      { name: 'C', values: [0.1, 0, 0.2] }
    ]
    const host = await mount(<BarChart title='Chi phí' orientation={orientation} stacked showValues labels={labels} series={stack} />)
    drawn(host)
    expect(cells(host)).toEqual([
      [chartText.vi.heading, 'A', 'B', 'C', chartText.vi.total],
      ['Quý một', '10', '20', '0,1', '30,1'],
      ['Quý hai', '30', '-10', '0', '20'],
      ['Quý ba', '–', '–', '0,2', '0,2']
    ])
    expect([...host.querySelectorAll('.vui-chart-value')].map((el) => el.textContent)).toEqual(['30,1', '20', '0,2'])
    const [start, length] = orientation === 'vertical' ? ['y', 'height'] : ['x', 'width']
    const bars = (i: number) =>
      [...host.querySelectorAll('.vui-chart-hit')[i]!.querySelectorAll('.vui-chart-bar')].map((el) => {
        const at = Number(el.getAttribute(start))
        return [at, at + Number(el.getAttribute(length))] as const
      })
    // One label: no part covers another, and twice the value is about twice as long
    const [a, b] = bars(0)
    expect(orientation === 'vertical' ? b![1] <= a![0] : a![1] <= b![0]).toBe(true)
    expect((b![1] - b![0]) / (a![1] - a![0])).toBeCloseTo(2, 0)
    // A value under zero goes to the other side of the line
    const [up, down] = bars(1)
    expect(orientation === 'vertical' ? up![1] <= down![0] + 0.2 : down![1] <= up![0] + 0.2).toBe(true)
  })
}

test('BarChart stacked: one series, and none, draw as without it', async () => {
  const one = await mount(<BarChart title='A' stacked labels={labels} series={[{ name: 'A', values: [1, 2, 3] }]} />)
  expect(cells(one)[0]).toEqual([chartText.vi.heading, 'A'])
  await cleanup()
  const none = await mount(<BarChart title='A' stacked labels={labels} series={[{ name: 'A', values: [null] }, { name: 'B', values: [] }]} />)
  expect(none.textContent).toContain(chartText.vi.empty)
})
