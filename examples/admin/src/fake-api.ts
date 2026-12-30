// A pretend server: it answers fetch('/api/…') inside the browser, so the app runs with nothing
// behind it. The data lasts as long as the tab. With a real server, delete this file and its
// import in main.tsx; these are the requests to answer:
//
//   GET /me   POST /login   POST /logout
//   GET /overview
//   GET /orders?offset&limit&q&status&sort&dir   GET, PATCH /orders/:id   POST /orders/:id/cancel
//   GET, PUT /settings
import type { Order, Overview, Settings } from './api'
import { t } from './text'

const KEY = 'fake-api'
const DAY = 86_400_000

interface Data {
  user: string | null
  orders: Order[]
  settings: Settings
}

const BUYERS = ['Nguyễn Thị Lan', 'Trần Văn Bình', 'Lê Thu Hà', 'Phạm Quốc Đạt', 'Hoàng Mai Chi', 'Vũ Đức Anh', 'Đặng Ngọc Ánh', 'Bùi Gia Huy']
const PLACES = ['12 Hàng Bạc, Hà Nội', '45 Lê Lợi, Huế', '8 Trần Phú, Hội An', '102 Nguyễn Trãi, Cần Thơ']
const PRICES = { hat: 85_000, bowl: 120_000, lantern: 160_000, mat: 240_000, tea: 195_000 }
// What PATCH may change of an order
const EDITABLE = ['buyer', 'phone', 'address', 'note'] as const
const STATUSES: Order['status'][] = ['new', 'packed', 'sent']
const ITEMS = Object.keys(PRICES) as Order['item'][]

function firstData(): Data {
  const orders = Array.from({ length: 63 }, (_, i): Order => {
    const item = ITEMS[(i * 3) % ITEMS.length]
    return {
      id: String(1063 - i),
      buyer: BUYERS[(i * 5) % BUYERS.length],
      phone: `09${String(12_345_678 + i * 7_919)}`,
      address: PLACES[i % PLACES.length],
      item,
      total: PRICES[item] * (1 + ((i * 7) % 4)),
      status: i < 6 ? 'new' : i < 12 ? 'packed' : i % 13 === 0 ? 'cancelled' : 'sent',
      note: '',
      // Newest first, over two weeks
      created_at: new Date(Date.now() - (i + 0.2) * ((14 * DAY) / 64)).toISOString()
    }
  })
  return { user: null, orders, settings: { email: 'shop@example.com', notify: true } }
}

const saved = sessionStorage.getItem(KEY)
const data: Data = saved ? JSON.parse(saved) : firstData()

class Refusal extends Error {
  constructor(
    readonly status: number,
    message: string,
    readonly fields?: Record<string, string>
  ) {
    super(message)
  }
}

function overview(): Overview {
  const today = new Date().setHours(0, 0, 0, 0)
  const paid = data.orders.filter(({ status }) => status !== 'cancelled')
  const between = (from: number, to: number) => {
    const found = paid.filter(({ created_at }) => Date.parse(created_at) >= from && Date.parse(created_at) < to)
    return { revenue: found.reduce((sum, { total }) => sum + total, 0), orders: found.length }
  }
  return {
    week: between(today - 6 * DAY, today + DAY),
    week_before: between(today - 13 * DAY, today - 6 * DAY),
    waiting: data.orders.filter(({ status }) => status === 'new').length,
    days: Array.from({ length: 14 }, (_, i) => {
      const start = today - (13 - i) * DAY
      return { date: new Date(start).toISOString(), revenue: between(start, start + DAY).revenue }
    })
  }
}

function listOrders(query: URLSearchParams) {
  const wanted = (query.get('q') ?? '').trim().toLowerCase()
  const status = query.get('status')
  const sort = query.get('sort') as 'buyer' | 'total' | 'created_at' | null
  const turn = query.get('dir') === 'descending' ? -1 : 1
  const found = data.orders.filter((order) => (!status || order.status === status) && `${order.id} ${order.buyer}`.toLowerCase().includes(wanted))
  if (sort) found.sort((a, b) => turn * (sort === 'total' ? a.total - b.total : a[sort].localeCompare(b[sort], 'vi')))
  const offset = Number(query.get('offset'))
  return { items: found.slice(offset, offset + Number(query.get('limit'))), total: found.length }
}

function answer(method: string, path: string, query: URLSearchParams, body: Record<string, unknown>): unknown {
  if (path === '/login') {
    data.user = String(body.username)
    return
  }
  if (!data.user) throw new Refusal(401, 'Not signed in')
  if (path === '/me') return { name: data.user }
  if (path === '/logout') {
    data.user = null
    return
  }
  if (path === '/overview') return overview()
  if (path === '/settings') {
    if (method === 'PUT') data.settings = { email: String(body.email), notify: body.notify === true }
    return data.settings
  }
  if (path === '/orders') return listOrders(query)

  const [, id, action] = /^\/orders\/(\d+)(\/cancel)?$/.exec(path) ?? []
  const order = data.orders.find((one) => one.id === id)
  if (!order) throw new Refusal(404, 'Not found')
  if (method === 'GET') return order
  if (action) {
    order.status = 'cancelled'
    order.note = String(body.reason ?? '')
    return order
  }
  if (!/^0\d{9}$/.test(String(body.phone).replace(/\s/g, ''))) throw new Refusal(422, t.notSaved, { phone: t.badPhone })
  // Only the fields of the form: never an id or a total a request happens to carry
  for (const key of EDITABLE) if (typeof body[key] === 'string') order[key] = body[key]
  order.status = STATUSES.find((one) => one === body.status) ?? order.status
  return order
}

const realFetch = window.fetch
window.fetch = async (input, init) => {
  const url = new URL(input instanceof Request ? input.url : input, location.href)
  if (url.origin !== location.origin || !url.pathname.startsWith('/api/')) return realFetch(input, init)
  // As slow as a server nearby
  await new Promise((resolve) => setTimeout(resolve, 250))
  init?.signal?.throwIfAborted()
  try {
    const body = typeof init?.body === 'string' ? JSON.parse(init.body) : {}
    const result = answer(init?.method ?? 'GET', url.pathname.slice('/api'.length), url.searchParams, body)
    sessionStorage.setItem(KEY, JSON.stringify(data))
    return result === undefined ? new Response(null, { status: 204 }) : Response.json(result)
  } catch (error) {
    if (!(error instanceof Refusal)) throw error
    return Response.json({ error: { message: error.message, fields: error.fields } }, { status: error.status })
  }
}
