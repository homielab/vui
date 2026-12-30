// The frame of @homielab/vui-admin (packages/admin), run from its source on the built
// @homielab/vui-react (bun run build:react-package): where the menu says you are, what survives a
// reload, the drawer on narrow screens, the error, not-found and offline pages, TanStack Router.
import { afterEach, beforeEach, expect, test } from 'bun:test'
import { createMemoryHistory, createRootRoute, createRoute, createRouter, Outlet, RouterProvider } from '@tanstack/react-router'
import { act, useSyncExternalStore, type ReactNode } from 'react'

import { AdminProvider, AdminShell, NotFoundPage, toast, useBreadcrumb, useConfirm, type AdminConfig, type AdminRouter } from '../../packages/admin/src/index'
import { ContextMenuItem } from '../../packages/react/dist/ui/context-menu.js'
import { matchMenu } from '../../packages/admin/src/menu'
import { RouteErrorPage, tanstackRouter } from '../../packages/admin/src/tanstack-router'
import { cleanup, click, focus, mount, press, type, until } from './dom'

// A router of a few lines: the frame needs no more than this
let path = '/'
const listeners = new Set<() => void>()
const go = (href: string) => {
  path = href
  for (const listener of listeners) listener()
}
const router: AdminRouter = {
  Link: ({ href, onClick, ...props }) => (
    <a
      href={href}
      {...props}
      onClick={(event) => {
        onClick?.(event)
        event.preventDefault()
        go(href)
      }}
    />
  ),
  usePathname: () => useSyncExternalStore((listener) => (listeners.add(listener), () => listeners.delete(listener)), () => path),
  useNavigate: () => go
}

const config: AdminConfig = {
  name: 'Shop',
  locale: 'en',
  router,
  menu: [
    { items: [{ href: '/', label: 'Overview', icon: <svg /> }] },
    {
      label: 'Sales',
      items: [
        { href: '/orders', label: 'Orders', icon: <svg />, badge: { count: 3, label: '3 to confirm' } },
        { href: '/orders/returns', label: 'Returns' },
        { href: 'https://example.com/help', label: 'Help' }
      ]
    }
  ]
}

const app = (page: ReactNode = <h1>Page</h1>, own: Partial<AdminConfig> = {}) =>
  mount(
    <AdminProvider config={{ ...config, ...own }}>
      <AdminShell userMenu={<button type='button'>Lan</button>}>{page}</AdminShell>
    </AdminProvider>
  )
const sidebar = (host: Element) => host.querySelector<HTMLElement>('nav.vui-nav-menu')!
const marked = (nav: Element) => [...nav.querySelectorAll('[aria-current]')].map((a) => [a.getAttribute('href'), a.getAttribute('aria-current')])
const named = <T extends HTMLElement = HTMLButtonElement>(name: RegExp, within: ParentNode = document) =>
  [...within.querySelectorAll<T>('button, a')].find((el) => name.test(el.getAttribute('aria-label') ?? el.textContent ?? ''))!

function connection(online: boolean) {
  Object.defineProperty(navigator, 'onLine', { value: online, configurable: true })
  return act(async () => void window.dispatchEvent(new Event(online ? 'online' : 'offline')))
}

beforeEach(() => {
  path = '/'
  localStorage.clear()
  delete document.documentElement.dataset.theme
})
afterEach(async () => {
  await cleanup()
  delete (navigator as { onLine?: boolean }).onLine
})

test('the menu marks the item of the path: its own page, or the nearest above it, and only one', async () => {
  const nav = sidebar(await app())
  expect(marked(nav)).toEqual([['/', 'page']])
  for (const [href, item, value] of [
    ['/orders', '/orders', 'page'],
    ['/orders/', '/orders', 'page'],
    ['/orders/1042', '/orders', 'true'],
    ['/orders/returns', '/orders/returns', 'page'],
    ['/orders/returns/7', '/orders/returns', 'true']
  ]) {
    await act(async () => go(href))
    expect(marked(nav)).toEqual([[item, value]])
  }
  await act(async () => go('/ordersheet'))
  expect(marked(nav)).toEqual([])
})

test('a path matches whether or not its letters are encoded, and whatever query the item has', () => {
  const menu = [{ items: [{ href: '/đơn-hàng?mới=1', label: 'Đơn hàng' }] }]
  expect(matchMenu(menu, encodeURI('/đơn-hàng'))?.exact).toBe(true)
  expect(matchMenu(menu, '/đơn-hàng/1')?.exact).toBe(false)
})

