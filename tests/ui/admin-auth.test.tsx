// Signing in and out of @homielab/vui-admin and its createApi(), from the source: what shows
// before anyone is signed in, what a 401 does, one kind of error for every shape a server gives.
import { afterEach, beforeEach, expect, mock, spyOn, test } from 'bun:test'
import { act } from 'react'

import { accessAuth, AdminProvider, AdminShell, ApiError, checkSession, createApi, expireSession, passwordAuth, useUser, type AdminAuth, type AdminConfig, type AdminRouter } from '../../packages/admin/src/index'
import { cleanup, click, mount, type, until } from './dom'

const router: AdminRouter = { Link: (props) => <a {...props} />, usePathname: () => '/', useNavigate: () => () => {} }
const config: AdminConfig = { name: 'Shop', locale: 'en', router, menu: [{ items: [{ href: '/', label: 'Overview' }] }] }
const LAN = { name: 'Nguyễn Thị Lan', email: 'lan@example.com' }

const app = (auth: AdminAuth) =>
  mount(
    <AdminProvider config={{ ...config, auth }}>
      <AdminShell>
        <h1>Orders</h1>
      </AdminShell>
    </AdminProvider>
  )
const button = (name: RegExp) => [...document.querySelectorAll('button')].find((el) => name.test(el.getAttribute('aria-label') ?? el.textContent ?? ''))!
const framed = (host: Element) => !!host.querySelector('nav, header, .vui-navbar') || host.textContent!.includes('Orders')
const pickSignOut = async () => {
  await click(button(/^Account/))
  await click(await until(() => [...document.querySelectorAll('[role="menuitem"]')].find((el) => el.textContent === 'Sign out'), 'Sign out'))
}

type Answer = Response | Error | ((request: { method: string; headers: Headers; body: unknown }) => Response)
/** The server: an answer for each 'METHOD /path'. Every request is kept. */
let asked: { method: string; url: string; headers: Headers; body: unknown }[] = []
const { fetch } = globalThis
function serve(answers: Record<string, Answer>) {
  globalThis.fetch = mock(async (url: string, init: RequestInit = {}) => {
    const request = { method: init.method ?? 'GET', url, headers: new Headers(init.headers), body: init.body }
    asked.push(request)
    const answer = answers[`${request.method} ${url}`] ?? new Response('', { status: 404 })
    if (answer instanceof Error) throw answer
    return typeof answer === 'function' ? answer(request) : answer.clone()
  }) as unknown as typeof globalThis.fetch
}
const json = (body: unknown, status = 200, contentType = 'application/json') => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': contentType } })
const failure = (promise: Promise<unknown>) => promise.then(() => assertNever(), (error: unknown) => error as ApiError)
const assertNever = (): never => {
  throw new Error('expected a failure')
}

let reloads: ReturnType<typeof spyOn>
let leaves: ReturnType<typeof spyOn>
beforeEach(() => {
  asked = []
  localStorage.clear()
  reloads = spyOn(location, 'reload').mockImplementation(() => {})
  leaves = spyOn(location, 'assign').mockImplementation(() => {})
})
afterEach(async () => {
  await cleanup()
  globalThis.fetch = fetch
  reloads.mockRestore()
  leaves.mockRestore()
  document.cookie = 'csrf=; Max-Age=0'
})

test('nothing of the frame shows until someone is known to be signed in', async () => {
  let answer!: (user: typeof LAN) => void
  const auth: AdminAuth = { getUser: () => new Promise((resolve) => (answer = resolve)), logout: () => {} }
  const host = await app(auth)
  expect(framed(host)).toBe(false)
  await act(async () => answer(LAN))
  expect(framed(host)).toBe(true)
})

test('signed out: the login of the adapter, or an offer to reload when it has none', async () => {
  const host = await app({ getUser: async () => null, login: () => <h1>Come in</h1>, logout: () => {} })
  expect(framed(host)).toBe(false)
  expect(host.textContent).toBe('Come in')
  const without = await app({ getUser: async () => null, logout: () => {} })
  expect(framed(without)).toBe(false)
  await click(without.querySelector('button')!)
  expect(reloads).toHaveBeenCalledTimes(1)
})

test('when it cannot tell who is there, the frame stays shut and says why', async () => {
  const host = await app({ getUser: async () => Promise.reject(new Error('down')), logout: () => {} })
  expect(framed(host)).toBe(false)
  expect(host.querySelector('[role="alert"]')).toBeTruthy()
})

