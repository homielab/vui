// Choosing from trees and lists, mentioning people, events on a calendar, and the grid, scatter and radar charts.
import { afterEach, expect, test } from 'bun:test'
import { act, useState } from 'react'

import { VuiProvider } from '../../registry/vui/lib/locale'
import { AnimatedNumber } from '../../registry/vui/ui/animated-number'
import {
  EventCalendar,
  type CalendarEvent
} from '../../registry/vui/ui/event-calendar'
import { Heatmap } from '../../registry/vui/ui/heatmap'
import { MentionInput, mentionsIn } from '../../registry/vui/ui/mention-input'
import { RadarChart } from '../../registry/vui/ui/radar-chart'
import { ScatterChart } from '../../registry/vui/ui/scatter-chart'
import { TransferList } from '../../registry/vui/ui/transfer-list'
import { TreeSelect } from '../../registry/vui/ui/tree-select'
import { cleanup, click, focus, mount, press, type, until } from './dom'

afterEach(cleanup)

const sent = (host: ParentNode) =>
  [...new FormData(host.querySelector('form')!).entries()].map(
    ([name, value]) => `${name}=${value}`
  )
const button = (name: string, root: ParentNode = document) =>
  [...root.querySelectorAll<HTMLElement>('button')].find(
    (el) => (el.getAttribute('aria-label') ?? el.textContent) === name
  )!
const row = (name: string) =>
  [...document.querySelectorAll<HTMLElement>('.vui-tree-row')].find(
    (el) => el.textContent === name
  )!

const places = [
  {
    id: 'bac',
    label: 'Miền Bắc',
    children: [
      { id: 'hn', label: 'Hà Nội' },
      { id: 'pt', label: 'Phú Thọ' }
    ]
  },
  { id: 'nam', label: 'Miền Nam', children: [{ id: 'ct', label: 'Cần Thơ' }] }
]

test('TreeSelect: opens at the chosen item, a leaf closes it, the form gets the id', async () => {
  const host = await mount(
    <form>
      <TreeSelect
        label='Nơi ở'
        name='noi'
        items={places}
        defaultValue={['pt']}
      />
    </form>
  )
  const field = host.querySelector<HTMLElement>('.vui-tree-select')!
  expect(field.textContent).toContain('Phú Thọ')
  await click(field)
  await until(() => row('Phú Thọ'), 'the branch of the chosen item')
  expect(document.querySelector('[aria-selected=true]')!.textContent).toBe(
    'Phú Thọ'
  )
  await click(row('Hà Nội'))
  expect(sent(host)).toEqual(['noi=hn'])
  await until(
    () => !document.querySelector('[role=tree]'),
    'the popover to close'
  )
  await act(async () => host.querySelector('form')!.reset())
  expect(sent(host)).toEqual(['noi=pt'])
})

test('TreeSelect: several, a search without marks, and a form that will not go without one', async () => {
  const host = await mount(
    <form>
      <TreeSelect
        label='Nơi ở'
        name='noi'
        items={places}
        multiple
        searchable
        required
      />
    </form>
  )
  let valid = true
  await act(
    async () => void (valid = host.querySelector('form')!.reportValidity())
  )
  expect([
    valid,
    host.querySelector('[role=alert]')!.textContent,
    document.activeElement?.className.includes('vui-tree-select')
  ]).toEqual([false, 'Chọn ít nhất một mục.', true])
  await click(host.querySelector('.vui-tree-select')!)
  const search = await until(
    () => document.querySelector<HTMLInputElement>('input[type=search]'),
    'the search box'
  )
  await type(search, 'can tho')
  expect(
    [...document.querySelectorAll('.vui-tree-row')].map((el) => el.textContent)
  ).toEqual(['Miền Nam', 'Cần Thơ'])
  await click(row('Cần Thơ'))
  await type(search, 'phu')
  await click(row('Phú Thọ'))
  await type(search, 'zzz')
  expect(document.querySelector('.vui-tree-select-empty')!.textContent).toBe(
    'Không tìm thấy mục nào'
  )
  expect(sent(host)).toEqual(['noi=ct', 'noi=pt'])
  expect(host.querySelector('[role=alert]')).toBeNull()
})

