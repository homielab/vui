// Plain-HTML versions of the landing page blocks, shared by the vi and en docs pages.
// Sample content is Vietnamese, as in the React blocks.
import { lotusSvg } from '../../src/lotus/lotus.mjs'

const lotus = lotusSvg({ ink: 'currentColor', ground: 'var(--vui-lotus-ground)', attrs: ' class="vui-lotus" aria-hidden="true" style="display:block"' })
const display = 'margin:0;font-family:var(--vui-font-family-display);line-height:var(--vui-font-line-height-tight)'
const h2 = `${display};font-size:var(--vui-font-size-title);text-wrap:balance`
const h3 = `${display};font-size:var(--vui-font-size-heading)`
const muted = 'margin:0;color:var(--vui-color-text-muted)'
const list = 'margin:0;padding:0;list-style:none'
const grid = (min) => `display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,${min}),1fr))`
const section = 'display:grid;gap:var(--vui-space-6);box-sizing:border-box;width:100%'

// Avatar's hue and initial, as the React component picks them
const HUES = ['son', 'cham', 'lua', 'sen', 'vang', 'bich', 'gach', 'ngoc', 'then']
const hueFor = (name) => {
  let h = 0
  for (const c of name) h = (h * 31 + c.codePointAt(0)) >>> 0
  return HUES[h % HUES.length]
}
const initial = (name) => name.trim().split(/\s+/).at(-1)[0].toLocaleUpperCase('vi')

const features = [
  ['Cả họ cùng ghi', 'Mỗi chi cử một người giữ sổ; ai sửa gì cũng để lại tên và ngày, trưởng họ duyệt trước khi vào cây.'],
  ['Nhớ ngày giỗ theo âm lịch', 'Ngày giỗ ghi theo lịch âm, tự đổi sang dương lịch mỗi năm và nhắc trước ba ngày.'],
  ['Giữ bản chữ Hán', 'Chụp từng trang gia phả cũ, ghi phiên âm và bản dịch cạnh nhau để đời sau còn đọc được.'],
  ['In ra thành sách', 'Xuất cây và tiểu sử thành tệp PDF khổ A4, đóng thành quyển để thờ ở nhà thờ họ.']
]

const featuresHtml = (id, attrs = '') => `<section aria-labelledby="${id}"${attrs} style="${section}">
  <div style="display:grid;gap:var(--vui-space-2);max-width:40rem">
    <h2 id="${id}" style="${h2}">Một cuốn sổ chung cho cả họ</h2>
    <p style="${muted};font-size:var(--vui-font-size-body-lg)">Những việc trước đây phải nhờ cụ trưởng họ nhớ giúp.</p>
  </div>
  <ul style="${grid('15rem')};gap:var(--vui-space-6) var(--vui-space-5);${list}">
${features
  .map(
    ([title, text], i) => `    <li style="display:grid;align-content:start;justify-items:start;gap:var(--vui-space-3)">
      <span class="vui-seal" data-size="sm" aria-hidden="true"><span><span>${i + 1}</span></span></span>
      <h3 style="${h3}">${title}</h3>
      <p style="${muted}">${text}</p>
    </li>`
  )
  .join('\n')}
  </ul>
</section>`

const quotes = [
  ['Cuốn gia phả chữ Hán của họ chỉ còn mình tôi đọc được. Giờ các cháu ở Sài Gòn, ở Đức đều mở ra xem, biết cụ nào sinh ra chi nào.', 'Nguyễn Văn Thành', 'Trưởng họ Nguyễn, Nam Định'],
  ['Năm nay lần đầu không ai quên giỗ cụ tổ. Điện thoại nhắc trước ba ngày, cả họ về đủ.', 'Trần Thị Mai', 'Giữ sổ chi ba, họ Trần, Thái Bình'],
  ['Chúng tôi ghép được hai chi thất lạc từ năm 1954 nhờ đối chiếu tên trong cây.', 'Lê Quang Huy', 'Ban liên lạc họ Lê, Huế']
]

