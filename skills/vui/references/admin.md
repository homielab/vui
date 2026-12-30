# Vietnam UI Admin: build an admin app

`@homielab/vui-admin` is the frame of an admin app (menu, top bar, breadcrumb, sign-in, themes, error pages) and the parts its pages are made of. It is a library, not a CRUD generator: you write the pages. Needs React 19.

- Full guide, every option: https://vui.homielab.com/en/admin.md
- An app on shadcn/ui: https://vui.homielab.com/en/admin-shadcn.md (order of work, what replaces each component, class names). Do not start over from the example.
- Components inside pages come from `@homielab/vui-react/<name>`; their rules are in `SKILL.md`.

## Start a new app

```sh
bunx degit homielab/vui/examples/admin my-app
cd my-app && bun install && bun run dev
```

It runs at once on a pretend server; any name and password sign you in. Then, in this order:

1. `package.json`: the name. `index.html`: `<title>`, `lang`. Keep the theme script in `<head>`.
2. `src/text.ts`: the words, in Vietnamese and English. An app in one language: delete the other half and the language command in `src/admin.config.tsx`.
3. `src/admin.config.tsx`: `name`, `logo`, `menu`, `commands`.
4. `src/api.ts`: the types of your data, `auth`, the base URL.
5. `src/main.tsx`: one route per page. `src/pages/`: replace the shop's pages with yours; keep `orders.tsx` (list), `order.tsx` (form) and `overview.tsx` (figures and chart) as patterns until yours exist.
6. When the real server answers, delete `src/fake-api.ts` **and** its import in `src/main.tsx`. Until then, make the pretend server answer your new requests.
7. `bun run build` type-checks and builds. Open every page in both themes and at phone width.

Adding it to an app that exists: `npm install @homielab/vui-admin @homielab/vui-react @homielab/vui` at one version, then `import '@homielab/vui-admin/styles.css'` once. With Tailwind, import the parts in layer order (section 1 of `SKILL.md`) instead of that file. For less CSS: `@homielab/vui/tokens.css`, `@homielab/vui-admin/frame.css`, then `@homielab/vui/components/<name>.css` for each component of your own pages.

## What to use for what

| Need | Use |
| --- | --- |
| Menu, top bar, breadcrumb, theme switch, user menu, quick search, toasts, skip link | `AdminProvider` with `AdminShell`: built in, never add a second one |
| A page: title, description, actions | `Page`, with `Section` for its parts. `Page` renders the only `<h1>` |
| A list | `useDataTable` with `DataTable`; rows from `clientPages`, `offsetPages` or `cursorPages` |
| One record beside its list | `RecordSheet`; a route of its own when it has a form or needs a link |
| A status | `StatusBadge` with one `StatusMap` shared by all pages |
| A list someone can link to and come back to | `view` and `onViewChange` of `useDataTable`, with the router's search params |
| A long form | `FieldGrid` for the fields, `SaveBar` last inside the `<form>` |
| Confirm a step that matters | `useConfirm`, with `reason` when the server records why, and the request in `onConfirm` so a failure keeps the dialog |
| Figures | `Stats` with `Stat` (`href` makes it a link, `tone` marks one that needs a look, `goodTrend='down'` for costs and errors); `useLive` when they change while you look |
| Numbers, dates, money | `useFormat()`: never `toLocaleString` |
| Requests | `createApi`; every failure is an `ApiError` with `status`, `message`, `fields` |
| After an action | `toast.success('Saved')`, `toast.error('Not saved', { description })` from `@homielab/vui-admin` |
| Charts | `BarChart` (`stacked` for parts of a total), `LineChart`, `DonutChart`, `SegmentBar` (one total by state) from `@homielab/vui-react` |

## A list page