test('TransferList: ticks move to the other side and back, in the order added; the button keeps focus', async () => {
  const host = await mount(
    <form>
      <TransferList
        label='Cột in ra'
        name='cot'
        items={['Tên', 'Tuổi', 'Quê'].map((label) => ({ value: label, label }))}
        defaultValue={['Quê']}
      />
    </form>
  )
  const box = (label: string) =>
    [...host.querySelectorAll<HTMLInputElement>('input[type=checkbox]')].find(
      (el) => el.labels![0].textContent!.includes(label)
    )!
  const add = button('Thêm')
  await click(add)
  expect(sent(host)).toEqual(['cot=Quê'])
  await click(box('Tên'))
  await click(add)
  expect([sent(host), document.activeElement === add]).toEqual([
    ['cot=Quê', 'cot=Tên'],
    true
  ])
  expect(host.querySelector('[role=status]')!.textContent).toBe(
    'Đã chuyển 1 mục sang: Đã chọn'
  )
  await click(box('Quê'))
  await click(button('Bỏ ra'))
  expect(sent(host)).toEqual(['cot=Tên'])
})

const people = [
  { id: '1', name: 'Minh' },
  { id: '2', name: 'Minh Anh' },
  { id: '3', name: 'Trần Đức Bình', detail: 'Trưởng họ' }
]

test('mentionsIn: the longest name, once, and not part of an address or a longer word', () => {
  const ids = (text: string) => mentionsIn(text, people).map(({ id }) => id)
  expect(ids('Nhờ @Minh Anh và @Trần Đức Bình, @Minh Anh nhé')).toEqual([
    '2',
    '3'
  ])
  expect(ids('@Minhh a@b.vn')).toEqual([])
  expect(ids('@Trần Đức Bình'.normalize('NFD'))).toEqual(['3'])
})

test('MentionInput: letters without marks find a name with spaces, Enter puts it in, Esc leaves the text alone', async () => {
  const picked: string[] = []
  const host = await mount(
    <MentionInput
      label='Lời nhắn'
      people={people}
      onMention={({ id }) => picked.push(id)}
    />
  )
  const area = host.querySelector('textarea')!
  const write = async (text: string) => {
    await type(area, text)
    await act(async () => {
      area.setSelectionRange(text.length, text.length)
      area.dispatchEvent(new Event('select', { bubbles: true }))
    })
  }
  const options = () =>
    [...host.querySelectorAll('[role=option]')].map(
      (el) => el.firstChild!.textContent
    )
  await write('Nhờ @tran duc')
  expect(options()).toEqual(['Trần Đức Bình'])
  expect(
    document
      .getElementById(area.getAttribute('aria-activedescendant')!)!
      .getAttribute('aria-selected')
  ).toBe('true')
  await press('Enter')
  expect([area.value, picked, options()]).toEqual([
    'Nhờ @Trần Đức Bình ',
    ['3'],
    []
  ])
  await write('gửi a@min')
  expect(options()).toEqual([])
  await write('@min')
  expect(options()).toEqual(['Minh', 'Minh Anh'])
  await press('ArrowDown')
  await press('Escape')
  expect([area.value, options()]).toEqual(['@min', []])
  await write('@min @minh')
  await press('ArrowDown')
  await press('Tab')
  expect(area.value).toBe('@min @Minh Anh ')
})

const at = (day: number, hour: number, minute = 0) =>
  new Date(2026, 1, day, hour, minute)
const events: CalendarEvent[] = [
  {
    id: 'a',
    title: 'Họp họ',
    start: at(17, 8),
    end: at(17, 10),
    tone: 'highlight'
  },
  { id: 'b', title: 'Khám răng', start: at(17, 9), end: at(17, 9, 30) },
  {
    id: 'c',
    title: 'Nghỉ Tết',
    start: at(16, 0),
    end: at(18, 0),
    allDay: true
  },
  { id: 'd', title: 'Ăn tối', start: at(17, 18), end: at(18, 0) }
]