test('the menu follows the router, and the landmarks have names', async () => {
  const host = await app()
  await click(named(/^Returns/, sidebar(host)))
  expect(marked(sidebar(host))).toEqual([['/orders/returns', 'page']])
  for (const landmark of host.querySelectorAll('nav, main')) expect(landmark.getAttribute('aria-label')).toBeTruthy()
  expect(host.querySelectorAll('main')).toHaveLength(1)
})

test('the first stop of the Tab key skips to <main>, and the page stays', async () => {
  path = '/orders'
  const host = await app()
  const first = host.querySelector<HTMLElement>('a[href], button, input, [tabindex="0"]')!
  expect(first.className).toBe('vui-skip-link')
  const before = location.href
  await focus(first)
  await press('Enter')
  expect(document.activeElement).toBe(host.querySelector('main'))
  expect([path, location.href]).toEqual(['/orders', before])
})

test('the collapsed sidebar survives a reload; its items keep their names and counts', async () => {
  let host = await app()
  await focus(named(/^Collapse/, host))
  await press('Enter')
  expect(sidebar(host).hasAttribute('data-collapsed')).toBe(true)
  await cleanup()
  host = await app()
  expect(sidebar(host).hasAttribute('data-collapsed')).toBe(true)
  const orders = sidebar(host).querySelector('a[href="/orders"]')!
  expect(orders.getAttribute('title')).toBe('Orders')
  expect(orders.querySelector('.vui-nav-menu-label')!.textContent).toBe('Orders, 3 to confirm')
  const toggle = named(/^Collapse/, host)
  expect(toggle.getAttribute('aria-pressed')).toBe('true')
  await click(toggle)
  expect(sidebar(host).hasAttribute('data-collapsed')).toBe(false)
})

test('the chosen theme survives a reload, and "System" lets go of it', async () => {
  const pick = async (name: string) => {
    await click(named(/^Theme/))
    const item = await until(() => [...document.querySelectorAll('[role="menuitemradio"]')].find((el) => el.textContent === name), name)
    await click(item)
    await until(() => named(/^Theme/).getAttribute('aria-label') === `Theme: ${name}`, `the button to say ${name}`)
  }
  await app()
  expect(named(/^Theme/).getAttribute('aria-label')).toBe('Theme: System')
  await pick('Dark')
  expect(document.documentElement.dataset.theme).toBe('dark')
  await cleanup()
  delete document.documentElement.dataset.theme
  await app()
  expect(document.documentElement.dataset.theme).toBe('dark')
  expect(named(/^Theme/).getAttribute('aria-label')).toBe('Theme: Dark')
  await pick('System')
  expect(localStorage.getItem('vui-theme')).toBeNull()
})

test('the menu button opens the menu in a drawer, which closes when an item is chosen', async () => {
  const host = await app()
  const open = named(/^Open menu/, host)
  await focus(open)
  await press('Enter')
  const drawer = await until(() => document.querySelector<HTMLElement>('[role="dialog"]'), 'the drawer')
  expect(marked(drawer)).toEqual([['/', 'page']])
  await click(named(/^Orders/, drawer))
  await until(() => !document.querySelector('[role="dialog"]'), 'the drawer to close')
  expect(path).toBe('/orders')
  expect(document.activeElement).toBe(open)
})

test('the breadcrumb goes from the menu to what the page adds, and forgets it with the page', async () => {
  function Order() {
    useBreadcrumb([{ label: 'Order 1042' }])
    return <h1>Order 1042</h1>
  }
  path = '/orders/1042'
  const Page = () => (router.usePathname() === '/orders/1042' ? <Order /> : <h1>Page</h1>)
  const host = await app(<Page />)
  const crumbs = () => [...host.querySelectorAll('.vui-breadcrumb li')].map((li) => li.textContent)
  expect(crumbs()).toEqual(['Sales', 'Orders', 'Order 1042'])
  await click(host.querySelector('.vui-breadcrumb a')!)
  expect(path).toBe('/orders')
  expect(crumbs()).toEqual(['Sales', 'Orders'])
})

