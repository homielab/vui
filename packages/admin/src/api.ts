// fetch() for the app's own JSON API: the CSRF header, the end of the session, one kind of error.
import { sessionOf, type AdminAuth, type AdminUser } from './session.js'

type Json = Record<string, unknown>

const isObject = (value: unknown): value is Json => typeof value === 'object' && value !== null && !Array.isArray(value)
const text = (...values: unknown[]) => values.find((value): value is string => typeof value === 'string' && value !== '')

/** '#/items/0/name' (a JSON pointer) and ['items', 0, 'name'] → 'items.0.name' */
function fieldName(value: unknown) {
  if (Array.isArray(value)) return value.join('.')
  return typeof value === 'string' ? value.replace(/^#?\//, '').replaceAll('/', '.') : ''
}

/** [{ pointer, detail }], [{ field, message }] and { field: 'message' } or { field: ['message'] }. */
function fieldErrors(errors: unknown) {
  const fields: Record<string, string> = {}
  const add = (name: string, message: string | undefined) => {
    if (name && message) fields[name] ??= message
  }
  if (Array.isArray(errors)) {
    for (const item of errors.filter(isObject)) {
      add(fieldName(item.pointer ?? item.field ?? item.path ?? item.name), text(item.detail, item.message))
    }
  } else if (isObject(errors)) {
    for (const [name, value] of Object.entries(errors)) add(name, text(...(Array.isArray(value) ? value : [value])))
  }
  return fields
}

export interface ApiErrorOptions {
  /** The HTTP status; 0 when no answer came. */
  status: number
  code?: string
  fields?: Record<string, string>
  body?: unknown
  requestId?: string
  cause?: unknown
}

/** Every failure of createApi(), whatever shape the server gives its errors. */
export class ApiError extends Error {
  /** The HTTP status; 0 when no answer came. */
  readonly status: number
  /** The server's own code or problem type, if it gave one. */
  readonly code?: string
  /** A message for each field that is wrong, by its name: { email: 'Already in use' }. */
  readonly fields: Record<string, string>
  /** The answer as it came. */
  readonly body: unknown
  /** The X-Request-Id of the answer, to find it in the server's log. */
  readonly requestId?: string

  constructor(message: string, { status, code, fields = {}, body, requestId, cause }: ApiErrorOptions) {
    super(message, { cause })
    this.name = 'ApiError'
    this.status = status
    this.code = code
    this.fields = fields
    this.body = body
    this.requestId = requestId
  }
}

const requestIdOf = (headers: Headers) => headers.get('X-Request-Id') ?? undefined

/** problem+json (RFC 9457), { error: 'message' }, { error: { message, code, fields } } or plain text. */
function toError({ status, headers }: Response, raw: string) {
  const type = headers.get('Content-Type') ?? ''
  let body: unknown = raw
  try {
    body = JSON.parse(raw)
  } catch {
    // Not JSON: a page of a proxy, or plain text
  }
  const outer = isObject(body) ? body : {}
  const inner = isObject(outer.error) ? outer.error : outer
  const plain = type.startsWith('text/plain') && raw.length < 300 ? raw.trim() : ''
  const message = text(inner.detail, inner.message, inner.error_description, inner.title, inner.error, plain)
  return new ApiError(message ?? `HTTP ${status}`, {
    status,
    code: text(inner.code, inner.type),
    fields: { ...fieldErrors(inner.errors), ...fieldErrors(inner.fields) },
    body,
    requestId: requestIdOf(headers)
  })
}

export interface ApiOptions {
  /** Before every path: '/api', or 'https://api.example.com'. Default: none. */
  baseUrl?: string
  /**
   * The cookie in which the server leaves its CSRF token, sent back in a header (X-CSRF-Token
   * unless you name another) with every request that changes something.
   */
  csrf?: { cookie: string; header?: string }
  /** More headers, asked for on every request. */
  headers?: () => HeadersInit
  /** As in fetch(). 'include' for an API on another origin that knows the user by cookie. */
  credentials?: RequestCredentials
}

export interface CreateApiOptions extends ApiOptions {
  /**
   * The adapter in your config. A 401 then tells the frame that the session has ended. When no
   * answer comes at all, getUser() is asked once whether that is why.
   */
  auth?: AdminAuth
}

export interface ApiRequest {
  /** What comes after the '?'. null and undefined are left out; a list repeats its name. */
  query?: Record<string, string | number | boolean | null | undefined | readonly (string | number)[]>
  headers?: HeadersInit
  signal?: AbortSignal
}

export interface Api {
  get: <T>(path: string, options?: ApiRequest) => Promise<T>
  post: <T>(path: string, body?: unknown, options?: ApiRequest) => Promise<T>
  put: <T>(path: string, body?: unknown, options?: ApiRequest) => Promise<T>
  patch: <T>(path: string, body?: unknown, options?: ApiRequest) => Promise<T>
  delete: <T>(path: string, options?: ApiRequest) => Promise<T>
  /** The Response itself, for a file or a stream. Fails like the others. */
  raw: (method: string, path: string, body?: unknown, options?: ApiRequest) => Promise<Response>
}

function cookie(name: string) {
  const pair = document.cookie.split('; ').find((one) => one.startsWith(`${name}=`))
  const value = pair?.slice(name.length + 1)
  try {
    return value && decodeURIComponent(value)
  } catch {
    return value
  }
}

function address(baseUrl: string, path: string, query: ApiRequest['query'] = {}) {
  // '//host' and 'https://host' would send the CSRF token to somebody else
  if (!/^\/(?![/\\])/.test(path)) throw new TypeError(`createApi: a path starts with one '/': ${path}`)
  const params = new URLSearchParams()
  for (const [name, value] of Object.entries(query)) {
    for (const one of Array.isArray(value) ? value : [value]) if (one != null) params.append(name, String(one))
  }
  const search = params.toString()
  return baseUrl.replace(/\/+$/, '') + path + (search && (path.includes('?') ? '&' : '?') + search)
}

/** Sent as they are: fetch() knows their Content-Type. */
const isEncoded = (body: unknown): body is FormData | URLSearchParams | Blob | ArrayBuffer =>
  [FormData, URLSearchParams, Blob, ArrayBuffer].some((kind) => body instanceof kind)

export function createApi({ baseUrl = '', csrf, headers: more, credentials, auth }: CreateApiOptions = {}): Api {
  /** Why no answer came. Cancelled by the app itself: not a failure of the API. */
  const lost = (error: unknown, signal: AbortSignal | undefined) => {
    if (signal?.aborted) return error
    // A redirect to a sign-in page on another site looks like a network error
    if (auth && navigator.onLine) void sessionOf(auth).check()
    return new ApiError(error instanceof Error ? error.message : 'No answer', { status: 0, code: 'network', cause: error })
  }

  const raw: Api['raw'] = async (method, path, body, { query, headers: own, signal } = {}) => {
    const url = address(baseUrl, path, query)
    const headers = new Headers({ Accept: 'application/json' })
    // Cloudflare Access answers 401, not a redirect to its sign-in page, to requests that say this
    headers.set('X-Requested-With', 'XMLHttpRequest')
    const json = body !== undefined && !isEncoded(body)
    if (json) headers.set('Content-Type', 'application/json')
    const token = csrf && !/^(GET|HEAD)$/i.test(method) && cookie(csrf.cookie)
    if (token) headers.set(csrf.header ?? 'X-CSRF-Token', token)
    for (const extra of [more?.(), own]) new Headers(extra).forEach((value, name) => headers.set(name, value))

    let response: Response
    try {
      response = await fetch(url, {
        method,
        headers,
        body: json ? JSON.stringify(body) : (body as BodyInit | undefined),
        credentials,
        signal
      })
    } catch (error) {
      throw lost(error, signal)
    }
    if (response.ok) return response
    if (response.status === 401 && auth) sessionOf(auth).expire()
    throw toError(response, await response.text().catch(() => ''))
  }

  const send = async <T>(method: string, path: string, body?: unknown, options?: ApiRequest) => {
    const response = await raw(method, path, body, options)
    let answer: string
    try {
      answer = await response.text()
    } catch (error) {
      throw lost(error, options?.signal)
    }
    if (!answer) return undefined as T
    try {
      return JSON.parse(answer) as T
    } catch (cause) {
      // Often the app's own index.html, for an address the server does not know
      const type = response.headers.get('Content-Type') ?? 'no Content-Type'
      // Or a sign-in page the request was led to
      if (auth && response.redirected) void sessionOf(auth).check()
      throw new ApiError(`${method} ${path}: expected JSON, got ${type}`, {
        status: response.status, code: 'not-json', body: answer, requestId: requestIdOf(response.headers), cause
      })
    }
  }

  return {
    get: (path, options) => send('GET', path, undefined, options),
    post: (path, body, options) => send('POST', path, body, options),
    put: (path, body, options) => send('PUT', path, body, options),
    patch: (path, body, options) => send('PATCH', path, body, options),
    delete: (path, options) => send('DELETE', path, undefined, options),
    raw
  }
}

export interface UserOptions extends ApiOptions {
  /** The path that answers who is signed in, or 401. */
  user: string
  /** Makes the user out of the answer. Default: the answer is { name, email, picture }. */
  toUser?: (answer: unknown) => AdminUser | null
}

/** getUser() for an API that answers 401 when nobody is signed in. */
export function userFrom(api: Api, { user, toUser }: Pick<UserOptions, 'user' | 'toUser'>): AdminAuth['getUser'] {
  return async () => {
    let answer: unknown
    try {
      answer = await api.get(user)
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) return null
      throw error
    }
    if (toUser) return toUser(answer)
    if (!isObject(answer) || !text(answer.name, answer.email)) {
      throw new Error(`${user} gave no name or email: pass toUser to read its answer`)
    }
    return { name: text(answer.name), email: text(answer.email), picture: text(answer.picture) }
  }
}
