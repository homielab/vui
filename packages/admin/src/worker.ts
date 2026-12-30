// For a Cloudflare Worker, not for the browser: no React, no DOM.

const TOKEN = 'cf-access-jwt-assertion'

/** What the browser may see of an answer. Anything else could tell about the server behind. */
const ANSWER_HEADERS = [
  'accept-ranges', 'allow', 'cache-control', 'content-disposition', 'content-encoding', 'content-language', 'content-length',
  'content-range', 'content-type', 'etag', 'expires', 'last-modified', 'location', 'retry-after', 'vary', 'x-request-id'
]

export interface AccessProxyOptions {
  /** Where requests go: 'https://api.example.com/v1'. Its path takes the place of the prefix. */
  upstream: string
  /** The paths to pass on: '/api' stands for /api and all under it, not /apis. */
  prefix: string
  /** Default: GET, HEAD, POST, PUT, PATCH, DELETE. */
  methods?: readonly string[]
  /** Sent to the upstream only, e.g. an Access service token. Keep the values in secrets. */
  headers?: Record<string, string>
  /**
   * The only headers of the browser to pass on, e.g. ['Accept', 'Content-Type', 'X-Requested-With'].
   * The Access token, X-Forwarded-Host and X-Forwarded-Proto always go; the visitor's address only with
   * 'X-Forwarded-For' in the list. Default: all of them, without the cookies and claims of Access.
   */
  forwardHeaders?: readonly string[]
  /** More headers of the upstream to let through, e.g. ['Set-Cookie', 'X-Total-Count']. */
  exposeHeaders?: readonly string[]
  /**
   * The largest request body in bytes, 413 beyond it. Default 1 MB. It is held in memory, of which
   * a Worker has 128 MB. By path (that of the browser,
   * with the prefix) for uploads: (path) => (path === '/api/photos' ? 10 << 20 : 1 << 20).
   */
  maxBody?: number | ((path: string) => number)
  /**
   * Milliseconds the upstream has to start its answer once it is sent the request, 504 beyond them. Default 60000. An answer
   * that has started, a long download or an event stream, is never cut.
   */
  timeout?: number
}

/** On every answer: its type is not to be guessed, and it is not for search engines. */
const GUARDS = { 'X-Content-Type-Options': 'nosniff', 'X-Robots-Tag': 'noindex, nofollow' }

function problem(status: number, title: string, headers?: Record<string, string>) {
  return new Response(JSON.stringify({ title, status }), {
    status,
    headers: { ...GUARDS, 'Content-Type': 'application/problem+json', 'Cache-Control': 'no-store', ...headers }
  })
}

/** Whether a server that decodes the path once more would climb out of the prefix. */
function climbs(path: string) {
  let seen = path
  for (let round = 0; round < 3; round++) {
    if (/(^|[/\\])\.\.?([/\\;]|$)/.test(seen)) return true
    let next
    try {
      next = decodeURIComponent(seen)
    } catch {
      return round === 0
    }
    if (next === seen) return false
    seen = next
  }
  return false
}

/** A request that changes something must come from the app itself: Access signs in by cookie. */
function isForeign(request: Request, origin: string) {
  if (/^(GET|HEAD)$/.test(request.method)) return false
  const site = request.headers.get('Sec-Fetch-Site')
  if (site) return site !== 'same-origin'
  const from = request.headers.get('Origin')
  return from !== null && from !== origin
}

/**
 * The whole body, or null when it is over the limit. Read before anything is sent, so a slow
 * upload does not use up the time the upstream has to answer.
 */
async function bodyWithin(request: Request, limit: number): Promise<{ body: Blob | null } | null> {
  if (!request.body) return { body: null }
  if (Number(request.headers.get('Content-Length')) > limit) return null
  const reader = request.body.getReader()
  const parts: Uint8Array<ArrayBuffer>[] = []
  let size = 0
  for (;;) {
    const { done, value } = await reader.read()
    if (done) return { body: new Blob(parts) }
    size += value.byteLength
    if (size > limit) {
      await reader.cancel()
      return null
    }
    parts.push(value)
  }
}