const testimonialsHtml = (id, attrs = '') => `<section aria-labelledby="${id}"${attrs} style="${section}">
  <h2 id="${id}" style="${h2}">Các họ đang ghi gia phả cùng chúng tôi</h2>
  <div style="${grid('17rem')};gap:var(--vui-space-5)">
${quotes
  .map(
    ([quote, name, role]) => `    <figure style="display:grid;align-content:space-between;gap:var(--vui-space-5);margin:0;padding:var(--vui-space-5);border:1px solid var(--vui-color-border-default);border-radius:var(--vui-mai-radius-lg);background:var(--vui-color-bg-raised)">
      <blockquote style="margin:0;font-size:var(--vui-font-size-body-lg);line-height:var(--vui-font-line-height-normal)"><p style="margin:0">“${quote}”</p></blockquote>
      <figcaption style="display:flex;align-items:center;gap:var(--vui-space-3)">
        <span class="vui-avatar" data-hue="${hueFor(name)}" aria-hidden="true">${initial(name)}</span>
        <span style="display:grid"><strong>${name}</strong><span style="font-size:var(--vui-font-size-small);color:var(--vui-color-text-muted)">${role}</span></span>
      </figcaption>
    </figure>`
  )
  .join('\n')}
  </div>
</section>`

const plans = [
  ['Chi nhỏ', '0 ₫', '', 'Cho một chi hay một gia đình bắt đầu ghi.', 'Dùng miễn phí'],
  ['Cả họ', '490.000 ₫', 'mỗi năm', 'Cho cả họ, nhiều người cùng ghi và duyệt.', 'Chọn gói Cả họ', true],
  ['Nhiều họ', '1.200.000 ₫', 'mỗi năm', 'Cho hội đồng hương, nhà thờ họ có nhiều chi lớn.', 'Liên hệ']
]
const rows = [
  ['Số người trong cây', ['200', '2.000', 'Không giới hạn']],
  ['Người cùng ghi', ['2', '20', 'Không giới hạn']],
  ['Nhắc ngày giỗ âm lịch', [true, true, true]],
  ['Lưu ảnh gia phả chữ Hán', [false, true, true]],
  ['In thành sách PDF', [false, true, true]],
  ['Tên miền riêng của họ', [false, false, true]]
]
const mark = (v) =>
  typeof v === 'string'
    ? v
    : `<span style="display:inline-flex;align-items:center;gap:var(--vui-space-1);color:var(--vui-color-text-${v ? 'default' : 'muted'})"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${v ? 'M3 12.25c2.5 1 4.3 2.9 5.5 5.75C11 12.6 15 8.4 21 5.75' : 'M5 12h14'}"/></svg>${v ? 'Có' : 'Không'}</span>`

const pricingHtml = (id, attrs = '') => `<section aria-labelledby="${id}"${attrs} style="${section}">
  <div style="display:grid;gap:var(--vui-space-2);max-width:40rem">
    <h2 id="${id}" style="${h2}">Chọn gói cho họ của bạn</h2>
    <p style="${muted}">Trả theo năm, đổi gói lúc nào cũng được. Dữ liệu luôn là của họ: tải về bất cứ lúc nào.</p>
  </div>
  <ul style="${grid('11rem')};align-items:stretch;gap:var(--vui-space-4);${list}">
${plans
  .map(
    ([name, price, period, text, action, featured]) => `    <li style="display:grid;grid-template-rows:auto auto 1fr auto;gap:var(--vui-space-3);padding:var(--vui-space-5);border:${featured ? '2px solid var(--vui-color-primary-default)' : '1px solid var(--vui-color-border-default)'};border-radius:var(--vui-mai-radius-lg);background:var(--vui-color-bg-raised)">
      <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:var(--vui-space-2)">
        <h3 style="${h3}">${name}</h3>${featured ? '\n        <span class="vui-tag" data-tone="primary">Nhiều họ chọn</span>' : ''}
      </div>
      <p style="margin:0"><strong style="font-family:var(--vui-font-family-display);font-size:var(--vui-font-size-title);font-variant-numeric:lining-nums">${price}</strong>${period ? ` <span style="color:var(--vui-color-text-muted)">${period}</span>` : ''}</p>
      <p style="${muted}">${text}</p>
      <a class="vui-btn" data-variant="${featured ? 'primary' : 'secondary'}" href="#" style="justify-self:stretch">${action}</a>
    </li>`
  )
  .join('\n')}
  </ul>
  <div class="vui-table-wrap" role="region" aria-labelledby="${id}-compare" tabindex="0">
    <table class="vui-table">
      <caption id="${id}-compare">So sánh các gói</caption>
      <thead><tr><th scope="col">Tính năng</th>${plans.map(([name]) => `<th scope="col">${name}</th>`).join('')}</tr></thead>
      <tbody>
${rows.map(([label, values]) => `      <tr><th scope="row">${label}</th>${values.map((v) => `<td>${mark(v)}</td>`).join('')}</tr>`).join('\n')}
      </tbody>
    </table>
  </div>
</section>`

