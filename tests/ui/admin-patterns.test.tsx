// The page patterns of @homielab/vui-admin, from the source: the table on each paging adapter,
// questions with a reason, polling that rests, and values written for people.
import { afterEach, expect, mock, test } from 'bun:test'
import { act, useState } from 'react'

import {
  AdminProvider, clientPages, createFormat, cursorPages, DataTable, offsetPages, RecordSheet, useConfirm, useDataTable, useLive,
  type AdminConfig, type AdminRouter, type ConfirmAnswer, type ConfirmOptions, type DataColumn, type DataFilter, type DataTableOptions, type PagesAdapter
} from '../../packages/admin/src/index'
import { cleanup, click, mount, type, until } from './dom'

const router: AdminRouter = { Link: (props) => <a {...props} />, usePathname: () => '/', useNavigate: () => () => {} }
const config: AdminConfig = { name: 'Shop', locale: 'en', router, menu: [] }

interface Person {
  id: string
  name: string
  town: string
  orders: number | null
}
const person = (id: string, name: string, town = 'Huế', orders: number | null = 1): Person => ({ id, name, town, orders })
const columns: DataColumn<Person>[] = [
  { id: 'name', header: 'Name', value: (row) => row.name, sortable: true, compare: 'name' },
  { id: 'town', header: 'Town', value: (row) => row.town, sortable: true },
  { id: 'orders', header: 'Orders', value: (row) => row.orders, sortable: true, align: 'end' }
]
const people = [person('1', 'Nguyễn Văn Đức', 'Đà Nẵng', 10), person('2', 'Trần Thị Ánh', 'Cần Thơ', 9), person('3', 'Lê Văn Dũng', 'Đắk Lắk', null), person('4', 'Phạm Bình', 'Dĩ An', 100)]

function People({ pages, bulk, onOpen, ...options }: { pages: PagesAdapter<Person>; bulk?: boolean; onOpen?: (row: Person) => void } & Partial<DataTableOptions<Person>>) {
  const table = useDataTable({ pages, columns, rowId: (row: Person) => row.id, ...options })
  return <DataTable table={table} label='People' onOpen={onOpen} bulkActions={bulk ? (ids) => <b>{ids.join()}</b> : undefined} />
}
const show = (ui: React.ReactNode) => mount(<AdminProvider config={config}>{ui}</AdminProvider>)

const names = (host: Element) => [...host.querySelectorAll('tbody th')].map((el) => el.textContent)
const button = (name: string, host: ParentNode = document) => [...host.querySelectorAll('button')].find((el) => el.textContent === name)!
const off = (el: Element) => el.getAttribute('aria-disabled') === 'true'
const pager = (host: Element) => host.querySelector('nav[aria-label="Pages: People"]')!

afterEach(cleanup)

const five = ['a', 'b', 'c', 'd', 'e'].map((id) => person(id, id))
const adapters: Record<string, () => PagesAdapter<Person>> = {
  clientPages: () => clientPages(five),
  offsetPages: () => offsetPages(async ({ offset, limit }) => ({ items: five.slice(offset, offset + limit), total: five.length })),
  cursorPages: () =>
    cursorPages(async ({ cursor = '0', limit }) => {
      const end = Number(cursor) + limit
      return { items: five.slice(Number(cursor), end), next_cursor: end < five.length ? String(end) : null }
    })
}
for (const [name, make] of Object.entries(adapters)) {
  test(`${name}: the same Pager goes to the last page and back`, async () => {
    const host = await show(<People pages={make()} size={2} />)
    await until(() => names(host).length === 2, 'the first page')
    expect(off(button('Previous', host))).toBe(true)
    const seen = [names(host)]
    for (const [press, first] of [['Next', 'c'], ['Next', 'e'], ['Previous', 'c'], ['Previous', 'a']] as const) {
      await until(() => !off(button(press, host)), `${press} ready`)
      await click(button(press, host))
      await until(() => names(host)[0] === first, `the page of ${first}`)
      seen.push(names(host))
      if (first === 'e') await until(() => off(button('Next', host)), 'no page after the last')
    }
    expect(seen).toEqual([['a', 'b'], ['c', 'd'], ['e'], ['c', 'd'], ['a', 'b']])
    expect(pager(host).querySelector('[role="status"]')!.textContent).toStartWith('Page 1')
  })
}

