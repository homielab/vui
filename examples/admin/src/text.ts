// The words of the app in both languages. The one in use is read once, when the page loads.
const vi = {
  app: 'Hàng Quê',
  signInHint: 'Bản dùng thử: nhập tên và mật khẩu nào cũng vào được.',
  overview: 'Tổng quan',
  sales: 'Bán hàng',
  orders: 'Đơn hàng',
  settings: 'Cài đặt',
  otherLanguage: 'Switch to English',
  docs: 'Hướng dẫn Vietnam UI',

  overviewText: 'Hai tuần gần đây',
  revenue: 'Doanh thu',
  orderCount: 'Số đơn',
  average: 'Trung bình một đơn',
  waiting: 'Chờ xác nhận',
  comparedWithWeekBefore: 'so với tuần trước',
  thisWeek: '7 ngày qua',
  revenueByDay: 'Doanh thu từng ngày',
  day: 'Ngày',
  seeOrders: 'Xem đơn hàng',

  order: (id: string) => `Đơn ${id}`,
  number: 'Mã đơn',
  buyer: 'Người mua',
  item: 'Mặt hàng',
  total: 'Tổng tiền',
  ordered: 'Đặt lúc',
  status: 'Trạng thái',
  statuses: { new: 'Chờ xác nhận', packed: 'Đã đóng gói', sent: 'Đã gửi', cancelled: 'Đã huỷ' },
  items: { hat: 'Nón lá', bowl: 'Bát gốm', lantern: 'Đèn lồng', mat: 'Chiếu cói', tea: 'Trà sen' },
  searchOrders: 'Người mua hoặc mã đơn',

  phone: 'Số điện thoại',
  address: 'Địa chỉ nhận hàng',
  note: 'Ghi chú',
  save: 'Lưu thay đổi',
  saveQuestion: (id: string) => `Lưu thay đổi của đơn ${id}?`,
  saveText: 'Người mua sẽ nhận tin nhắn báo đơn đã đổi.',
  saved: 'Đã lưu',
  cancelOrder: 'Huỷ đơn',
  cancelQuestion: (id: string) => `Huỷ đơn ${id}?`,
  cancelText: 'Người mua sẽ nhận tin nhắn. Đơn đã huỷ thì không mở lại được.',
  keepOrder: 'Giữ đơn',
  cancelled: 'Đã huỷ đơn',
  cancelledText: 'Đơn đã huỷ, không sửa được nữa.',
  reason: 'Lý do huỷ',
  badPhone: 'Số điện thoại có 10 chữ số, bắt đầu bằng 0.',
  notSaved: 'Chưa lưu được',
  orderMissing: 'Không tìm thấy đơn này',
  orderMissingText: 'Đơn có thể đã bị xoá, hoặc địa chỉ gõ chưa đúng.',

  settingsText: 'Áp dụng cho cả cửa hàng',
  language: 'Ngôn ngữ',
  email: 'Email của cửa hàng',
  notify: 'Báo qua email khi có đơn mới',
  notifyHint: 'Gửi tới email ở trên.'
}

const en: typeof vi = {
  app: 'Village shop',
  signInHint: 'This is a demo: any name and password will do.',
  overview: 'Overview',
  sales: 'Sales',
  orders: 'Orders',
  settings: 'Settings',
  otherLanguage: 'Chuyển sang tiếng Việt',
  docs: 'Vietnam UI guide',

  overviewText: 'The last two weeks',
  revenue: 'Revenue',
  orderCount: 'Orders',
  average: 'Average order',
  waiting: 'To confirm',
  comparedWithWeekBefore: 'on the week before',
  thisWeek: 'Last 7 days',
  revenueByDay: 'Revenue by day',
  day: 'Day',
  seeOrders: 'See the orders',

  order: (id) => `Order ${id}`,
  number: 'Number',
  buyer: 'Buyer',
  item: 'Item',
  total: 'Total',
  ordered: 'Ordered',
  status: 'Status',
  statuses: { new: 'To confirm', packed: 'Packed', sent: 'Sent', cancelled: 'Cancelled' },
  items: { hat: 'Conical hat', bowl: 'Pottery bowl', lantern: 'Lantern', mat: 'Sedge mat', tea: 'Lotus tea' },
  searchOrders: 'Buyer or order number',

  phone: 'Phone',
  address: 'Delivery address',
  note: 'Note',
  save: 'Save changes',
  saveQuestion: (id) => `Save the changes to order ${id}?`,
  saveText: 'The buyer gets a message that the order has changed.',
  saved: 'Saved',
  cancelOrder: 'Cancel order',
  cancelQuestion: (id) => `Cancel order ${id}?`,
  cancelText: 'The buyer gets a message. A cancelled order cannot be opened again.',
  keepOrder: 'Keep it',
  cancelled: 'Order cancelled',
  cancelledText: 'This order is cancelled and can no longer be changed.',
  reason: 'Why',
  badPhone: 'A phone number has 10 digits and starts with 0.',
  notSaved: 'Not saved',
  orderMissing: 'This order is not here',
  orderMissingText: 'It may have been deleted, or the address is mistyped.',

  settingsText: 'For the whole shop',
  language: 'Language',
  email: 'Email of the shop',
  notify: 'Email me about new orders',
  notifyHint: 'Sent to the address above.'
}

export type Locale = 'vi' | 'en'
const KEY = 'locale'

export const locale: Locale = localStorage.getItem(KEY) === 'en' ? 'en' : 'vi'
export const t = { vi, en }[locale]

export function setLocale(next: Locale) {
  localStorage.setItem(KEY, next)
  location.reload()
}
