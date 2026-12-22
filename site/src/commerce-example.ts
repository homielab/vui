// Plain-HTML versions of the commerce screens, shared by the vi and en docs pages. A server or a
// template fills them in; here the build does, with the same functions as the React blocks.
import { INVOICE_PRINT_CSS, invoiceTotals } from '../../registry/vui/blocks/invoice.tsx'
import { qrCode, vietQRMemo, vietQRPayload } from '../../registry/vui/lib/vietqr.ts'
import { PROVINCES, sortByName } from '../../registry/vui/lib/vn-address.ts'
import { docSoTienVND, formatVND } from '../../registry/vui/lib/vnd.ts'
import { invoice, transfer } from './commerce-sample.ts'

export { addressScript } from './address-example.ts'

const memo = vietQRMemo(transfer.memo)
const qr = qrCode(vietQRPayload(transfer))

const transferRow = (name: string, value: string, shown = value, strong = '') => `
        <div class="vui-vietqr-row" style="align-items:center">
          <dt style="flex:none">${name}</dt>
          <dd${strong} style="display:flex;align-items:center;gap:var(--vui-space-2);margin-inline-start:auto"><span>${shown}</span> <button class="vui-btn" data-variant="secondary" data-size="sm" type="button" data-copy="${value}" style="flex:none;min-width:5.5rem">Chép <span class="vui-sr-only">${name.toLocaleLowerCase('vi')}</span></button></dd>
        </div>`

const transferCard = (state: string, code: string, note: string) => `<article class="vui-card" data-transfer style="width:100%;max-width:44rem;margin-inline:auto">
  <div class="vui-card-body" style="gap:var(--vui-space-4)">
    <h2 class="vui-card-title">Chuyển khoản để hoàn tất đơn</h2>
    ${state}
    <div style="display:flex;flex-wrap:wrap;align-items:start;justify-content:center;gap:var(--vui-space-4) var(--vui-space-5)">${code}
      <div style="flex:1 1 17rem;min-width:0;display:grid;gap:var(--vui-space-2)">
        <dl class="vui-vietqr-details">${[
          transferRow('Ngân hàng', transfer.bankName),
          transferRow('Số tài khoản', transfer.account),
          transferRow('Chủ tài khoản', transfer.accountName),
          transferRow('Số tiền', String(transfer.amount), formatVND(transfer.amount), ' class="vui-vietqr-amount"'),
          transferRow('Nội dung', memo)
        ].join('')}
        </dl>
        <p role="status" data-copied style="margin:0"></p>${note}
      </div>
    </div>
  </div>
</article>`

const code = (path: string) => `
      <figure class="vui-vietqr" data-held style="flex:0 1 15rem">
        <svg class="vui-vietqr-code" role="img" aria-label="Mã QR chuyển khoản: ${transfer.bankName}, ${transfer.account}, ${transfer.accountName}, ${formatVND(transfer.amount)}, ${memo}" viewBox="-4 -4 ${qr.size + 8} ${qr.size + 8}"><path d="${path}"/></svg>
      </figure>`

const waiting = `<div style="display:flex;flex-wrap:wrap;align-items:baseline;justify-content:space-between;gap:var(--vui-space-2) var(--vui-space-4)">
      <div role="status" data-state><span class="vui-status" data-tone="accent"><span class="vui-status-dot" aria-hidden="true"></span>Đang chờ chuyển khoản</span></div>
      <div data-held><span aria-hidden="true">Giữ đơn trong </span><div class="vui-countdown" data-variant="inline" role="timer" aria-label="Thời gian giữ đơn còn lại" data-seconds-left="900"><span class="vui-countdown-unit"><span class="vui-countdown-value">15</span><span class="vui-countdown-label">phút</span></span><span class="vui-countdown-unit"><span class="vui-countdown-value">00</span><span class="vui-countdown-label">giây</span></span></div></div>
    </div>
    <template><div class="vui-alert" data-tone="accent"><p class="vui-alert-title"><span class="vui-sr-only">Cảnh báo: </span>Đã hết thời gian giữ đơn</p><p class="vui-alert-text">Đừng chuyển tiền theo thông tin này nữa. Nếu đã chuyển rồi, hãy liên hệ nơi bán và gửi kèm biên lai.</p></div></template>`

const phoneNote = `
        <p class="vui-card-text" data-held>Đang xem trên chính điện thoại dùng để trả tiền? Chép từng dòng rồi dán vào app ngân hàng.</p>`

export const bankTransfer = transferCard(waiting, code(qr.path), phoneNote)
export const bankTransferShort = transferCard(waiting, code('M4 0h1v1h-1z…'), phoneNote)

export const bankTransferReceived = transferCard(
  `<div role="status"><div class="vui-alert" data-tone="success"><p class="vui-alert-title"><span class="vui-sr-only">Thành công: </span>Đã nhận ${formatVND(transfer.amount)}</p><p class="vui-alert-text">Hàng Quê đang gói đơn ${memo} và sẽ nhắn khi giao.</p></div></div>`,
  '',
  ''
)

