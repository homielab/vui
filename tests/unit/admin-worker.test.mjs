// accessProxy() of @homielab/vui-admin/worker, from its build (bun run build:admin-package):
// what it passes on, what it refuses, and what the browser gets to see.
import assert from 'node:assert/strict'
import { afterEach, beforeEach, test } from 'node:test'

import { accessProxy } from '../../packages/admin/dist/worker.js'

const { fetch } = globalThis
let sent = []
let answer
beforeEach(() => {
  sent = []
  answer = () => Response.json({ ok: true })
  globalThis.fetch = async (request) => {
    sent.push(request)
    return answer()
  }
})
afterEach(() => {
  globalThis.fetch = fetch
})

const SIGNED_IN = { 'Cf-Access-Jwt-Assertion': 'the.jwt.token' }
const ask = (path, { headers, ...init } = {}, options = {}) =>
  accessProxy({ upstream: 'https://api.internal.example/v1', prefix: '/api', ...options })(
    new Request(`https://admin.example.com${path}`, { headers: { ...SIGNED_IN, ...headers }, ...init })
  )

test('only paths under the prefix are its own; the path of the upstream takes its place', async () => {
  for (const path of ['/', '/apis/orders', '/ap', '/orders/api/']) assert.equal(ask(path), null)
  for (const [path, url] of [
    ['/api', '/v1'],
    ['/api/orders/7?status=new&q=%C4%91', '/v1/orders/7?status=new&q=%C4%91'],
    ['/api//evil.example/x', '/v1//evil.example/x']
  ]) {
    assert.equal((await ask(path)).status, 200)
    assert.equal(sent.at(-1).url, `https://api.internal.example${url}`)
  }
  await ask('/api//evil.example/x', {}, { upstream: 'https://api.internal.example' })
  assert.equal(new URL(sent.at(-1).url).host, 'api.internal.example')
})

test('a path that would climb out of the prefix once decoded is refused', async () => {
  for (const path of ['/api/..%2fadmin', '/api/%2e%2e%5cadmin', '/api/x%252f..%252f..%252fadmin', '/api/%zz']) {
    assert.equal((await ask(path)).status, 400, path)
  }
  // The address parser has already taken these out of the prefix
  assert.equal(ask('/api/../admin'), null)
  assert.equal((await ask('/api/files/a..b.txt')).status, 200)
  assert.equal(sent.length, 1)
})

test('only the methods allowed go through', async () => {
  const refused = await ask('/api/orders', { method: 'DELETE' }, { methods: ['get', 'POST'] })
  assert.equal(refused.status, 405)
  assert.equal(refused.headers.get('Allow'), 'GET, POST')
  assert.equal(sent.length, 0)
  const allowed = await ask('/api/orders', { method: 'POST', body: '{"item":1}', headers: { 'Content-Type': 'application/json' } }, { methods: ['get', 'POST'] })
  assert.equal(allowed.status, 200)
  assert.equal(sent[0].method, 'POST')
  assert.equal(await sent[0].text(), '{"item":1}')
})

test('the token of Access goes along; what anyone could have written does not', async () => {
  await ask(
    '/api/orders',
    {
      headers: {
        'Cf-Access-Authenticated-User-Email': 'boss@example.com',
        'CF-Access-Client-Id': 'mine',
        'CF-Connecting-IP': '203.0.113.7',
        'X-Forwarded-For': '10.0.0.1',
        Cookie: 'CF_Authorization=the.jwt.token; csrf=abc'
      }
    },
    { headers: { 'X-Proxy-Key': 'k' } }
  )
  const { headers } = sent[0]
  assert.equal(headers.get('Cf-Access-Jwt-Assertion'), 'the.jwt.token')
  assert.equal(headers.has('Cf-Access-Authenticated-User-Email'), false)
  assert.equal(headers.has('CF-Access-Client-Id'), false)
  assert.equal(headers.get('X-Forwarded-For'), '203.0.113.7')
  assert.equal(headers.get('Cookie'), 'csrf=abc')
  assert.equal(headers.get('X-Proxy-Key'), 'k')
})

test('without a token, or from another site, nothing is passed on', async () => {
  const anonymous = await accessProxy({ upstream: 'https://api.internal.example', prefix: '/api' })(new Request('https://admin.example.com/api/orders'))
  assert.equal(anonymous.status, 401)
  assert.equal(anonymous.headers.get('Content-Type'), 'application/problem+json')
  for (const headers of [{ 'Sec-Fetch-Site': 'cross-site' }, { 'Sec-Fetch-Site': 'same-site' }, { Origin: 'https://evil.example' }]) {
    assert.equal((await ask('/api/orders', { method: 'POST', headers })).status, 403)
  }
  assert.equal(sent.length, 0)
  assert.equal((await ask('/api/orders', { method: 'POST', headers: { Origin: 'https://admin.example.com' } })).status, 200)
})

test('the browser sees no header of the server behind, unless it is let through', async () => {
  const internal = { 'X-Powered-By': 'Go', Server: 'api-3', 'X-Internal-Trace': '1', 'Cf-Access-Jwt-Assertion': 'x', 'Set-Cookie': 'sid=1' }
  answer = () => new Response('{}', { headers: { 'Content-Type': 'application/json', ETag: '"7"', 'X-Total-Count': '40', ...internal } })
  const plain = await ask('/api/orders')
  for (const name of [...Object.keys(internal), 'X-Total-Count']) assert.equal(plain.headers.has(name), false, name)
  assert.equal(plain.headers.get('ETag'), '"7"')
  assert.equal(plain.headers.get('Cache-Control'), 'no-store')
  const more = await ask('/api/orders', {}, { exposeHeaders: ['X-Total-Count', 'Set-Cookie'] })
  assert.equal(more.headers.get('X-Total-Count'), '40')
  assert.deepEqual(more.headers.getSetCookie(), ['sid=1'])
})

