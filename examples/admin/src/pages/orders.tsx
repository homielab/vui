import { DataTable, offsetPages, Page, StatusBadge, useDataTable, useFormat, type StatusMap } from '@homielab/vui-admin'
import { useNavigate, useSearch } from '@tanstack/react-router'

import { api, type Order, type OrderStatus } from '../api'
import { t } from '../text'

export const STATUS: StatusMap<OrderStatus> = {
  new: { label: t.statuses.new, tone: 'accent' },
  packed: { label: t.statuses.packed, tone: 'info' },
  sent: { label: t.statuses.sent, tone: 'success' },
  cancelled: { label: t.statuses.cancelled }
}

const pages = offsetPages<Order>(({ offset, limit, search, filters, sort, signal }) =>
  api.get('/orders', { query: { offset, limit, q: search, status: filters.status, sort: sort?.column, dir: sort?.direction }, signal })
)

/** Where someone is in the list, kept in the address: it can be sent to somebody, and Back returns to it. */
export interface OrdersSearch {
  q?: string
  status?: OrderStatus
  page?: number
}
export const ordersSearch = ({ q, status, page }: Record<string, unknown>): OrdersSearch => ({
  q: q === undefined ? undefined : String(q),
  status: Object.hasOwn(STATUS, String(status)) ? (status as OrderStatus) : undefined,
  page: Number(page) > 1 ? Number(page) : undefined
})

export function OrdersPage() {
  const format = useFormat()
  const navigate = useNavigate()
  const { q, status, page } = useSearch({ from: '/orders' })
  const table = useDataTable({
    pages,
    size: 10,
    sizes: [10, 25, 50],
    view: { search: q, filters: status && { status }, page },
    onViewChange: (view) =>
      navigate({ to: '/orders', replace: true, search: ordersSearch({ q: view.search || undefined, status: view.filters.status, page: view.page }) }),
    rowId: (order) => order.id,
    columns: [
      { id: 'id', header: t.number, value: (order) => order.id },
      { id: 'buyer', header: t.buyer, value: (order) => order.buyer, sortable: true },
      { id: 'item', header: t.item, cell: (order) => t.items[order.item], hideBelow: 'md' },
      { id: 'total', header: t.total, cell: (order) => format.vnd(order.total), align: 'end', sortable: true, hideBelow: 'sm' },
      { id: 'status', header: t.status, cell: (order) => <StatusBadge status={order.status} map={STATUS} /> },
      { id: 'created_at', header: t.ordered, cell: (order) => format.dateTime(order.created_at), sortable: true, hideBelow: 'md' }
    ],
    filters: [{ id: 'status', label: t.status, options: Object.entries(t.statuses).map(([value, label]) => ({ value, label })) }]
  })
  return (
    <Page title={t.orders}>
      <DataTable table={table} label={t.orders} search={t.searchOrders} onOpen={({ id }) => navigate({ to: '/orders/$id', params: { id } })} />
    </Page>
  )
}