export const transferScript = `for (const card of document.querySelectorAll('[data-transfer]:not([data-wired])')) {
  card.dataset.wired = ''
  const said = card.querySelector('[data-copied]')
  card.addEventListener('click', async (event) => {
    const button = event.target.closest('[data-copy]')
    if (!button || button.getAttribute('aria-disabled') === 'true') return
    const name = button.querySelector('.vui-sr-only').textContent
    try {
      await navigator.clipboard.writeText(button.dataset.copy)
      said.textContent = 'Đã chép ' + name + '.'
    } catch {
      said.textContent = 'Không chép được ' + name + '. Hãy bôi đen rồi chép tay.'
    }
  })

  const timer = card.querySelector('[data-seconds-left]')
  if (!timer) continue
  // Seconds left, not a time of day: the visitor's clock may be wrong
  const end = performance.now() + timer.dataset.secondsLeft * 1000
  const [minutes, seconds] = timer.querySelectorAll('.vui-countdown-value')
  const tick = () => {
    const left = Math.max(0, Math.ceil((end - performance.now()) / 1000))
    minutes.textContent = Math.floor(left / 60)
    seconds.textContent = String(left % 60).padStart(2, '0')
    if (left) return setTimeout(tick, 1000)
    for (const part of card.querySelectorAll('[data-held]')) part.hidden = true
    for (const button of card.querySelectorAll('[data-copy]')) button.setAttribute('aria-disabled', 'true')
    card.querySelector('[data-state]').replaceChildren(card.querySelector('template').content)
  }
  tick()
}`

const shipping = (provinces: string) => `<article class="vui-card" style="width:100%;max-width:36rem;margin-inline:auto">
  <div class="vui-card-body">
    <h2 class="vui-card-title">Địa chỉ giao hàng</h2>
    <form method="post" style="display:grid;grid-template-columns:minmax(0,1fr);gap:var(--vui-space-4);margin-top:var(--vui-space-3)">
      <div class="vui-field">
        <label class="vui-label" for="nguoi-nhan">Họ và tên người nhận <span class="vui-required" aria-hidden="true">*</span></label>
        <input class="vui-input" id="nguoi-nhan" name="fullName" autocomplete="shipping name" required>
      </div>
      <div class="vui-field">
        <label class="vui-label" for="dien-thoai">Số điện thoại <span class="vui-required" aria-hidden="true">*</span></label>
        <input class="vui-input" type="tel" id="dien-thoai" name="phone" autocomplete="shipping tel" inputmode="tel" pattern="0([35789][0-9]{8}|2[0-9]{9})" title="viết liền: 10 số di động như 0912345678, hoặc 11 số máy bàn" aria-describedby="dien-thoai-note" required>
        <div class="vui-hint" id="dien-thoai-note">Viết liền, ví dụ 0912345678. Người giao hàng gọi số này trước khi tới.</div>
      </div>
      <fieldset class="vui-fieldset vui-address">
        <legend class="vui-legend">Nơi nhận</legend>
        <div class="vui-address-fields">
          <div class="vui-field">
            <label class="vui-label" for="tinh">Tỉnh, thành phố <span class="vui-required" aria-hidden="true">*</span></label>
            <div class="vui-select-wrap">
              <select class="vui-select" id="tinh" name="address.province" required>
                <option value="">Chọn tỉnh, thành phố</option>
                ${provinces}
              </select>
            </div>
          </div>
          <div class="vui-field">
            <label class="vui-label" for="xa">Phường, xã, đặc khu <span class="vui-required" aria-hidden="true">*</span></label>
            <div class="vui-select-wrap">
              <select class="vui-select" id="xa" name="address.ward" required disabled aria-describedby="xa-note">
                <option value="">Chọn phường, xã, đặc khu</option>
              </select>
            </div>
            <div class="vui-hint" id="xa-note" aria-live="polite">Chọn tỉnh, thành phố trước.</div>
          </div>
        </div>
      </fieldset>
      <div class="vui-field">
        <label class="vui-label" for="duong">Số nhà, tên đường <span class="vui-required" aria-hidden="true">*</span></label>
        <input class="vui-input" id="duong" name="address.street" autocomplete="shipping street-address" aria-describedby="duong-note" required>
        <div class="vui-hint" id="duong-note">Ở xã thì ghi thôn, xóm, ấp; ở chung cư thì ghi toà và số căn hộ.</div>
      </div>
      <div class="vui-field">
        <label class="vui-label" for="ghi-chu">Ghi chú cho người giao (không bắt buộc)</label>
        <textarea class="vui-input" id="ghi-chu" name="note" rows="2" maxlength="200"></textarea>
      </div>
      <button class="vui-btn" data-variant="primary" data-size="lg" type="submit">Giao tới địa chỉ này</button>
    </form>
  </div>
</article>`