const ctaHtml = (id) => `<section aria-labelledby="${id}" style="position:relative;overflow:hidden;box-sizing:border-box;width:100%;padding:var(--vui-space-7) var(--vui-space-5);border-radius:var(--vui-mai-radius-lg);background:var(--vui-color-primary-soft);color:var(--vui-color-text-default);text-align:center">
  <div class="vui-motif vui-motif-mai-ngoi" data-strength="quiet" aria-hidden="true" style="position:absolute;inset:0;color:var(--vui-color-primary-default)"></div>
  <div style="position:relative;display:grid;grid-template-columns:minmax(0,1fr);justify-items:center;gap:var(--vui-space-4)">
    <h2 id="${id}" style="${h2}">Bắt đầu cuốn gia phả của họ bạn</h2>
    <p style="${muted};max-width:34rem">Miễn phí cho họ dưới 200 người. Không cần cài đặt, mời cả họ bằng một đường link.</p>
    <div style="display:flex;flex-wrap:wrap;justify-content:center;gap:var(--vui-space-3)">
      <a class="vui-btn" data-variant="primary" href="#">Bắt đầu ghi gia phả</a>
      <a class="vui-btn" data-variant="secondary" href="#">Nói chuyện với chúng tôi</a>
    </div>
  </div>
</section>`

export const featuresBlock = featuresHtml('ft-title')
export const testimonialsBlock = testimonialsHtml('tm-title')
export const pricingBlock = pricingHtml('pr-title')
export const ctaBlock = ctaHtml('cta-title')

const links = [
  ['#lp-tinh-nang', 'Tính năng'],
  ['#lp-cam-nhan', 'Cảm nhận'],
  ['#lp-bang-gia', 'Bảng giá']
]
const band = 'box-sizing:border-box;width:100%;max-width:72rem;margin-inline:auto;padding-inline:var(--vui-space-5)'
const anchor = ' style="scroll-margin-block-start:var(--vui-space-8)"'
const footerGroups = [
  ['Gia phả', ['Sơ đồ cả họ', 'Các chi', 'Ngày giỗ']],
  ['Tư liệu', ['Gia phả chữ Hán', 'Ảnh nhà thờ họ', 'Văn tế']],
  ['Liên hệ', ['Ban liên lạc họ', 'Góp tư liệu']]
]

