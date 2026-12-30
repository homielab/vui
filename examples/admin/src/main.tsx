import '@homielab/vui-admin/styles.css'
import './fake-api'

import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { AdminProvider, AdminShell, ApiError, NotFoundPage } from '@homielab/vui-admin'
import { RouteErrorPage } from '@homielab/vui-admin/tanstack-router'
import { createRootRoute, createRoute, createRouter, notFound, Outlet, RouterProvider } from '@tanstack/react-router'

import { config } from './admin.config'
import { api, type Order, type Overview, type Settings } from './api'
import { OrderPage } from './pages/order'
import { OrdersPage, ordersSearch } from './pages/orders'
import { OverviewPage } from './pages/overview'
import { SettingsPage } from './pages/settings'
import { locale, t } from './text'

const root = createRootRoute({
  component: () => (
    <AdminProvider config={config}>
      <AdminShell>
        <Outlet />
      </AdminShell>
    </AdminProvider>
  )
})

const overview = createRoute({
  getParentRoute: () => root,
  path: '/',
  loader: () => api.get<Overview>('/overview'),
  component: () => <OverviewPage overview={overview.useLoaderData()} />
})

const orders = createRoute({ getParentRoute: () => root, path: '/orders', validateSearch: ordersSearch, component: OrdersPage })

const order = createRoute({
  getParentRoute: () => root,
  path: '/orders/$id',
  loader: ({ params }) =>
    api.get<Order>(`/orders/${params.id}`).catch((error) => {
      throw error instanceof ApiError && error.status === 404 ? notFound() : error
    }),
  component: () => <OrderPage order={order.useLoaderData()} />,
  notFoundComponent: () => <NotFoundPage title={t.orderMissing} description={t.orderMissingText} />
})

const settings = createRoute({
  getParentRoute: () => root,
  path: '/settings',
  loader: () => api.get<Settings>('/settings'),
  component: () => <SettingsPage settings={settings.useLoaderData()} />
})

const router = createRouter({
  routeTree: root.addChildren([overview, orders, order, settings]),
  // A page always opens with fresh data
  defaultGcTime: 0,
  defaultErrorComponent: RouteErrorPage,
  defaultNotFoundComponent: () => <NotFoundPage />
})

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router
  }
}

document.documentElement.lang = locale
document.title = t.app

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>
)