test('the breadcrumb: the menu item is the current page only on its own page', async () => {
  function Return() {
    useBreadcrumb([{ label: 'Return 7' }])
    return <h1>Return 7</h1>
  }
  const Page = () => (router.usePathname() === '/orders/returns/7' ? <Return /> : <h1>Page</h1>)
  const own = { menu: [...config.menu, { items: [{ href: '/staff', label: 'Staff' }] }, { label: 'News', items: [{ href: '/news', label: 'News' }] }] }
  const host = await app(<Page />, own)
  const trail = () =>
    [...host.querySelectorAll('.vui-breadcrumb li')].map((li) => [li.textContent, li.querySelector('a')?.getAttribute('href') ?? null, li.querySelector('[aria-current]')?.getAttribute('aria-current') ?? null])
  const at = async (href: string) => {
    await act(async () => go(href))
    return trail()
  }
  expect(await at('/orders')).toEqual([['Sales', null, null], ['Orders', null, 'page']])
  expect(await at('/orders/1042')).toEqual([['Sales', null, null], ['Orders', '/orders', null]])
  expect(await at('/orders/returns/7')).toEqual([['Sales', null, null], ['Returns', '/orders/returns', null], ['Return 7', null, 'page']])
  // A group and its item of one name are said once
  expect(await at('/news/7')).toEqual([['News', '/news', null]])
  // An item without a group: nothing on its own page, the way back from a page under it
  expect(await at('/staff')).toEqual([])
  expect(await at('/staff/lan')).toEqual([['Staff', '/staff', null]])
  await click(host.querySelector('.vui-breadcrumb a')!)
  expect(path).toBe('/staff')
})

test('a page that throws leaves the frame standing; another page, or trying again, clears the error', async () => {
  let broken = true
  const Page = () => {
    if (router.usePathname() === '/' && broken) throw new Error('no such column')
    return <h1>Fine</h1>
  }
  const { error } = console
  console.error = () => {}
  const host = await app(<Page />)
  console.error = error
  const main = host.querySelector('main')!
  expect(main.querySelector('[role="alert"] h1')).toBeTruthy()
  await click(named(/^Error details/, main))
  await until(() => main.textContent!.includes('no such column'), 'the message')
  await act(async () => go('/orders'))
  expect(main.textContent).toBe('Fine')
  console.error = () => {}
  await act(async () => go('/'))
  console.error = error
  broken = false
  await click(named(/^Try again/, main))
  expect(main.textContent).toBe('Fine')
})

test('offline: a notice over the page, which stays; an error says offline and tries again by itself', async () => {
  const host = await app()
  await connection(false)
  expect(host.querySelector('[role="status"]')!.textContent).toContain('You are offline')
  expect(host.querySelector('main')!.textContent).toBe('Page')
  await cleanup()

  let loads = false
  const Page = () => {
    if (!loads) throw new TypeError('Failed to fetch')
    return <h1>Loaded</h1>
  }
  const { error } = console
  console.error = () => {}
  const main = (await app(<Page />)).querySelector('main')!
  console.error = error
  expect(main.querySelector('h1')!.textContent).toBe('You are offline')
  loads = true
  await connection(true)
  expect(main.textContent).toBe('Loaded')
})

const palette = () => document.querySelector('.vui-command')
/** Ctrl+K, or ⌘K on a Mac: the palette asks the browser which one it is on. */
const hotkey = () =>
  act(async () => {
    const mac = /Mac/.test(navigator.platform || navigator.userAgent)
    document.activeElement!.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', ctrlKey: !mac, metaKey: mac, bubbles: true, cancelable: true }))
  })
const options = () => [...document.querySelectorAll('.vui-command [role="option"]')].map((el) => el.textContent)
async function openPalette() {
  await hotkey()
  return until(() => document.querySelector<HTMLInputElement>('.vui-command-input'), 'the search field')
}

test('Ctrl+K: typing narrows the menu, Enter goes there, Esc closes and gives the focus back', async () => {
  const host = await app()
  const before = sidebar(host).querySelector<HTMLElement>('a[href="/orders"]')!
  await focus(before)
  let input = await openPalette()
  await until(() => document.activeElement === input, 'focus in the search field')
  expect(options()).toEqual(['Overview', 'Orders', 'Returns', 'Help'])
  await press('Escape')
  await until(() => !palette(), 'the palette to close')
  await until(() => document.activeElement === before, 'focus back where it was')
  expect(path).toBe('/')

  input = await openPalette()
  await type(input, 'retur')
  await until(() => options().length === 1, 'one result')
  await press('Enter')
  await until(() => !palette(), 'the palette to close')
  expect(path).toBe('/orders/returns')
  // The name of a group finds what is in it
  await type(await openPalette(), 'sales')
  await until(() => options().length === 3, 'the items of the group')
})

test('the quick search runs the commands of the app, and has a button', async () => {
  const done: string[] = []
  const host = await app(undefined, {
    commands: [
      { label: 'Print labels', keywords: ['paper'], onSelect: () => done.push('print') },
      { label: 'New orders', href: '/orders?status=new' }
    ]
  })
  const find = async (text: string) => {
    await click(named(/^Quick search/, host))
    await type(await until(() => document.querySelector<HTMLInputElement>('.vui-command-input'), 'the search field'), text)
    await until(() => options().length === 1, 'one result')
    await press('Enter')
    await until(() => !palette(), 'the palette to close')
  }
  await find('paper')
  expect([done, path]).toEqual([['print'], '/'])
  await find('new ord')
  expect(path).toBe('/orders?status=new')
})