const landingHtml = (main, lotusHtml) => `<div style="display:flex;flex-direction:column;width:100%;background:var(--vui-color-bg-canvas)">
  <header class="vui-navbar" style="position:sticky;top:0;z-index:var(--vui-layer-raised)">
    <div class="vui-navbar-start">
      <button class="vui-btn vui-navbar-toggle" data-variant="quiet" data-icon type="button" aria-label="Mở menu" onclick="this.closest('.vui-navbar').nextElementSibling.showModal()"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 6.5h16M4 12h16M4 17.5h16"/></svg></button>
      <a class="vui-navbar-brand" href="#">Gia phả họ Vạn</a>
    </div>
    <nav class="vui-navbar-center vui-navbar-collapse" aria-label="Chính">
      <ul class="vui-navbar-links">
${links.map(([href, label]) => `        <li><a class="vui-navbar-link" href="${href}">${label}</a></li>`).join('\n')}
      </ul>
    </nav>
    <div class="vui-navbar-end"><a class="vui-btn" data-variant="secondary" data-size="sm" href="#">Đăng nhập</a></div>
  </header>
  <dialog class="vui-drawer" data-side="start" closedby="any" aria-labelledby="lp-drawer-title">
    <h2 class="vui-dialog-title" id="lp-drawer-title">Gia phả họ Vạn</h2>
    <nav class="vui-nav-menu" aria-label="Chính">
      <ul>
${links.map(([href, label]) => `      <li><a class="vui-nav-menu-item" href="${href}" onclick="this.closest('dialog').close()"><span class="vui-nav-menu-label">${label}</span></a></li>`).join('\n')}
      </ul>
    </nav>
    <form method="dialog"><button class="vui-btn vui-dialog-close" data-variant="quiet" data-size="sm" data-icon aria-label="Đóng"><svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg></button></form>
  </dialog>
  <${main} style="flex:1;display:grid;grid-template-columns:minmax(0,1fr);gap:var(--vui-space-8);padding-block:var(--vui-space-6) var(--vui-space-8)">
    <div style="${band}">
      <section aria-labelledby="lp-title" style="position:relative;overflow:hidden;box-sizing:border-box;width:100%;padding:var(--vui-space-7) var(--vui-space-5);border:1px solid var(--vui-color-border-default);border-radius:var(--vui-mai-radius-lg);background:var(--vui-color-bg-raised);--vui-lotus-ground:var(--vui-color-bg-raised)">
        <div style="position:relative;display:flex;flex-wrap:wrap;align-items:center;gap:var(--vui-space-6)">
          <div style="flex:1 1 20rem;display:grid;justify-items:start;gap:var(--vui-space-4)">
            <h1 id="lp-title" style="${display};font-size:var(--vui-font-size-display);text-wrap:balance">Cây có cội, nước có nguồn</h1>
            <p style="${muted};max-width:34rem;font-size:var(--vui-font-size-body-lg)">Ghi lại mười bốn đời họ Vạn, từ cụ tổ ở làng ven sông Đáy tới các cháu sinh năm nay, để con cháu biết mình từ đâu tới.</p>
            <div style="display:flex;flex-wrap:wrap;gap:var(--vui-space-3)">
              <a class="vui-btn" data-variant="primary" data-size="lg" href="#">Bắt đầu ghi gia phả</a>
              <a class="vui-btn" data-variant="secondary" data-size="lg" href="#">Xem cây mẫu</a>
            </div>
          </div>
          <div style="flex:0 1 300px;min-width:160px;margin-inline:auto calc(var(--vui-space-6) * -1)">${lotusHtml}</div>
        </div>
      </section>
    </div>
    <div style="${band}">
${featuresHtml('lp-tinh-nang', anchor).replace(/^/gm, '      ')}
    </div>
    <div style="${band}">
${testimonialsHtml('lp-cam-nhan', anchor).replace(/^/gm, '      ')}
    </div>
    <div style="${band}">
${pricingHtml('lp-bang-gia', anchor).replace(/^/gm, '      ')}
    </div>
    <div style="${band}">
${ctaHtml('lp-cta').replace(/^/gm, '      ')}
    </div>
  </${main}>
  <footer style="${band};display:grid;gap:var(--vui-space-6);padding-block:var(--vui-space-6);border-block-start:1px solid var(--vui-color-border-default)">
    <div style="display:flex;flex-wrap:wrap;gap:var(--vui-space-6) var(--vui-space-7)">
      <div style="flex:1 1 16rem;display:grid;align-content:start;gap:var(--vui-space-3)">
        <div style="display:flex;align-items:center;gap:var(--vui-space-3)">
          <span class="vui-seal" aria-hidden="true"><span><span>Vạn</span></span></span>
          <strong style="font-family:var(--vui-font-family-display);font-size:var(--vui-font-size-heading)">Gia phả họ Vạn</strong>
        </div>
        <p style="margin:0;font-size:var(--vui-font-size-small);color:var(--vui-color-text-muted)">Mười bốn đời, một cuốn sổ chung cho cả họ.</p>
      </div>
      <nav aria-label="Chân trang" style="flex:2 1 24rem;display:flex;flex-wrap:wrap;gap:var(--vui-space-5) var(--vui-space-6)">
${footerGroups
  .map(
    ([title, items], i) => `        <div style="flex:1 1 9rem;display:grid;align-content:start;gap:var(--vui-space-3)">
          <h2 id="lp-ft-${i + 1}" style="margin:0;font-size:var(--vui-font-size-label);font-weight:var(--vui-font-weight-semibold)">${title}</h2>
          <ul aria-labelledby="lp-ft-${i + 1}" style="display:grid;gap:var(--vui-space-2);${list}">
${items.map((item) => `            <li><a class="vui-link" href="#">${item}</a></li>`).join('\n')}
          </ul>
        </div>`
  )
  .join('\n')}
      </nav>
    </div>
    <p style="margin:0;padding-block-start:var(--vui-space-4);border-block-start:1px solid var(--vui-color-border-default);font-size:var(--vui-font-size-small);color:var(--vui-color-text-muted)">© 2026 Họ Vạn, làng Đại Phùng.</p>
  </footer>
</div>`

// The docs page already has a <main> and an <h1>: the sample's are a <div> and stay an h1 only in the printed code.
// Nor does its bar stick, since the docs have their own.
export const landing = landingHtml('div', lotus)
  .replace('<h1 id="lp-title"', '<h2 id="lp-title"')
  .replace('</h1>', '</h2>')
  .replace(' style="position:sticky;top:0;z-index:var(--vui-layer-raised)"', '')
export const landingShown = landingHtml('main', '<!-- dist/lotus.svg, inline, with class="vui-lotus" aria-hidden="true" -->')