test('EventCalendar, month: each day has its events, the rest behind a button; lunar dates and holidays are said', async () => {
  const pressed: string[] = []
  const host = await mount(
    <EventCalendar
      events={events}
      defaultDate={at(1, 0)}
      lunar
      onEventClick={({ id }) => pressed.push(id)}
    />
  )
  const cell = (day: number) =>
    [...host.querySelectorAll('td:not([data-outside])')].find(
      (td) =>
        td.querySelector('.vui-events-number')!.textContent === String(day)
    )!
  expect(cell(17).textContent).toContain('17 tháng 2')
  expect(cell(17).textContent).toContain('Tết Nguyên đán, âm lịch 1 tháng 1')
  expect(
    [...cell(17).querySelectorAll('.vui-event-title')].map(
      (el) => el.textContent
    )
  ).toEqual(['Nghỉ Tết', 'Họp họ'])
  // Dinner ends at midnight: it is not on the 18th
  expect(
    [...cell(18).querySelectorAll('.vui-event-title')].map(
      (el) => el.textContent
    )
  ).toEqual(['Nghỉ Tết'])
  expect(cell(19).hasAttribute('data-empty')).toBe(true)
  await click(button('Thêm 2 việc', cell(17)))
  const all = await until(
    () => document.querySelector('.vui-events-all'),
    'the whole day'
  )
  await click(all.querySelectorAll('button')[2])
  expect(pressed).toEqual(['b'])
})

test('EventCalendar, week: hours widen for an early event, overlapping ones stand side by side; the buttons move', async () => {
  const seen: Date[] = []
  const host = await mount(
    <EventCalendar
      events={[...events, { id: 'e', title: 'Chợ sớm', start: at(19, 5) }]}
      defaultDate={at(17, 0)}
      defaultView='week'
      onDateChange={(date) => seen.push(date)}
    />
  )
  expect(host.querySelector('.vui-events-times')!.firstChild!.textContent).toBe(
    '05:00'
  )
  const lanes = [
    ...host.querySelectorAll<HTMLElement>('.vui-events-hours .vui-event')
  ].map((el) => [
    el.querySelector('.vui-event-title')!.textContent,
    el.style.getPropertyValue('--vui-event-lane'),
    el.style.getPropertyValue('--vui-event-lanes')
  ])
  expect(lanes).toEqual([
    ['Họp họ', '0', '2'],
    ['Khám răng', '1', '2'],
    ['Ăn tối', '0', '1'],
    ['Chợ sớm', '0', '1']
  ])
  await click(button('Sau'))
  expect(seen[0].getDate()).toBe(24)
  await click(button('Tháng'))
  expect(host.querySelector('.vui-events-month')).toBeTruthy()
  await click(button('Tháng'))
  expect(host.querySelector('.vui-events-month')).toBeTruthy()
  await click(button('Trước'))
  expect(host.querySelector('.vui-events-title')!.textContent).toContain('1')
})

test('charts: every number is in the table, gaps are gaps, no data says so', async () => {
  const host = await mount(
    <>
      <Heatmap
        title='Lượt khám'
        labels={['8h', '9h']}
        series={[
          { name: 'T2', values: [4, 12] },
          { name: 'T3', values: [null, 8] }
        ]}
      />
      <ScatterChart
        title='Giá nhà'
        xLabel='Diện tích (m²)'
        yLabel='Giá (tỷ)'
        series={[
          {
            name: 'Hà Nội',
            points: [
              { x: 40, y: 3.2, label: 'Nhà A' },
              { x: 80, y: 6 }
            ]
          }
        ]}
      />
      <RadarChart
        title='Tay nghề'
        labels={['Nấu', 'Bày', 'Nhanh']}
        max={10}
        series={[{ name: 'Lan', values: [8, 6, 9] }]}
      />
      <RadarChart title='Trống' labels={['a', 'b', 'c']} series={[]} />
    </>
  )
  const table = (i: number) =>
    [...host.querySelectorAll('table')[i].querySelectorAll('tbody tr')].map(
      (tr) => [...tr.children].map((cell) => cell.textContent).join(' ')
    )
  expect(table(0)).toEqual(['8h 4 –', '9h 12 8'])
  expect(table(1)).toEqual(['Nhà A 40 3,2', 'Hà Nội 2 80 6'])
  expect(table(2)).toEqual(['Nấu 8', 'Bày 6', 'Nhanh 9'])
  expect([
    host.querySelectorAll('.vui-heatmap-none').length,
    host.querySelectorAll('.vui-scatter-point').length
  ]).toEqual([1, 2])
  expect(host.querySelector('[data-level="1"] title')!.textContent).toBe(
    'T2, 8h: 4'
  )
  expect(host.querySelector('.vui-chart-empty')).toBeTruthy()
  expect(host.innerHTML).not.toContain('NaN')
})

