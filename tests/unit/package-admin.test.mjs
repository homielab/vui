// @homielab/vui-admin as people install it: packed as for npm, unpacked beside its peers in a
// node_modules folder, then type-checked and bundled in an app of two pages. Needs dist/,
// packages/react/dist/ and packages/admin/dist/ built (bun run build:all).
import assert from 'node:assert/strict'
import { execFile, execFileSync } from 'node:child_process'
import { cp, mkdir, mkdtemp, readdir, readFile, rm, symlink, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { after, before, test } from 'node:test'
import { fileURLToPath } from 'node:url'
import { promisify } from 'node:util'

const run = promisify(execFile)
const root = fileURLToPath(new URL('../..', import.meta.url))
const json = async (file) => JSON.parse(await readFile(path.join(root, file), 'utf8'))
let dir

before(async () => {
  dir = await mkdtemp(path.join(tmpdir(), 'vui-admin-pack-'))
  const modules = path.join(dir, 'node_modules')
  for (const name of ['react', 'admin']) {
    const installed = path.join(modules, `@homielab/vui-${name}`)
    const tarball = path.join(dir, `${name}.tgz`)
    await mkdir(installed, { recursive: true })
    execFileSync('bun', ['pm', 'pack', '--ignore-scripts', '--quiet', '--filename', tarball], { cwd: path.join(root, 'packages', name) })
    execFileSync('tar', ['-xzf', tarball, '-C', installed, '--strip-components=1'])
  }
  await symlink(root, path.join(modules, '@homielab/vui'))
  for (const name of ['react', 'react-dom', '@base-ui/react', '@tanstack/react-router', '@types/react', '@types/react-dom']) {
    await mkdir(path.dirname(path.join(modules, name)), { recursive: true })
    await symlink(path.join(root, 'node_modules', name), path.join(modules, name))
  }
  await writeFile(path.join(dir, 'package.json'), '{ "type": "module" }')
})

after(() => rm(dir, { recursive: true, force: true }))

const bundle = async (file, ...options) =>
  (await run('bun', ['build', path.join(dir, file), '--external', 'react', '--external', 'react-dom', '--external', '@base-ui/react', '--external', '@tanstack/react-router', ...options], { maxBuffer: 1e8 })).stdout

test('it is released with @homielab/vui and vui-react, at their version', async () => {
  const [{ version }, own] = await Promise.all([json('package.json'), json('packages/admin/package.json')])
  assert.equal(own.version, version)
  assert.equal(own.peerDependencies['@homielab/vui'], `^${version}`)
  assert.equal(own.peerDependencies['@homielab/vui-react'], `^${version}`)
})

test('an app of two pages on TanStack Router type-checks and bundles', async () => {
  await writeFile(
    path.join(dir, 'app.tsx'),
    `import { createRootRoute, createRoute, createRouter, Outlet, RouterProvider } from '@tanstack/react-router'
import { accessAuth, AdminProvider, AdminShell, createApi, cursorPages, DataTable, NotFoundPage, Page, passwordAuth, useBreadcrumb, useDataTable, type AdminAuth, type AdminConfig } from '@homielab/vui-admin'
import { RouteErrorPage, tanstackRouter } from '@homielab/vui-admin/tanstack-router'
import { HouseIcon } from '@homielab/vui-react/icons'

const auth = passwordAuth({ baseUrl: '/api', user: '/me', login: '/login', logout: '/logout' })
export const others: AdminAuth[] = [accessAuth({ user: '/api/me' }), { getUser: async () => null, logout: () => {} }]
export const api = createApi({ baseUrl: '/api', auth })

const config: AdminConfig = {
  auth,
  name: 'Shop',
  locale: 'en',
  router: tanstackRouter,
  menu: [{ items: [
    { href: '/', label: 'Overview', icon: <HouseIcon size={16} /> },
    { href: '/orders', label: 'Orders', badge: { count: 3, label: '3 to confirm' } }
  ] }]
}
// @ts-expect-error the types are real: a badge needs words for screen readers
config.menu[0].items[1].badge = { count: 3 }

const root = createRootRoute({
  component: () => <AdminProvider config={config}><AdminShell><Outlet /></AdminShell></AdminProvider>
})
const overview = createRoute({ getParentRoute: () => root, path: '/', component: () => <h1>Overview</h1> })
const orders = createRoute({ getParentRoute: () => root, path: '/orders', component: function Orders() {
  useBreadcrumb([{ label: 'New' }])
  const table = useDataTable({
    pages: cursorPages(({ cursor, limit, signal }) => api.get<{ items: { id: string; total: number }[]; next_cursor: string | null }>('/orders', { query: { cursor, limit }, signal })),
    columns: [{ id: 'id', header: 'Order', value: (row) => row.id }],
    rowId: (row) => row.id
  })
  return <Page title='Orders'><DataTable table={table} label='Orders' /></Page>
} })
const router = createRouter({
  routeTree: root.addChildren([overview, orders]),
  defaultErrorComponent: RouteErrorPage,
  defaultNotFoundComponent: () => <NotFoundPage />
})
export const App = () => <RouterProvider router={router} />
`
  )
  const compiler = { target: 'ES2022', lib: ['ES2022', 'DOM', 'DOM.Iterable'], module: 'ESNext', moduleResolution: 'Bundler', jsx: 'react-jsx', strict: true, noEmit: true, skipLibCheck: true, types: [] }
  await writeFile(path.join(dir, 'tsconfig.json'), JSON.stringify({ compilerOptions: compiler, files: ['app.tsx'] }))
  const [, code] = await Promise.all([
    run(path.join(root, 'node_modules/.bin/tsc'), ['-p', dir]).catch((error) => assert.fail(error.stdout || error.message)),
    bundle('app.tsx')
  ])
  assert.match(code, /vui-nav-menu/)
})

test('the starter project in examples/admin type-checks and bundles, with nothing copied from the registry', async () => {
  const src = path.join(dir, 'example')
  await cp(path.join(root, 'examples/admin/src'), src, { recursive: true })
  assert.deepEqual((await readdir(src)).filter((name) => ['components', 'lib'].includes(name)), [])
  // As its own tsconfig.json, but for the types of Vite, which this repo does not install
  const { compilerOptions } = await json('examples/admin/tsconfig.json')
  await writeFile(path.join(src, 'tsconfig.json'), JSON.stringify({ compilerOptions: { ...compilerOptions, types: [], noUncheckedSideEffectImports: false } }))
  const [, code] = await Promise.all([
    run(path.join(root, 'node_modules/.bin/tsc'), ['-p', src]).catch((error) => assert.fail(error.stdout || error.message)),
    bundle('example/main.tsx', '--external', '*.css')
  ])
  assert.match(code, /vui-nav-menu/)
})

test('the Worker part type-checks in a Worker and brings in no React', async () => {
  await writeFile(
    path.join(dir, 'worker.ts'),
    `import { accessProxy } from '@homielab/vui-admin/worker'
export default {
  fetch(request: Request, env: { API: string; ASSETS: { fetch: typeof fetch } }) {
    return accessProxy({ upstream: env.API, prefix: '/api', methods: ['GET', 'POST'] })(request) ?? env.ASSETS.fetch(request)
  }
}
`
  )
  const compiler = { target: 'ES2022', lib: ['ES2022', 'WebWorker'], module: 'ESNext', moduleResolution: 'Bundler', strict: true, noEmit: true, types: [] }
  await mkdir(path.join(dir, 'worker'), { recursive: true })
  await writeFile(path.join(dir, 'worker/tsconfig.json'), JSON.stringify({ compilerOptions: compiler, files: ['../worker.ts'] }))
  await run(path.join(root, 'node_modules/.bin/tsc'), ['-p', path.join(dir, 'worker')]).catch((error) => assert.fail(error.stdout || error.message))
  const code = await bundle('worker.ts')
  assert.match(code, /cf-access-jwt-assertion/)
  assert.doesNotMatch(code, /react/i)
})

test('the frame itself brings in no router', async () => {
  await writeFile(path.join(dir, 'core.ts'), `export * from '@homielab/vui-admin'\n`)
  const code = await bundle('core.ts')
  assert.match(code, /vui-nav-menu/)
  assert.doesNotMatch(code, /tanstack/)
})

test('what it exports changes only on purpose: another name or a missing one is news for every app', async () => {
  const names = async (file) => {
    const code = await readFile(path.join(root, 'packages/admin/dist', `${file}.js`), 'utf8')
    return [...code.matchAll(/export (?:const|function|class) (\w+)|export \{([^}]+)\}/g)].flatMap(([, one, list]) => one ?? list.split(',').map((name) => name.trim())).sort()
  }
  assert.deepEqual(await names('index'), [
    'AdminErrorBoundary', 'AdminProvider', 'AdminShell', 'ApiError', 'AppLink', 'AuthGuard', 'ConfirmDialog', 'DataTable', 'ErrorPage', 'FieldGrid',
    'NotFoundPage', 'OfflinePage', 'Page', 'Pager', 'RecordSheet', 'SaveBar', 'Section', 'SignInPage', 'Stat', 'Stats', 'StatusBadge', 'UserMenu',
    'accessAuth', 'checkSession', 'clientPages', 'createApi', 'createFormat', 'cursorPages', 'expireSession', 'offsetPages', 'passwordAuth', 'toast',
    'useBreadcrumb', 'useConfirm', 'useDataTable', 'useFormat', 'useLive', 'useUser'
  ])
  assert.deepEqual(await names('worker'), ['accessProxy'])
  assert.deepEqual(await names('tanstack-router'), ['RouteErrorPage', 'tanstackRouter'])
})

test('frame.css has the style of every class the package can write, and is much smaller than vui.css', async () => {
  const css = async (file, seen = new Set()) => {
    if (seen.has(file)) return ''
    seen.add(file)
    const text = await readFile(file, 'utf8')
    const parts = await Promise.all(
      [...text.matchAll(/@import '([^']+)'/g)].map(([, name]) => css(name.startsWith('.') ? path.join(path.dirname(file), name) : path.join(root, 'dist', name.replace('@homielab/vui/', '')), seen))
    )
    return parts.join('') + text.replace(/\/\*[^]*?\*\//g, '')
  }
  const frame = await css(path.join(root, 'packages/admin/dist/frame.css'))
  const whole = await css(path.join(root, 'dist/vui.css'))
  await writeFile(path.join(dir, 'frame.ts'), `export * from '@homielab/vui-admin'\n`)
  const written = new Set((await bundle('frame.ts')).match(/\bvui-[a-z0-9-]+/g))
  const styled = (text, name) => new RegExp(`\\.${name}(?![\\w-])`).test(text)
  assert.deepEqual([...written].filter((name) => styled(whole, name) && !styled(frame, name)), [])
  assert.ok(frame.length < whole.length * 0.6, `${frame.length} of ${whole.length}`)
})