test('a question that waits for an answer keeps the quick search closed', async () => {
  const Ask = () => {
    const confirm = useConfirm()
    return <button onClick={() => void confirm({ title: 'Delete?', description: 'For good.' })}>Delete</button>
  }
  const host = await app(<Ask />)
  await click(named(/^Delete/, host))
  await until(() => document.querySelector('[role="alertdialog"]'), 'the question')
  await hotkey()
  expect(palette()).toBeNull()
})

test('the frame speaks the language of the config', async () => {
  const en = await app(<NotFoundPage />)
  expect(en.querySelector('main h1')!.textContent).toBe('Page not found')
  await cleanup()
  const vi = await app(<NotFoundPage />, { locale: undefined })
  expect(vi.querySelector('main h1')!.textContent).toBe('Không tìm thấy trang')
  expect(sidebar(vi).getAttribute('aria-label')).toBe('Menu chính')
})

test('TanStack Router: one marked item, client navigation, not-found, and a retry that loads again', async () => {
  let loads = 0
  const root = createRootRoute({
    component: () => (
      <AdminProvider config={{ ...config, router: tanstackRouter }}>
        <AdminShell>
          <Outlet />
        </AdminShell>
      </AdminProvider>
    )
  })
  const page = (at: string, title: string) => createRoute({ getParentRoute: () => root, path: at, component: () => <h1>{title}</h1> })
  const returns = createRoute({
    getParentRoute: () => root,
    path: '/orders/returns',
    loader: () => {
      if (++loads === 1) throw new Error('first load fails')
    },
    component: () => <h1>Returns</h1>
  })
  const history = createMemoryHistory({ initialEntries: ['/orders?status=new'] })
  const app = createRouter({
    routeTree: root.addChildren([page('/', 'Overview'), page('/orders', 'Orders'), returns]),
    history,
    defaultErrorComponent: RouteErrorPage,
    defaultNotFoundComponent: () => <NotFoundPage />
  })
  const { error, warn } = console
  console.error = console.warn = () => {}
  try {
    const host = await mount(<RouterProvider router={app} />)
    const title = (text: string) => until(() => host.querySelector('main h1')?.textContent === text, text)
    await title('Orders')
    // The router's own idea of an active link does not mark '/' as well
    expect(marked(sidebar(host))).toEqual([['/orders', 'page']])
    await click(sidebar(host).querySelector('a[href="/"]')!)
    await title('Overview')
    expect(history.location.pathname).toBe('/')
    expect(marked(sidebar(host))).toEqual([['/', 'page']])
    await click(named(/^Returns/, sidebar(host)))
    await title('This page ran into an error')
    await click(named(/^Try again/, host))
    await title('Returns')
    expect(loads).toBe(2)
    await act(async () => history.push('/nowhere'))
    await title('Page not found')
  } finally {
    Object.assign(console, { error, warn })
  }
})

test('a menu item can have a context menu of its own; the others keep that of the browser', async () => {
  const pinned: string[] = []
  const menu = [{ items: [{ href: '/', label: 'Overview' }, { href: '/orders', label: 'Orders', contextMenu: <ContextMenuItem onClick={() => pinned.push('/orders')}>Pin</ContextMenuItem> }] }]
  const host = await app(undefined, { menu })
  const right = async (href: string) => {
    const event = new MouseEvent('contextmenu', { bubbles: true, cancelable: true, button: 2 })
    await act(async () => void sidebar(host).querySelector(`a[href="${href}"]`)!.dispatchEvent(event))
    return event.defaultPrevented
  }
  expect(await right('/')).toBe(false)
  expect(await right('/orders')).toBe(true)
  await click(await until(() => document.querySelector('[role="menuitem"]'), 'the menu'))
  expect(pinned).toEqual(['/orders'])
  expect(path).not.toBe('/orders')
})

test('an error toast does not keep the quick search from opening', async () => {
  await app()
  await act(async () => void toast.error('Not saved', { duration: Infinity }))
  await until(() => document.querySelector('.vui-toast'), 'the toast')
  await act(async () => void window.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', ctrlKey: true, metaKey: true, bubbles: true, cancelable: true })))
  await until(() => document.querySelector('.vui-command'), 'the quick search')
})