test('401s that come together end the session once; the page stays open', async () => {
  serve({ 'GET /api/orders': new Response('', { status: 401 }) })
  const onExpired = mock(() => {})
  const auth: AdminAuth = { getUser: async () => LAN, logout: () => {}, onExpired }
  const api = createApi({ baseUrl: '/api', auth })
  // Before anyone is known to be signed in, a 401 is not the end of a session
  await failure(api.get('/orders'))
  expect(onExpired).toHaveBeenCalledTimes(0)
  const host = await app(auth)
  await act(async () => void (await Promise.all([failure(api.get('/orders')), failure(api.get('/orders'))])))
  await act(async () => void (await failure(api.get('/orders'))))
  expect(onExpired).toHaveBeenCalledTimes(1)
  expect(host.querySelector('main')!.textContent).toBe('Orders')
  expect(host.querySelector('[role="status"]')!.textContent).toContain('Your session has ended')
  await click(button(/^Sign in again/))
  expect(reloads).toHaveBeenCalledTimes(1)
})

test('the user menu names the user and signs out through the adapter; a failure is said', async () => {
  const logout = mock(async (): Promise<void> => Promise.reject(new Error('offline')))
  function Hello() {
    return <h1>{useUser()?.email}</h1>
  }
  const host = await mount(
    <AdminProvider config={{ ...config, auth: { getUser: async () => LAN, logout } }}>
      <AdminShell>
        <Hello />
      </AdminShell>
    </AdminProvider>
  )
  expect(host.querySelector('h1')!.textContent).toBe(LAN.email)
  expect(button(/^Account/).getAttribute('aria-label')).toBe(`Account: ${LAN.name}`)
  await pickSignOut()
  expect(logout).toHaveBeenCalledTimes(1)
  await until(() => host.querySelector('[role="alert"]')?.textContent?.includes('You are not signed out'), 'the failure')
})

test('accessAuth: the user from the endpoint, signing out at Access', async () => {
  serve({ 'GET /api/me': json({ user: LAN }) })
  const auth = accessAuth({ user: '/api/me', toUser: (answer) => (answer as { user: typeof LAN }).user, returnTo: 'https://example.com/bye' })
  await app(auth)
  // Without this header Access answers an expired session with a redirect
  expect(asked[0].headers.get('X-Requested-With')).toBe('XMLHttpRequest')
  await pickSignOut()
  expect(leaves).toHaveBeenCalledWith('/cdn-cgi/access/logout?returnTo=https%3A%2F%2Fexample.com%2Fbye')
  serve({ 'GET /api/me': new Response('', { status: 401 }) })
  expect(await accessAuth({ user: '/api/me' }).getUser()).toBeNull()
})

test('passwordAuth: a wrong password is said, the right one loads the app again, nothing is stored', async () => {
  serve({
    'GET /api/me': json({ error: 'unauthorized' }, 401),
    'POST /api/login': ({ body }) => (JSON.parse(body as string).password === 'right' ? json({ token: 'secret' }) : json({ error: 'nope' }, 401))
  })
  const host = await app(passwordAuth({ baseUrl: '/api', user: '/me', login: '/login', logout: '/logout' }))
  expect(framed(host)).toBe(false)
  const form = host.querySelector('form')!
  const field = (name: string) => form.querySelector<HTMLInputElement>(`[name="${name}"]`)!
  const submit = () => act(async () => form.requestSubmit())
  await type(field('username'), 'lan')
  await type(field('password'), 'wrong')
  await submit()
  await until(() => form.querySelector('[role="alert"]'), 'the message')
  expect(reloads).toHaveBeenCalledTimes(0)
  await type(field('password'), 'right')
  await submit()
  await until(() => reloads.mock.calls.length === 1, 'the reload')
  expect(JSON.parse(asked.at(-1)!.body as string)).toEqual({ username: 'lan', password: 'right' })
  expect(localStorage).toHaveLength(0)
  expect(sessionStorage).toHaveLength(0)
})

test('passwordAuth: signing out asks the server, also when the session was over; a failure keeps the page', async () => {
  const auth = passwordAuth({ user: '/me', login: '/login', logout: '/logout' })
  serve({ 'POST /logout': new Response(null, { status: 204 }) })
  await auth.logout()
  serve({ 'POST /logout': new Response('', { status: 401 }) })
  await auth.logout()
  expect(reloads).toHaveBeenCalledTimes(2)
  serve({ 'POST /logout': new TypeError('Failed to fetch') })
  expect(await failure(Promise.resolve(auth.logout()))).toBeInstanceOf(ApiError)
  expect(reloads).toHaveBeenCalledTimes(2)
})

