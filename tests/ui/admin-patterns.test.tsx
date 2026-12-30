// The page patterns of @homielab/vui-admin, from the source: the table on each paging adapter,
// questions with a reason, polling that rests, and values written for people.
import { afterEach, expect, mock, test } from 'bun:test'
import { act, useEffect, useState } from 'react'

import {
  AdminProvider, ApiError, clientPages, createFormat, cursorPages, DataTable, offsetPages, Page, RecordSheet, SaveBar, Section, useConfirm, useDataTable, useFormat, useLive,
  type AdminConfig, type AdminRouter, type ConfirmAnswer, type ConfirmOptions, type DataColumn, type DataFilter, type DataTableModel, type DataTableOptions, type Live, type PagesAdapter, type TableView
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
    expect(pager(host).querySelector('[role="status"]')!.textContent).toContain('Page 1')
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

// ---- Views kept outside the table, rows per page, narrow columns

const many = Array.from({ length: 42 }, (_, i) => person(String(i + 1), `p${String(i + 1).padStart(2, '0')}`))
type Asked = { offset: number; limit: number; search: string; filters: Record<string, string> }
const server = (log: Asked[] = [], rows = many) =>
  offsetPages<Person>(async ({ offset, limit, search, filters }) => {
    log.push({ offset, limit, search, filters })
    const found = rows.filter(({ name }) => name.includes(search))
    return { items: found.slice(offset, offset + limit), total: found.length }
  })

/** A page that keeps the view of its table in an address, which can also change by itself (Back). */
function Addressed({ start = {}, log, model, slow = 0 }: { start?: Partial<TableView>; log?: Asked[]; model: { table?: DataTableModel<Person>; go?: (view: Partial<TableView>) => void }; slow?: number }) {
  const [address, setAddress] = useState(start)
  const [pages] = useState(() => server(log))
  const table = useDataTable({
    pages, columns, rowId: (row: Person) => row.id, size: 10,
    view: { search: address.search, page: address.page },
    onViewChange: ({ search, page }) => setTimeout(() => act(() => setAddress({ search, page })), slow)
  })
  useEffect(() => {
    model.table = table
    model.go = setAddress
  })
  return <DataTable table={table} label='People' />
}

test('two changes in one handler add up', async () => {
  const model: { table?: DataTableModel<Person> } = {}
  await show(<Addressed model={model} />)
  await act(async () => {
    model.table!.setFilter('town', 'hue')
    model.table!.setFilter('state', 'new')
    model.table!.setSearch('p1')
  })
  expect(model.table!.filters).toEqual({ town: 'hue', state: 'new' })
  expect(model.table!.search).toBe('p1')
})

test('the table starts where the address says, follows it, and never loses a letter to a slow address', async () => {
  const model: { table?: DataTableModel<Person>; go?: (view: Partial<TableView>) => void } = {}
  const log: Asked[] = []
  const host = await show(<Addressed start={{ page: 3 }} log={log} model={model} slow={20} />)
  await until(() => names(host)[0] === 'p21', 'page three')
  expect(log.map(({ offset }) => offset)).toEqual([20])

  // Each letter reaches the address late, while the next one is typed
  for (const search of ['p', 'p0', 'p04']) await act(async () => model.table!.setSearch(search))
  const heard: string[] = []
  await until(() => {
    heard.push(model.table!.search)
    return names(host).join() === 'p04'
  }, 'the one result')
  expect(new Set(heard)).toEqual(new Set(['p04']))

  // Back: nothing in the address stands for no search, first page
  await act(async () => model.go!({}))
  await until(() => names(host)[0] === 'p01', 'the whole list again')
  expect(model.table!.search).toBe('')
})

test('a page past the end leads to the last one in one step', async () => {
  const model = {}
  const log: Asked[] = []
  const host = await show(<Addressed start={{ page: 900 }} log={log} model={model} />)
  await until(() => names(host)[0] === 'p41', 'the last page')
  expect(log.map(({ offset }) => offset)).toEqual([8990, 40])
})

test('a list by cursor starts at its first page, whatever the address says', async () => {
  const host = await show(<People pages={adapters.cursorPages!()} size={2} view={{ page: 3 }} />)
  await until(() => names(host).length === 2, 'rows')
  expect(names(host)).toEqual(['a', 'b'])
  expect(pager(host).textContent).toContain('Page 1')
})

test('rows per page: another size starts again from the first page, and says which rows are on screen', async () => {
  const told: TableView[] = []
  const pages = server()
  const host = await show(<People pages={pages} size={10} sizes={[10, 25]} onViewChange={(view) => told.push(view)} />)
  await until(() => names(host).length === 10, 'ten rows')
  await click(button('Next', host))
  await until(() => pager(host).textContent!.includes('11–20 of 42'), 'the second page')
  const select = pager(host).querySelector('select')!
  await act(async () => {
    select.value = '25'
    select.dispatchEvent(new Event('change', { bubbles: true }))
  })
  await until(() => names(host).length === 25, 'twenty-five rows')
  expect(pager(host).textContent).toContain('1–25 of 42')
  expect(told.map(({ page, size }) => [page, size])).toEqual([[2, 10], [1, 25]])
})

test('a failed list names the request, and a column can wait for more room', async () => {
  const failing: PagesAdapter<Person> = {
    load: async () => {
      throw new ApiError('Down', { status: 503, requestId: 'req-7' })
    }
  }
  const host = await show(<People pages={failing} columns={columns.map((column) => ({ ...column, hideBelow: 'sm' as const }))} />)
  await until(() => host.textContent!.includes('req-7'), 'the request id')
  // The first column names the row: it stays
  expect([...host.querySelectorAll('thead th')].map((th) => th.getAttribute('data-hide-below'))).toEqual([null, 'sm', 'sm'])
})

// ---- Questions that do the thing, forms

test('useConfirm with onConfirm stays open while it works, and keeps the reason when it fails', async () => {
  let ask!: (options: ConfirmOptions) => Promise<ConfirmAnswer>
  function Asker() {
    const confirm = useConfirm()
    useEffect(() => {
      ask = confirm
    })
    return null
  }
  await show(<Asker />)
  const tries: { reason: string; finish: () => void; fail: (error: Error) => void }[] = []
  let answer: ConfirmAnswer | undefined
  await act(async () => {
    void ask({
      title: 'Reject?', description: 'They will be told.', confirmLabel: 'Reject', reason: 'required', defaultReason: 'Spam', maxReason: 40,
      onConfirm: (reason) => new Promise<void>((finish, fail) => tries.push({ reason, finish, fail }))
    }).then((given) => (answer = given))
  })
  const dialog = () => document.querySelector('[role="alertdialog"]')
  await until(dialog, 'the question')
  const box = () => dialog()!.querySelector('textarea')!
  expect(box().value).toBe('Spam')
  expect(box().maxLength).toBe(40)

  await click(button('Reject'))
  await until(() => tries.length === 1, 'the first try')
  // Under way: neither a second click nor "Cancel" does anything
  await click(button('Cancel'))
  expect(answer).toBeUndefined()
  await act(async () => tries[0]!.fail(new ApiError('Mail is down', { status: 502, requestId: 'req-9' })))
  await until(() => dialog()?.querySelector('[role="alert"]'), 'why it failed')
  expect(dialog()!.textContent).toContain('Mail is down')
  expect(dialog()!.textContent).toContain('req-9')
  expect(box().value).toBe('Spam')

  await click(button('Reject'))
  await until(() => tries.length === 2, 'the second try')
  await act(async () => tries[1]!.finish())
  await until(() => answer, 'the answer')
  expect(answer).toEqual({ reason: 'Spam' })
})

test('SaveBar says what is not saved, guards the page, and lets go of both', async () => {
  const leave = () => !window.dispatchEvent(new Event('beforeunload', { cancelable: true }))
  let discarded = 0
  let change!: (dirty: boolean) => void
  function Form() {
    const [dirty, setDirty] = useState(false)
    useEffect(() => {
      change = setDirty
    })
    return <SaveBar dirty={dirty} onDiscard={() => discarded++} />
  }
  const host = await show(<Form />)
  expect(leave()).toBe(false)
  expect(button('Discard', host)).toBeUndefined()
  await act(async () => change(true))
  expect(host.querySelector('[role="status"]')!.textContent).toBe('Unsaved changes')
  expect(leave()).toBe(true)
  await click(button('Discard', host))
  expect(discarded).toBe(1)
  expect(button('Save', host).type).toBe('submit')
  await cleanup()
  expect(leave()).toBe(false)
  expect(document.documentElement.style.getPropertyValue('--vui-toaster-inset')).toBe('')
})

test('dates follow the time zone of the config', async () => {
  function Time() {
    return <b>{useFormat().dateTime('2026-12-29T20:00:00Z')}</b>
  }
  const at = async (timeZone: string) => (await mount(<AdminProvider config={{ ...config, timeZone }}><Time /></AdminProvider>)).textContent
  expect(await at('Asia/Ho_Chi_Minh')).toContain('03:00')
  expect(await at('UTC')).toContain('20:00')
})

test('changes that cancel out before the address follows do not hide a later visit', async () => {
  const model: { table?: DataTableModel<Person>; go?: (view: Partial<TableView>) => void } = {}
  let write = () => {}
  function Merging() {
    const [address, setAddress] = useState<Partial<TableView>>({})
    const [pages] = useState(() => server())
    const table = useDataTable({
      pages, columns, rowId: (row: Person) => row.id, size: 10, view: { search: address.search },
      // A router that only writes the last of several changes
      onViewChange: ({ search }) => (write = () => setAddress({ search }))
    })
    useEffect(() => {
      model.table = table
      model.go = setAddress
    })
    return <DataTable table={table} label='People' />
  }
  const host = await show(<Merging />)
  await until(() => names(host).length === 10, 'rows')
  await act(async () => model.table!.setSearch('p4'))
  await act(async () => model.table!.setSearch(''))
  await act(async () => write())
  // Longer than an address takes to follow
  await act(async () => new Promise((resolve) => setTimeout(resolve, 1050)))
  await act(async () => model.go!({ search: 'p4' }))
  await until(() => names(host)[0] === 'p40', 'the results of the link')
})

test('another list starts from its own first page, in the address too, and never with a cursor of the last one', async () => {
  const cursors: unknown[] = []
  const told: number[] = []
  let open!: (shop: string, page: number) => void
  function Shops() {
    const [{ shop, page }, setPlace] = useState({ shop: 'b', page: 1 })
    open = (next, at) => setPlace({ shop: next, page: at })
    const table = useDataTable({
      columns, rowId: (row: Person) => row.id, size: 2, resetKey: shop, view: { page },
      onViewChange: (view) => {
        told.push(view.page)
        setPlace((place) => ({ ...place, page: view.page }))
      },
      pages: cursorPages<Person>(async ({ cursor }) => {
        cursors.push(cursor)
        return cursor ? { items: five.slice(2, 4), next_cursor: `${shop}3` } : { items: five.slice(0, 2), next_cursor: `${shop}2` }
      })
    })
    return <DataTable table={table} label='People' />
  }
  const host = await show(<Shops />)
  await until(() => names(host)[0] === 'a', 'the first page')
  await click(button('Next', host))
  await until(() => names(host)[0] === 'c', 'the second page')
  // The shop alone changes: the address must let go of page 2
  await act(async () => open('a', 2))
  await until(() => names(host)[0] === 'a', 'the first page of the other shop')
  expect(told).toEqual([2, 1])
  await click(button('Next', host))
  await until(() => names(host)[0] === 'c', 'its second page')
  await click(button('Previous', host))
  await until(() => names(host)[0] === 'a', 'its first page')
  // The shop and the page change together
  await act(async () => open('b', 2))
  await until(() => cursors.length === 6, 'shop b')
  expect(cursors).toEqual([undefined, 'b2', undefined, 'a2', undefined, undefined])
})

test('a confirmed action runs once, also when its question is replaced while it is under way', async () => {
  let ask!: (options: ConfirmOptions) => Promise<ConfirmAnswer>
  function Asker() {
    const confirm = useConfirm()
    useEffect(() => {
      ask = confirm
    })
    return null
  }
  await show(<Asker />)
  let runs = 0
  let finish!: () => void
  let first: ConfirmAnswer | undefined
  const work = () => {
    runs++
    return new Promise<void>((resolve) => (finish = resolve))
  }
  await act(async () => void ask({ title: 'One?', description: 'd', confirmLabel: 'Go', onConfirm: work }).then((answer) => (first = answer)))
  const go = await until(() => button('Go'), 'the question')
  await click(go)
  await click(go)
  expect(runs).toBe(1)
  await act(async () => void ask({ title: 'Two?', description: 'd' }))
  expect(first).toBeUndefined()
  await act(async () => finish())
  await until(() => first, 'the answer to the first')
  expect(first).toEqual({ reason: '' })
  expect(document.querySelector('[role="alertdialog"]')!.textContent).toContain('Two?')
})

test('titles say their own weight, which a CSS reset takes off headings', async () => {
  const host = await show(<Page title='Orders'><Section title='Today' /></Page>)
  for (const name of ['h1', 'h2']) expect(host.querySelector<HTMLElement>(name)!.style.fontWeight).toContain('--vui-font-weight-bold')
})

test('useLive: refresh settles with the new answer, says it is refreshing, and can keep the data of the key before', async () => {
  const waiting: ((value: string) => void)[] = []
  const fetcher = () => new Promise<string>((resolve) => waiting.push(resolve))
  let live!: Live<string>
  let setKey!: (key: string) => void
  function Figures() {
    const [resetKey, set] = useState('week')
    const now = useLive(fetcher, { interval: 60_000, resetKey, keepPrevious: true })
    useEffect(() => {
      live = now
      setKey = set
    })
    return null
  }
  await show(<Figures />)
  expect([live.loading, live.refreshing]).toEqual([true, true])
  await act(async () => waiting[0]!('one'))
  expect([live.data, live.loading, live.refreshing]).toEqual(['one', false, false])

  let settled = 0
  let first!: Promise<void>
  await act(async () => {
    first = live.refresh().then(() => void settled++)
    void live.refresh().then(() => void settled++)
  })
  expect(live.refreshing).toBe(true)
  // The question that gave way: its answer is dropped, and its caller waits for the newer one
  await act(async () => waiting[1]!('old'))
  expect([live.data, settled]).toEqual(['one', 0])
  await act(async () => {
    waiting[2]!('two')
    await first
  })
  expect([live.data, settled, live.refreshing]).toEqual(['two', 2, false])

  await act(async () => setKey('month'))
  expect([live.data, live.loading, live.refreshing]).toEqual(['two', false, true])
  await act(async () => waiting[3]!('three'))
  expect([live.data, live.refreshing]).toEqual(['three', false])
})

test('a list by cursor can say its total, and the last cursor ends it whatever the total says', async () => {
  const pages = cursorPages<Person>(async ({ cursor }) => (cursor ? { items: five.slice(2, 4), next_cursor: null, total: 9 } : { items: five.slice(0, 2), next_cursor: 'x', total: 9 }))
  const host = await show(<People pages={pages} size={2} />)
  await until(() => names(host).length === 2, 'the first page')
  expect(host.textContent).toContain('9 results')
  await click(button('Next', host))
  await until(() => names(host)[0] === 'c', 'the last page')
  expect(off(button('Next', host))).toBe(true)
})

test('only some rows can be chosen, and a header explains its column', async () => {
  const own: DataColumn<Person>[] = [columns[0]!, { ...columns[2]!, hint: 'Paid orders only', sortFirst: 'descending' }]
  function Some() {
    const table = useDataTable({ pages: clientPages(people), columns: own, rowId: (row: Person) => row.id })
    return <DataTable table={table} label='People' bulkActions={(ids) => <b>{ids.join()}</b>} selectable={(row) => row.orders !== null} />
  }
  const host = await show(<Some />)
  const boxes = [...host.querySelectorAll<HTMLInputElement>('tbody input[type=checkbox]')]
  expect(boxes.map((box) => box.disabled)).toEqual([false, false, true, false])
  await click(host.querySelector('thead input')!)
  expect(host.querySelector('b')!.textContent).toBe('1,2,4')
  await click(host.querySelector('[aria-label="About Orders"]')!)
  await until(() => document.querySelector('.vui-popover')?.textContent === 'Paid orders only', 'the hint')
  await click(button('Orders', host))
  expect(names(host)[0]).toBe('Phạm Bình')
})

test('the text of a question may hold a list', async () => {
  function Ask() {
    const confirm = useConfirm()
    return <button type='button' onClick={() => void confirm({ title: 'Delete?', description: <ul><li>3 orders</li></ul> })}>Ask</button>
  }
  const host = await show(<Ask />)
  await click(button('Ask', host))
  const dialog = await until(() => document.querySelector('[role="alertdialog"]'), 'the question')
  expect(dialog.querySelector('p ul')).toBeNull()
  expect(document.getElementById(dialog.getAttribute('aria-describedby')!)!.textContent).toBe('3 orders')
})