export const shippingAddress = shipping(
  sortByName(PROVINCES)
    .map((province) => `<option value="${province.code}">${province.name}</option>`)
    .join('')
)
export const shippingAddressShort = shipping(`<option value="92">Cần Thơ</option>
                <option value="01">Hà Nội</option>
                <option value="79">Hồ Chí Minh</option>
                <!-- … đủ 34 tỉnh, thành phố, value là mã tỉnh -->`)

const { subtotal, tax, total } = invoiceTotals(invoice.items, invoice.taxRate)

const party = (label: string, { name, address, taxCode, phone }: typeof invoice.seller) => `<div style="min-width:0;overflow-wrap:anywhere">
        <p class="vui-card-text">${label}</p>
        <p style="margin:0;font-weight:var(--vui-font-weight-semibold)">${name}</p>${[
          ['Địa chỉ', address],
          ['Mã số thuế', taxCode],
          ['Điện thoại', phone]
        ]
          .filter(([, value]) => value)
          .map(([key, value]) => `\n        <p class="vui-card-text">${key}: ${value}</p>`)
          .join('')}
      </div>`

const sum = (name: string, value: number) => `
        <div style="display:flex;flex-wrap:wrap;align-items:baseline;justify-content:space-between;gap:0 var(--vui-space-4)"><dt class="vui-card-text">${name}</dt><dd style="margin:0">${formatVND(value)}</dd></div>`

export const invoiceHtml = `<article class="vui-card" data-invoice style="width:100%;max-width:48rem;margin-inline:auto">
  <style>${INVOICE_PRINT_CSS}
  </style>
  <div class="vui-card-body" style="gap:var(--vui-space-4)">
    <h2 class="vui-card-title">Hoá đơn bán hàng</h2>
    <p class="vui-card-text">Số ${invoice.number} · Ngày <time datetime="${invoice.date}">${invoice.date.split('-').reverse().join('/')}</time></p>
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,14rem),1fr));gap:var(--vui-space-4)">
      ${party('Bên bán', invoice.seller)}
      ${party('Bên mua', invoice.buyer)}
    </div>
    <div class="vui-table-wrap" role="region" aria-labelledby="hang-hoa" tabindex="0">
      <table class="vui-table" data-density="compact">
        <caption id="hang-hoa">Hàng hoá</caption>
        <thead>
          <tr><th scope="col">Tên hàng</th><th scope="col">Đơn vị</th><th scope="col" data-align="end">Số lượng</th><th scope="col" data-align="end">Đơn giá</th><th scope="col" data-align="end">Thành tiền</th></tr>
        </thead>
        <tbody>${invoice.items
          .map(
            (item) => `
          <tr><th scope="row" style="white-space:normal;min-width:8rem">${item.name}</th><td>${item.unit}</td><td data-align="end">${item.quantity}</td><td data-align="end">${formatVND(item.price)}</td><td data-align="end">${formatVND(item.quantity * item.price)}</td></tr>`
          )
          .join('')}
        </tbody>
      </table>
    </div>
    <div data-invoice-keep style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:var(--vui-space-4)">
      <span class="vui-seal" data-size="lg" role="img" aria-label="Đã thanh toán" style="font-size:var(--vui-font-size-small)"><span><span>Đã</span><span>thanh</span><span>toán</span></span></span>
      <dl style="flex:0 1 20rem;min-width:0;display:grid;gap:var(--vui-space-1);margin:0 0 0 auto;font-variant-numeric:tabular-nums">${sum('Cộng tiền hàng', subtotal)}${sum(`Thuế GTGT (${invoice.taxRate}%)`, tax)}
        <div style="display:flex;flex-wrap:wrap;align-items:baseline;justify-content:space-between;gap:0 var(--vui-space-4);padding-top:var(--vui-space-1);border-top:1px solid var(--vui-color-border-strong)"><dt>Tổng cộng</dt><dd style="margin:0;font-size:var(--vui-font-size-heading);font-weight:var(--vui-font-weight-bold)">${formatVND(total)}</dd></div>
      </dl>
    </div>
    <p style="margin:0"><span class="vui-card-text">Số tiền bằng chữ: </span><strong>${docSoTienVND(total)}.</strong></p>
    <div data-invoice-actions><button class="vui-btn" data-variant="secondary" type="button" data-print>In hoá đơn</button></div>
  </div>
</article>`

export const invoiceScript = `for (const button of document.querySelectorAll('[data-print]')) {
  button.onclick = () => {
    const invoice = button.closest('[data-invoice]')
    // Only this invoice goes on the paper, not the page around it
    invoice.setAttribute('data-invoice-printing', '')
    addEventListener('afterprint', () => invoice.removeAttribute('data-invoice-printing'), { once: true })
    print()
  }
}`
