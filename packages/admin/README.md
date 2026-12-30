# @homielab/vui-admin

The frame of an admin app in [Vietnam UI](https://vui.homielab.com/en/): sign-in, a sidebar that folds to icons, a drawer on phones, the top bar, a breadcrumb, light and dark themes, error, not-found and offline pages. You write the menu and the pages.

Guide: [vui.homielab.com/en/admin](https://vui.homielab.com/en/admin/)

## Install

Needs React 19 or later.

```sh
bun add @homielab/vui-admin @homielab/vui-react @homielab/vui
```

```ts
import '@homielab/vui-admin/styles.css'
```

That file has every component. For less than half the CSS, load a theme, `@homielab/vui-admin/frame.css` and the components of your own pages: see the guide.

## Use

With TanStack Router, in the root route:

```tsx
import { AdminProvider, AdminShell, type AdminConfig } from '@homielab/vui-admin'
import { tanstackRouter } from '@homielab/vui-admin/tanstack-router'
import { FileTextIcon, HouseIcon } from '@homielab/vui-react/icons'
import { createRootRoute, Outlet } from '@tanstack/react-router'

const config: AdminConfig = {
  name: 'Village shop',
  locale: 'en',
  router: tanstackRouter,
  menu: [
    { items: [{ href: '/', label: 'Overview', icon: <HouseIcon size={16} /> }] },
    { label: 'Sales', items: [{ href: '/orders', label: 'Orders', icon: <FileTextIcon size={16} /> }] }
  ]
}

export const Route = createRootRoute({
  component: () => (
    <AdminProvider config={config}>
      <AdminShell>
        <Outlet />
      </AdminShell>
    </AdminProvider>
  )
})
```

Another router needs an object of three members: see the guide.

Ctrl+K (⌘K) searches the menu; `commands` in the config adds your own places and actions. A whole app to start from: [`examples/admin`](https://github.com/homielab/vui/tree/main/examples/admin).

## Sign-in and API

```ts
import { createApi, passwordAuth } from '@homielab/vui-admin'

export const auth = passwordAuth({ baseUrl: '/api', user: '/me', login: '/login', logout: '/logout' })
export const api = createApi({ baseUrl: '/api', auth })
```

Pass `auth` in the config: the frame shows only to someone signed in, with a user menu in the top bar. `accessAuth()` does the same behind Cloudflare Access; for anything else, write an adapter. `accessProxy()` from `@homielab/vui-admin/worker` passes API requests on from a Cloudflare Worker.

## Pages

`Page`, `Section`, `DataTable`, `RecordSheet`, `FieldGrid`, `SaveBar`, `StatusBadge`, `Stat`, `useConfirm()`, `toast()`, `useLive()` and `useFormat()` are the parts of a list or an overview. `useDataTable()` takes rows you hold (`clientPages`), an API with a total (`offsetPages`), an API with a cursor (`cursorPages`) or an adapter of your own, and can keep its search, filters and page in the address. No data-fetching library is needed, and any works.

Keep `@homielab/vui-admin`, `@homielab/vui-react` and `@homielab/vui` at the same version. While they are 0.x, a minor version may change the API.

MIT