function headersFor(request: Request, url: URL, own: Record<string, string>, passed: ReadonlySet<string> | null) {
  const headers = new Headers(request.headers)
  for (const name of [...headers.keys()]) {
    // Of what Access says, only the token can be checked; the rest anyone could have written
    if (name.startsWith('cf-access-') && name !== TOKEN) headers.delete(name)
  }
  const cookies = (headers.get('Cookie') ?? '').split(/;\s*/).filter((one) => one && !/^CF_/i.test(one))
  if (cookies.length) headers.set('Cookie', cookies.join('; '))
  else headers.delete('Cookie')
  const ip = headers.get('CF-Connecting-IP')
  if (ip) headers.set('X-Forwarded-For', ip)
  else headers.delete('X-Forwarded-For')
  if (passed) {
    for (const name of [...headers.keys()]) if (name !== TOKEN && !passed.has(name)) headers.delete(name)
  }
  headers.set('X-Forwarded-Host', url.host)
  headers.set('X-Forwarded-Proto', url.protocol.slice(0, -1))
  for (const [name, value] of Object.entries(own)) headers.set(name, value)
  return headers
}

/**
 * Passes the API requests of an app behind Cloudflare Access on to its server, with the token
 * Access gave (Cf-Access-Jwt-Assertion). Answers null for other paths, so the Worker goes on:
 *
 *   accessProxy({ upstream: env.API, prefix: '/api' })(request) ?? env.ASSETS.fetch(request)
 *
 * It does not check the token: the server must, on every request.
 */
export function accessProxy({
  upstream,
  prefix,
  methods = ['GET', 'HEAD', 'POST', 'PUT', 'PATCH', 'DELETE'],
  headers: own = {},
  forwardHeaders,
  exposeHeaders = [],
  maxBody = 1 << 20,
  timeout = 60_000
}: AccessProxyOptions): (request: Request) => Promise<Response> | null {
  const target = new URL(upstream)
  if (!/^https?:$/.test(target.protocol)) throw new TypeError(`accessProxy: upstream must be an http(s) address: ${upstream}`)
  if (!prefix.startsWith('/')) throw new TypeError(`accessProxy: prefix must start with '/': ${prefix}`)
  const from = prefix.replace(/\/+$/, '')
  const to = target.pathname.replace(/\/+$/, '')
  const allowed = methods.map((method) => method.toUpperCase())
  const shown = new Set([...ANSWER_HEADERS, ...exposeHeaders.map((name) => name.toLowerCase())])
  const passed = forwardHeaders ? new Set(forwardHeaders.map((name) => name.toLowerCase())) : null
  const isUnder = (path: string, base: string) => path === base || path.startsWith(`${base}/`)

  /** A redirect inside the upstream, as the browser must see it; null when it leaves its path. */
  function relocated(location: string, asked: URL) {
    if (!URL.canParse(location, asked.href)) return null
    const url = new URL(location, asked)
    // The host alone: behind TLS, a server may take itself for plain http
    if (url.host !== target.host) return location
    return isUnder(url.pathname, to) ? from + url.pathname.slice(to.length) + url.search + url.hash : null
  }

  async function forward(request: Request, url: URL) {
    if (!allowed.includes(request.method)) return problem(405, 'Method not allowed', { Allow: allowed.join(', ') })
    if (climbs(url.pathname)) return problem(400, 'Bad path')
    if (!request.headers.get(TOKEN)) return problem(401, 'Not signed in')
    if (isForeign(request, url.origin)) return problem(403, 'Request from another site')

    // Set part by part: a path like //host must not become the host
    const asked = new URL(target.origin)
    asked.pathname = to + url.pathname.slice(from.length)
    asked.search = url.search
    let answer: Response
    const late = new AbortController()
    let timer: ReturnType<typeof setTimeout> | undefined
    try {
      const within = await bodyWithin(request, typeof maxBody === 'function' ? maxBody(url.pathname) : maxBody)
      if (!within) return problem(413, 'Request too large')
      timer = setTimeout(() => late.abort(), timeout)
      answer = await fetch(
        new Request(asked, {
          method: request.method,
          headers: headersFor(request, url, own, passed),
          body: within.body,
          redirect: 'manual',
          signal: AbortSignal.any([request.signal, late.signal])
        })
      )
    } catch {
      return late.signal.aborted ? problem(504, 'The server took too long to answer') : problem(502, 'The server did not answer')
    } finally {
      clearTimeout(timer)
    }

    const headers = new Headers(GUARDS)
    answer.headers.forEach((value, name) => {
      if (shown.has(name)) headers.append(name, value)
    })
    const location = headers.get('Location')
    if (location) {
      const seen = relocated(location, asked)
      if (seen === null) headers.delete('Location')
      else headers.set('Location', seen)
    }
    if (!headers.has('Cache-Control')) headers.set('Cache-Control', 'no-store')
    return new Response(answer.body, { status: answer.status, headers })
  }

  return (request) => {
    const url = new URL(request.url)
    return isUnder(url.pathname, from) ? forward(request, url) : null
  }
}