test('their own words in English', async () => {
  const host = await mount(
    <VuiProvider locale='en'>
      <TreeSelect label='Place' items={[{ id: 'a', label: 'Here' }]} />
      <TransferList label='Columns' items={[]} />
      <MentionInput label='Message' people={[{ id: '1', name: 'An' }]} />
      <EventCalendar events={[]} defaultDate={at(17, 0)} lunar />
      <Heatmap
        title='Visits'
        labels={['8']}
        series={[{ name: 'Mon', values: [1] }]}
      />
      <ScatterChart
        title='Homes'
        xLabel='Size'
        yLabel='Price'
        series={[
          {
            name: 'City',
            points: [
              { x: 1, y: 2 },
              { x: 2, y: 3 }
            ]
          }
        ]}
      />
      <RadarChart
        title='Skills'
        labels={['a', 'b', 'c']}
        series={[{ name: 'Me', values: [1, 2, 3] }]}
      />
    </VuiProvider>
  )
  const text = host.textContent!
  for (const words of [
    'Choose…',
    'Not chosen',
    'Today',
    'February 2026',
    'Lunar New Year',
    '2 points'
  ])
    expect(text).toContain(words)
  await focus(host.querySelector('textarea')!)
  await type(host.querySelector('textarea')!, '@')
  expect(host.querySelector('[role=status]')).toBeTruthy()
  expect(text.replaceAll('(Tết)', '')).not.toMatch(
    /[ăđơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹ]/
  )
})

test('AnimatedNumber: the real number on load, counts to a new one, readers get the final value at once', async () => {
  let set = (_: number) => {}
  function Total() {
    const [value, setValue] = useState(100)
    set = setValue
    return (
      <AnimatedNumber
        value={value}
        duration={60}
        format={(n) => String(Math.round(n))}
      />
    )
  }
  const host = await mount(<Total />)
  const [shown, read] = host.querySelectorAll('.vui-animated-number > span')
  expect([shown.textContent, read.textContent]).toEqual(['100', '100'])
  const seen = new Set<string>()
  const watcher = new MutationObserver(() => seen.add(shown.textContent!))
  watcher.observe(shown, { characterData: true, subtree: true })
  await act(async () => set(1000))
  expect(read.textContent).toBe('1000')
  await until(() => shown.textContent === '1000', 'the count to end')
  watcher.disconnect()
  expect(
    [...seen].some((text) => Number(text) > 100 && Number(text) < 1000)
  ).toBe(true)
  await act(async () => set(NaN))
  expect(shown.textContent).toBe('NaN')
})

test('AnimatedNumber: a count cut short by duration 0 ends on the real number', async () => {
  let setDuration = (_: number) => {}
  let setValue = (_: number) => {}
  function Total() {
    const [value, changeValue] = useState(100)
    const [duration, changeDuration] = useState(60_000)
    setValue = changeValue
    setDuration = changeDuration
    return <AnimatedNumber value={value} duration={duration} format={String} />
  }
  const host = await mount(<Total />)
  const shown = host.querySelector('.vui-animated-number > [aria-hidden]')!
  await act(async () => setValue(1000))
  expect(shown.textContent).not.toBe('1000')
  await act(async () => setDuration(0))
  expect(shown.textContent).toBe('1000')
})