test('sorts names by the given name, words by the Vietnamese alphabet, numbers by size', async () => {
  const host = await show(<People pages={clientPages(people)} />)
  const header = (name: string) => [...host.querySelectorAll('thead th')].find((el) => el.textContent!.includes(name))!
  const sort = (name: string) => click(header(name).querySelector('button')!)
  await sort('Name')
  expect(header('Name').getAttribute('aria-sort')).toBe('ascending')
  expect(names(host)).toEqual(['Trần Thị Ánh', 'Phạm Bình', 'Lê Văn Dũng', 'Nguyễn Văn Đức'])
  await sort('Name')
  expect(header('Name').getAttribute('aria-sort')).toBe('descending')
  expect(names(host)[0]).toBe('Nguyễn Văn Đức')
  await sort('Town')
  expect(names(host)).toEqual(['Trần Thị Ánh', 'Phạm Bình', 'Nguyễn Văn Đức', 'Lê Văn Dũng'])
  await sort('Orders')
  expect(names(host)).toEqual(['Trần Thị Ánh', 'Nguyễn Văn Đức', 'Phạm Bình', 'Lê Văn Dũng'])
  await sort('Orders')
  // No value: last both ways
  expect(names(host)).toEqual(['Phạm Bình', 'Nguyễn Văn Đức', 'Trần Thị Ánh', 'Lê Văn Dũng'])
})

test('searches without marks, filters, and offers a way out when nothing matches', async () => {
  const filters: DataFilter<Person>[] = [{ id: 'size', label: 'Orders', options: [{ value: 'many', label: 'Many' }], match: (row) => (row.orders ?? 0) > 9 }]
  const host = await show(<People pages={clientPages(people)} filters={filters} />)
  const box = host.querySelector<HTMLInputElement>('input[type="search"]')!
  await type(box, 'duc')
  expect(names(host)).toEqual(['Nguyễn Văn Đức'])
  await type(box, 'zzz')
  expect(names(host)).toEqual([])
  await click(button('Clear filters', host))
  expect(names(host)).toHaveLength(4)
  const select = host.querySelector('select')!
  await act(async () => {
    select.value = 'many'
    select.dispatchEvent(new Event('change', { bubbles: true }))
  })
  expect(names(host)).toEqual(['Nguyễn Văn Đức', 'Phạm Bình'])
})

test('says that it loads, then why it failed, and tries again', async () => {
  let answer!: { resolve: (page: { items: Person[]; total: number }) => void; reject: (error: Error) => void }
  const pages = offsetPages<Person>(() => new Promise((resolve, reject) => (answer = { resolve, reject })))
  const host = await show(<People pages={pages} />)
  await until(() => answer, 'the first question')
  expect(host.querySelector('[aria-busy="true"]')).toBeTruthy()
  expect([...host.querySelectorAll('[role="status"]')].some((el) => el.textContent)).toBe(true)
  await act(async () => answer.reject(new Error('The server rests')))
  expect(host.querySelector('[role="alert"]')!.textContent).toContain('The server rests')
  expect(host.querySelector('[aria-busy="true"]')).toBeNull()
  const failed = answer
  await click(button('Try again', host))
  await until(() => answer !== failed, 'another question')
  await act(async () => answer.resolve({ items: people, total: 4 }))
  expect(names(host)).toHaveLength(4)
  expect(host.querySelector('[role="alert"]')).toBeNull()
})

test('an answer to an older search never replaces a newer one', async () => {
  const waiting: Record<string, () => void> = {}
  const pages = offsetPages<Person>(({ search }) => new Promise((resolve) => (waiting[search] = () => resolve({ items: [person('1', `found ${search}`)], total: 1 }))))
  const host = await show(<People pages={pages} />)
  const box = host.querySelector<HTMLInputElement>('input[type="search"]')!
  await until(() => waiting[''], 'the first question')
  await type(box, 'new')
  await until(() => waiting.new, 'the search')
  await act(async () => waiting.new!())
  await act(async () => waiting['']!())
  expect(names(host)).toEqual(['found new'])
})

test('another number of rows per page loads again, from the first page', async () => {
  const pages = adapters.offsetPages!()
  function Sized() {
    const [size, setSize] = useState(2)
    return (
      <>
        <button onClick={() => setSize(3)}>More rows</button>
        <People pages={pages} size={size} />
      </>
    )
  }
  const host = await show(<Sized />)
  await until(() => names(host).length === 2, 'the first page')
  await click(button('Next', host))
  await until(() => names(host)[0] === 'c', 'the second page')
  await click(button('More rows', host))
  await until(() => names(host).length === 3, 'the longer page')
  expect(names(host)).toEqual(['a', 'b', 'c'])
})

test('chosen rows stay from page to page, and are let go by a new search', async () => {
  const host = await show(<People pages={clientPages(five)} size={2} bulk />)
  const check = (i: number) => click(host.querySelectorAll<HTMLElement>('tbody [role="checkbox"], tbody input[type="checkbox"]')[i]!)
  await check(0)
  await click(button('Next', host))
  await check(1)
  expect(host.querySelector('b')!.textContent).toBe('a,d')
  await type(host.querySelector<HTMLInputElement>('input[type="search"]')!, 'c')
  expect(host.querySelector('b')).toBeNull()
})