```tsx
import { DataTable, offsetPages, Page, StatusBadge, useDataTable, useFormat, type StatusMap } from '@homielab/vui-admin'

import { api, type Order } from '../api'

// Every status needs an entry
const STATUS: StatusMap<Order['status']> = {
  new: { label: 'To confirm', tone: 'accent' },
  packed: { label: 'Packed', tone: 'info' },
  sent: { label: 'Sent', tone: 'success' },
  cancelled: { label: 'Cancelled' }
}

const pages = offsetPages<Order>(({ offset, limit, search, filters, sort, signal }) =>
  api.get('/orders', { query: { offset, limit, q: search, status: filters.status, sort: sort?.column, dir: sort?.direction }, signal })
)

export function OrdersPage() {
  const format = useFormat()
  const table = useDataTable({
    pages,
    rowId: (order) => order.id,
    columns: [
      { id: 'buyer', header: 'Buyer', value: (order) => order.buyer, sortable: true },
      { id: 'status', header: 'Status', cell: (order) => <StatusBadge status={order.status} map={STATUS} /> },
      { id: 'total', header: 'Total', cell: (order) => format.vnd(order.total), align: 'end', sortable: true }
    ],
    filters: [{ id: 'status', label: 'Status', options: Object.entries(STATUS).map(([value, { label }]) => ({ value, label })) }]
  })
  return (
    <Page title='Orders'>
      <DataTable table={table} label='Orders' search='Buyer or order number' />
    </Page>
  )
}
```

`offsetPages` expects `{ items, total }`, `cursorPages` `{ items, next_cursor }`; map another shape in the function. Loading, empty, not found and failed states are built in. `sizes: [10, 25, 50]` lets people choose the rows per page; `hideBelow: 'md'` on a column leaves it out on narrow screens; `sortFirst: 'descending'` for figures; `hint` explains a column; `selectable` on `DataTable` limits which rows can be chosen. After a change call `table.reload()`.

## An action

```tsx
const confirm = useConfirm()

async function cancel(order: Order) {
  const answer = await confirm({
    title: `Cancel order ${order.id}?`,
    description: 'The buyer will be told. This cannot be undone.',
    confirmLabel: 'Cancel the order',
    cancelLabel: 'Keep it',
    tone: 'danger',
    reason: 'required',
    // The dialog waits for it; when it fails, it says why and keeps the reason
    onConfirm: (reason) => api.post(`/orders/${order.id}/cancel`, { reason })
  })
  if (!answer) return
  toast.success('Order cancelled')
  table.reload()
}
```

In a form, put `error.fields?.email` in the `error` of its field, and write `type='submit'` on the button: `Button` is `type='button'` by default.

## Signing in

- Behind Cloudflare Access: `accessAuth({ user: '/api/me' })`. The API on another server: `accessProxy` from `@homielab/vui-admin/worker`; it refuses bodies over 1 MB unless `maxBody` says more, so set it for uploads. `forwardHeaders` limits what is passed on.
- Username and password: `passwordAuth({ baseUrl: '/api', user: '/me', login: '/login', logout: '/logout', csrf: { cookie: 'csrf_token' } })`. The server sets an `HttpOnly` session cookie; never keep a token in `localStorage`.
- An API client of your own (openapi-fetch…): `expireSession(auth)` on a 401, `checkSession(auth)` when no answer comes.
- Another provider: an `AdminAuth` object with `getUser` (`null` when signed out), `logout`, and `login` for the screen.
- The frame only hides the interface. The server checks who is asking, and what they may do, on every request.

## Rules

- `tanstackRouter` comes from `@homielab/vui-admin/tanstack-router`; for another router write an `AdminRouter` (`Link`, `usePathname`, `useNavigate`). `AdminProvider` sits inside the router, in the root route.
- Create `auth`, `api` and `StatusMap`s outside components.
- `locale` in the config and `lang` on `<html>` say the same language.
- A menu `badge` needs a `label` in words: `{ count: 3, label: '3 orders to confirm' }`.
- A detail page calls `useBreadcrumb([{ label }])`.
- Working screens stay quiet: no lotus, no motif behind a table, one primary button per page.
