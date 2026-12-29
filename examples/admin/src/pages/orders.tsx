import { DataTable, offsetPages, Page, StatusBadge, useDataTable, useFormat, type StatusMap } from '@homielab/vui-admin'
import { useNavigate } from '@tanstack/react-router'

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

export function OrdersPage() {
  const format = useFormat()
  const navigate = useNavigate()
  const table = useDataTable({
    pages,
    size: 10,
    rowId: (order) => order.id,
    columns: [
      { id: 'id', header: t.number, value: (order) => order.id },
      { id: 'buyer', header: t.buyer, value: (order) => order.buyer, sortable: true },
      { id: 'item', header: t.item, cell: (order) => t.items[order.item] },
      { id: 'total', header: t.total, cell: (order) => format.vnd(order.total), align: 'end', sortable: true },
      { id: 'status', header: t.status, cell: (order) => <StatusBadge status={order.status} map={STATUS} /> },
      { id: 'created_at', header: t.ordered, cell: (order) => format.dateTime(order.created_at), sortable: true }
    ],
    filters: [{ id: 'status', label: t.status, options: Object.entries(t.statuses).map(([value, label]) => ({ value, label })) }]
  })
  return (
    <Page title={t.orders}>
      <DataTable table={table} label={t.orders} search={t.searchOrders} onOpen={({ id }) => navigate({ to: '/orders/$id', params: { id } })} />
    </Page>
  )
}