test('a redirect does not name the server behind, and a server that is down gives no detail', async () => {
  const to = async (location) => {
    answer = () => new Response(null, { status: 303, headers: { Location: location } })
    return (await ask('/api/orders')).headers.get('Location')
  }
  assert.equal(await to('/v1/orders/8?new=1'), '/api/orders/8?new=1')
  assert.equal(await to('https://api.internal.example/v1/orders/8'), '/api/orders/8')
  assert.equal(await to('https://api.internal.example/secret'), null)
  // A server behind TLS that thinks it speaks plain http
  assert.equal(await to('http://api.internal.example/v1/orders/8'), '/api/orders/8')
  assert.equal(await to('http://['), null)
  assert.equal(await to('https://files.example.com/8.pdf'), 'https://files.example.com/8.pdf')
  answer = () => {
    throw new Error('connect ECONNREFUSED 10.0.0.5')
  }
  const down = await ask('/api/orders')
  assert.equal(down.status, 502)
  assert.doesNotMatch(await down.text(), /10\.0\.0\.5/)
})

test('a body over the limit is refused before anything is sent, also when it does not say its length', async () => {
  const limits = { maxBody: (path) => (path === '/api/photos' ? 8 : 4) }
  const post = (path, body, headers) => ask(path, { method: 'POST', body, headers, duplex: 'half' }, limits)
  const unmeasured = (text) => new Blob([text]).stream()
  assert.equal((await post('/api/orders', '12345', { 'Content-Length': '5' })).status, 413)
  assert.equal((await post('/api/orders', unmeasured('12345'))).status, 413)
  assert.equal(sent.length, 0)
  assert.equal((await post('/api/photos', unmeasured('12345'))).status, 200)
  assert.equal(await sent[0].text(), '12345')
  assert.equal((await post('/api/orders', '1234', { 'Content-Length': '4' })).status, 200)
  assert.equal(await sent[1].text(), '1234')
  // The limit when none is given
  assert.equal((await ask('/api/orders', { method: 'POST', body: 'x'.repeat((1 << 20) + 1) })).status, 413)
})

test('a server that does not start its answer in time is given up; one that has started is not cut', async () => {
  globalThis.fetch = (request) => new Promise((_, fail) => request.signal.addEventListener('abort', () => fail(request.signal.reason)))
  assert.equal((await ask('/api/orders', {}, { timeout: 5 })).status, 504)
  let signal
  let feed
  globalThis.fetch = async (request) => {
    signal = request.signal
    return new Response(new ReadableStream({ start: (stream) => void (feed = stream) }), { headers: { 'Content-Type': 'text/event-stream' } })
  }
  const events = await ask('/api/events', {}, { timeout: 5 })
  await new Promise((resolve) => setTimeout(resolve, 20))
  assert.equal(signal.aborted, false)
  feed.enqueue(new TextEncoder().encode('data: 1'))
  feed.close()
  assert.equal(await events.text(), 'data: 1')
})

test('every answer, its own too, is kept from type guessing and from search engines', async () => {
  for (const answered of [await ask('/api/orders'), await ask('/api/orders', { method: 'PUT' }, { methods: ['GET'] })]) {
    assert.equal(answered.headers.get('X-Content-Type-Options'), 'nosniff')
    assert.equal(answered.headers.get('X-Robots-Tag'), 'noindex, nofollow')
  }
})

test('a slow upload does not use up the time the server has to answer', async () => {
  const body = new ReadableStream({
    async start(stream) {
      for (const part of ['ab', 'cd']) {
        await new Promise((resolve) => setTimeout(resolve, 30))
        stream.enqueue(new TextEncoder().encode(part))
      }
      stream.close()
    }
  })
  globalThis.fetch = async (request) => {
    request.signal.throwIfAborted()
    return new Response(await request.text())
  }
  const answered = await ask('/api/files', { method: 'POST', body, duplex: 'half', headers: { 'Content-Length': '4' } }, { timeout: 20 })
  assert.equal(await answered.text(), 'abcd')
})

test('forwardHeaders: only the headers named go on, with the token and where the request came from', async () => {
  const headers = { Accept: 'application/json', 'X-Requested-With': 'XMLHttpRequest', Cookie: 'CF_Authorization=secret; theme=dark', Authorization: 'Bearer x', 'X-Odd': '1', 'CF-Connecting-IP': '203.0.113.7' }
  await ask('/api/orders', { headers }, { forwardHeaders: ['accept', 'X-Requested-With'], headers: { 'X-Service': 'admin' } })
  assert.deepEqual([...sent[0].headers.keys()].sort(), [
    'accept', 'cf-access-jwt-assertion', 'x-forwarded-host', 'x-forwarded-proto', 'x-requested-with', 'x-service'
  ])
  // The visitor's address goes only when asked for
  await ask('/api/orders', { headers }, { forwardHeaders: ['X-Forwarded-For'] })
  assert.equal(sent[1].headers.get('x-forwarded-for'), '203.0.113.7')
  // A site of its own is still refused, though what tells it apart is not passed on
  const foreign = await ask('/api/orders', { method: 'POST', headers: { Origin: 'https://evil.example' } }, { forwardHeaders: ['accept'] })
  assert.equal(foreign.status, 403)
})