test('a row opens its record in a sheet', async () => {
  const onOpen = mock((_: Person) => {})
  const host = await show(<People pages={clientPages(people)} onOpen={onOpen} />)
  await click(button('Phạm Bình', host))
  expect(onOpen.mock.calls[0]![0]).toBe(people[3]!)
  const onClose = mock(() => {})
  await show(<RecordSheet record={people[3]!} onClose={onClose} title={(row) => row.name} fields={(row) => [{ label: 'Town', value: row.town }]} />)
  const sheet = await until(() => document.querySelector('[role="dialog"]'), 'the sheet')
  expect(sheet.querySelector('dd')!.textContent).toBe('Dĩ An')
})

const answers: ConfirmAnswer[] = []
function Ask(options: Partial<ConfirmOptions>) {
  const confirm = useConfirm()
  return <button onClick={async () => answers.push(await confirm({ title: 'Cancel order 1042?', description: 'The buyer is told.', confirmLabel: 'Cancel it', cancelLabel: 'Keep it', ...options }))}>Ask</button>
}
const question = () => until(() => document.querySelector('[role="alertdialog"]'), 'the question')

test('useConfirm answers null for no, and the reason for yes', async () => {
  answers.length = 0
  await show(<Ask reason='required' />)
  await click(button('Ask'))
  await question()
  await click(button('Keep it'))
  await until(() => answers.length === 1, 'the first answer')
  await until(() => !document.querySelector('[role="alertdialog"]'), 'the dialog gone')

  await click(button('Ask'))
  const dialog = await question()
  const why = dialog.querySelector('textarea')!
  await click(button('Cancel it'))
  await type(why, '   ')
  await click(button('Cancel it'))
  expect(answers).toHaveLength(1)
  await type(why, ' Sold out ')
  await click(button('Cancel it'))
  await until(() => answers.length === 2, 'the second answer')
  expect(answers).toEqual([null, { reason: 'Sold out' }])
})

test('useLive rests while the tab is hidden and asks at once when it is back', async () => {
  let hidden = false
  const own = Object.getOwnPropertyDescriptor(document, 'hidden')
  Object.defineProperty(document, 'hidden', { configurable: true, get: () => hidden })
  const turn = (to: boolean) =>
    act(async () => {
      hidden = to
      document.dispatchEvent(new Event('visibilitychange'))
    })
  try {
    const fetcher = mock(async () => fetcher.mock.calls.length)
    const Live = () => <p>{useLive(fetcher, { interval: 5 }).data}</p>
    await show(<Live />)
    await until(() => fetcher.mock.calls.length >= 3, 'a few rounds')
    await turn(true)
    const asked = fetcher.mock.calls.length
    // Ten intervals: long enough for a timer left behind to show
    await act(() => new Promise((resolve) => setTimeout(resolve, 50)))
    expect(fetcher.mock.calls.length).toBe(asked)
    await turn(false)
    expect(fetcher.mock.calls.length).toBeGreaterThan(asked)
  } finally {
    if (own) Object.defineProperty(document, 'hidden', own)
    else delete (document as { hidden?: boolean }).hidden
  }
})

test('values are written the way each language does', () => {
  const [vi, en] = [createFormat('vi', { timeZone: 'Asia/Ho_Chi_Minh' }), createFormat('en', { timeZone: 'UTC' })]
  const plain = (text: string) => text.replace(/\s/g, ' ')
  expect([vi.number(1234.5), en.number(1234.5)]).toEqual(['1.234,5', '1,234.5'])
  expect([vi.bytes(1536), en.bytes(1536), en.bytes(1048575), en.bytes(0)]).toEqual(['1,5 KB', '1.5 KB', '1 MB', '0 B'])
  expect(vi.dateTime('2026-12-29T02:05:00Z')).toBe('29/12/2026 09:05')
  expect(en.dateTime('2026-12-29T02:05:00Z')).toBe('Dec 29, 2026 02:05')
  // The word for hour comes from the system's language data: giờ or tiếng
  expect(plain(vi.duration(3_900_000))).toMatch(/^1 (giờ|tiếng) 5 phút$/)
  expect([en.duration(59_900), en.duration(0)].map(plain)).toEqual(['1 min', '0 ms'])
  expect([en.duration(3_599_900), en.duration(90_061_000), en.duration(250)].map(plain)).toEqual(['1 hr', '1 day 1 hr', '250 ms'])
  expect(vi.relative(0, 300_000)).toBe('5 phút trước')
  expect([vi.number(null), vi.date('not a date'), vi.bytes(undefined)]).toEqual(['–', '–', '–'])
})