test('createApi: problem+json, { error } and the rest give the same ApiError', async () => {
  const fields = { email: 'Already in use' }
  const cases: [Response, Partial<ApiError>][] = [
    [
      json({ type: 'https://example.com/invalid', title: 'Invalid', detail: 'Check the form', errors: [{ pointer: '#/email', detail: 'Already in use' }] }, 422, 'application/problem+json'),
      { status: 422, message: 'Check the form', code: 'https://example.com/invalid', fields }
    ],
    [json({ title: 'Invalid', errors: { email: ['Already in use', 'Too long'] } }, 400), { status: 400, message: 'Invalid', fields }],
    [json({ error: 'Check the form' }, 422), { status: 422, message: 'Check the form', fields: {} }],
    [json({ error: { code: 'invalid', message: 'Check the form', fields } }, 422), { status: 422, message: 'Check the form', code: 'invalid', fields }],
    [new Response('<h1>Bad gateway</h1>', { status: 502, headers: { 'Content-Type': 'text/html' } }), { status: 502, message: 'HTTP 502', fields: {} }]
  ]
  for (const [answer, expected] of cases) {
    serve({ 'POST /users': answer })
    const error = await failure(createApi().post('/users', {}))
    expect(error).toBeInstanceOf(ApiError)
    expect(error).toMatchObject(expected)
  }
  serve({ 'GET /users': new TypeError('Failed to fetch') })
  expect(await failure(createApi().get('/users'))).toMatchObject({ name: 'ApiError', status: 0, code: 'network' })
  serve({ 'GET /users': new Response('<!doctype html>', { headers: { 'Content-Type': 'text/html' } }) })
  expect(await failure(createApi().get('/users'))).toMatchObject({ name: 'ApiError', status: 200, code: 'not-json' })
})

test('createApi: the CSRF token goes with changes only, and to no other site', async () => {
  document.cookie = 'csrf=a%2Bb'
  serve({ 'GET /api/orders?status=new&id=1&id=2': json([]), 'POST /api/orders': json({ id: 7 }), 'POST /api/files': json({}) })
  const api = createApi({ baseUrl: '/api/', csrf: { cookie: 'csrf' } })
  expect(await api.get('/orders', { query: { status: 'new', id: [1, 2], page: undefined } })).toEqual([])
  expect(asked[0].headers.has('X-CSRF-Token')).toBe(false)
  expect(await api.post('/orders', { item: 1 })).toEqual({ id: 7 })
  expect(asked[1].headers.get('X-CSRF-Token')).toBe('a+b')
  // The browser writes the Content-Type of a form: it knows the boundary
  await api.post('/files', new FormData())
  expect(asked[2].headers.has('Content-Type')).toBe(false)
  for (const path of ['//evil.example/x', 'https://evil.example/x', '/\\evil.example']) {
    expect(await failure(createApi({ csrf: { cookie: 'csrf' } }).post(path))).toBeInstanceOf(TypeError)
  }
  expect(asked).toHaveLength(3)
})

test('a request led to a sign-in page elsewhere looks like no answer: the frame asks once who is there', async () => {
  serve({ 'GET /api/orders': new TypeError('Failed to fetch') })
  let user: typeof LAN | null = LAN
  const getUser = mock(async () => user)
  const auth: AdminAuth = { getUser, logout: () => {} }
  const api = createApi({ baseUrl: '/api', auth, headers: () => ({ 'X-Requested-With': 'my-console' }) })
  const host = await app(auth)
  // The network alone: still signed in
  await act(async () => void (await failure(api.get('/orders'))))
  expect(getUser).toHaveBeenCalledTimes(2)
  expect(host.textContent).not.toContain('Your session has ended')
  user = null
  await act(async () => void (await Promise.all([failure(api.get('/orders')), failure(api.get('/orders'))])))
  await until(() => host.textContent!.includes('Your session has ended'), 'the notice')
  expect(getUser).toHaveBeenCalledTimes(3)
})

test('an API client of your own can end the session, or ask about it', async () => {
  let user: typeof LAN | null = LAN
  const auth: AdminAuth = { getUser: async () => user, logout: () => {} }
  const host = await app(auth)
  await act(async () => checkSession(auth))
  expect(host.textContent).not.toContain('Your session has ended')
  user = null
  await act(async () => checkSession(auth))
  expect(host.textContent).toContain('Your session has ended')
  const other: AdminAuth = { getUser: async () => LAN, logout: () => {} }
  await cleanup()
  const again = await app(other)
  await act(async () => expireSession(other))
  expect(again.textContent).toContain('Your session has ended')
})

test('accessAuth asks Access in its own words, whatever header the API wants', async () => {
  serve({ 'GET /api/me': json(LAN) })
  await accessAuth({ user: '/api/me', headers: () => ({ 'X-Requested-With': 'my-console', 'X-App': '1' }) }).getUser()
  expect(asked[0].headers.get('X-Requested-With')).toBe('XMLHttpRequest')
  expect(asked[0].headers.get('X-App')).toBe('1')
})

test('createApi: a failure keeps the request id, and an answer cut off midway is an ApiError too', async () => {
  serve({ 'GET /users': new Response('{"title":"Down"}', { status: 503, headers: { 'X-Request-Id': 'req-7' } }) })
  expect(await failure(createApi().get('/users'))).toMatchObject({ status: 503, message: 'Down', requestId: 'req-7' })
  serve({ 'GET /users': () => new Response(new ReadableStream({ start: (stream) => stream.error(new TypeError('terminated')) })) })
  expect(await failure(createApi().get('/users'))).toMatchObject({ name: 'ApiError', status: 0, code: 'network' })
})
