// Plain-HTML versions of the app screen blocks, shared by the vi and en docs pages.
// Sample content is Vietnamese, as in the React blocks.
import { fundsChart } from './chart-examples.tsx'

const h1 = 'margin:0;font-family:var(--vui-font-family-display);font-size:var(--vui-font-size-heading);line-height:var(--vui-font-line-height-tight)'
const h2 = 'margin:0;font-family:var(--vui-font-family-display);font-size:var(--vui-font-size-title);line-height:var(--vui-font-line-height-tight)'
const muted = 'margin:0;color:var(--vui-color-text-muted)'
const icon = (d) =>
  `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`

const stats = [
  ['Quỹ hiện có', '128,4 triệu ₫', '<span class="vui-stat-trend" data-trend="up">Tăng 8%</span> so với cuối năm ngoái'],
  ['Thu tháng này', '18,2 triệu ₫', '<span class="vui-stat-trend" data-trend="up">Tăng 12%</span> nhờ dịp giỗ Thành hoàng'],
  ['Chi tháng này', '6,5 triệu ₫', 'Thay ngói mái tam quan'],
  ['Hộ đã đóng góp', '212 / 240', 'Còn 28 hộ chưa đóng năm nay']
]
const entries = [
  ['Gia đình ông Nguyễn Văn Bình', 'Công đức', '2.000.000 ₫'],
  ['Gia đình bà Trần Thị Hoa', 'Đóng góp sửa đình', '1.500.000 ₫'],
  ['Họ Vạn chi trưởng', 'Công đức', '5.000.000 ₫'],
  ['Gia đình anh Lê Văn Tâm', 'Quỹ khuyến học', '500.000 ₫']
]
const activity = [
  ['done', '02/12', '2026-12-02', 'Họp ban quản lý đình', 'Thống nhất thay ngói mái tam quan trước Tết.'],
  ['done', '12/12', '2026-12-12', 'Giỗ Thành hoàng làng', 'Thu 11,6 triệu ₫ công đức trong ngày.'],
  ['current', 'Hôm nay', '2026-12-20', 'Thợ bắt đầu lợp ngói', ''],
  ['', '27/1', '2027-01-27', 'Lễ khao vọng đầu xuân', 'Mời các cụ từ 70 tuổi trở lên.']
]

export const dashboard = `<section aria-labelledby="db-title" style="display:grid;gap:var(--vui-space-5);width:100%">
  <div style="display:flex;flex-wrap:wrap;align-items:end;justify-content:space-between;gap:var(--vui-space-3)">
    <div style="display:grid;gap:var(--vui-space-1)">
      <h2 id="db-title" style="${h1}">Quỹ đình làng Phú Mỹ</h2>
      <p style="${muted}">Năm 2026, số liệu đến sáng nay.</p>
    </div>
    <button class="vui-btn" data-variant="primary" type="button">Ghi khoản thu</button>
  </div>
  <dl class="vui-stats">
${stats.map(([label, value, desc]) => `    <div class="vui-stat">
      <dt class="vui-stat-label">${label}</dt>
      <dd class="vui-stat-value">${value}</dd>
      <dd class="vui-stat-desc">${desc}</dd>
    </div>`).join('\n')}
  </dl>
  ${fundsChart}
  <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,22rem),1fr));align-items:start;gap:var(--vui-space-5)">
    <section aria-labelledby="db-entries" style="display:grid;gap:var(--vui-space-3);min-width:0">
      <h2 id="db-entries" style="${h2}">Khoản thu gần đây</h2>
      <div class="vui-table-wrap" role="region" aria-labelledby="db-entries" tabindex="0">
        <table class="vui-table" data-density="compact">
          <thead><tr><th scope="col">Người đóng</th><th scope="col">Khoản</th><th scope="col" data-align="end">Số tiền</th></tr></thead>
          <tbody>
${entries.map(([name, kind, amount]) => `            <tr><th scope="row">${name}</th><td>${kind}</td><td data-align="end">${amount}</td></tr>`).join('\n')}
          </tbody>
        </table>
      </div>
      <p style="margin:0"><a class="vui-link" href="#">Xem mọi khoản thu</a></p>
    </section>
    <section aria-labelledby="db-activity" style="display:grid;gap:var(--vui-space-3);min-width:0">
      <h2 id="db-activity" style="${h2}">Việc của đình</h2>
      <ol class="vui-timeline" aria-labelledby="db-activity">
${activity.map(([status, time, date, title, text]) => `        <li class="vui-timeline-item"${status === 'done' ? ' data-status="done"' : status === 'current' ? ' aria-current="true"' : ''}>
          <span class="vui-timeline-marker" aria-hidden="true"></span>
          <div class="vui-timeline-content">
            <time class="vui-timeline-time" datetime="${date}">${time}</time>
            <p class="vui-timeline-title">${title}${status === 'done' ? '<span class="vui-sr-only">, đã qua</span>' : ''}</p>${text ? `
            <p class="vui-timeline-text">${text}</p>` : ''}
          </div>
        </li>`).join('\n')}
      </ol>
    </section>
  </div>
</section>`

const links = [
  ['Tổng quan', 'M1.75 9.25c1 1.1 2.2 1.3 3.4.75C8.4 8.5 10.8 6.3 12 3.25c1.2 3.05 3.6 5.25 6.85 6.75 1.2.55 2.4.35 3.4-.75M5 10.25V18a2.5 2.5 0 0 0 2.5 2.5h9A2.5 2.5 0 0 0 19 18v-7.75M9.75 20.5V15h4.5v5.5', true],
  ['Khoản thu', 'M13.5 2.75H7.25A2.25 2.25 0 0 0 5 5v14a2.25 2.25 0 0 0 2.25 2.25h9.5A2.25 2.25 0 0 0 19 19V8.25ZM13.5 2.75v5.5H19M8.75 12.5h6.5M8.75 16.5h6.5'],
  ['Hội viên', 'M10.25 3h3.5a1.25 1.25 0 0 1 1.25 1.25v2.5a1.25 1.25 0 0 1-1.25 1.25h-3.5a1.25 1.25 0 0 1-1.25-1.25v-2.5a1.25 1.25 0 0 1 1.25-1.25ZM4 16h3.5a1.25 1.25 0 0 1 1.25 1.25v2.5a1.25 1.25 0 0 1-1.25 1.25h-3.5a1.25 1.25 0 0 1-1.25-1.25v-2.5a1.25 1.25 0 0 1 1.25-1.25ZM16.5 16h3.5a1.25 1.25 0 0 1 1.25 1.25v2.5a1.25 1.25 0 0 1-1.25 1.25h-3.5a1.25 1.25 0 0 1-1.25-1.25v-2.5a1.25 1.25 0 0 1 1.25-1.25ZM12 8v4M5.75 16v-1.5A2.5 2.5 0 0 1 8.25 12h7.5a2.5 2.5 0 0 1 2.5 2.5V16'],
  ['Lịch lễ', 'M6.25 5h11.5a2.75 2.75 0 0 1 2.75 2.75v10a2.75 2.75 0 0 1-2.75 2.75h-11.5a2.75 2.75 0 0 1-2.75-2.75v-10a2.75 2.75 0 0 1 2.75-2.75ZM8 2.75V7M16 2.75V7M3.5 10.5h17']
]
const menu = (indent) =>
  links
    .map(([label, d, current]) => `${indent}<li><a class="vui-nav-menu-item" href="#"${current ? ' aria-current="page"' : ''}>${icon(d)}<span class="vui-nav-menu-label">${label}</span></a></li>`)
    .join('\n')

/** main is a div on the docs page (it already has a main); `shown` prints the real tag. */
const shell = (main) => `<div style="container:vui-navbar / inline-size;display:flex;flex-direction:column;width:100%;min-height:26rem;border:1px solid var(--vui-color-border-default);background:var(--vui-color-bg-canvas)">
  <header class="vui-navbar">
    <div class="vui-navbar-start">
      <button class="vui-btn vui-navbar-toggle" data-variant="quiet" data-icon type="button" aria-label="Mục lục" onclick="this.closest('.vui-navbar').nextElementSibling.showModal()"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 6.5h16M4 12h16M4 17.5h16"/></svg></button>
      <a class="vui-navbar-brand" href="#">Đình Phú Mỹ</a>
    </div>
    <div class="vui-navbar-end"><span class="vui-avatar" data-size="sm" data-hue="ngoc" role="img" aria-label="Nguyễn Văn Bình">B</span></div>
  </header>
  <dialog class="vui-drawer" data-side="start" closedby="any" aria-labelledby="as-drawer-title">
    <h2 class="vui-dialog-title" id="as-drawer-title">Đình Phú Mỹ</h2>
    <nav class="vui-nav-menu" aria-label="Mục lục">
      <ul>
${menu('        ')}
      </ul>
    </nav>
    <form method="dialog"><button class="vui-btn vui-dialog-close" data-variant="quiet" data-size="sm" data-icon aria-label="Đóng"><svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg></button></form>
  </dialog>
  <div style="display:flex;flex:1">
    <!-- .vui-navbar-collapse hides the side menu below 36rem, like the bar's links: the frame is a vui-navbar container -->
    <div class="vui-navbar-collapse" style="flex:none;border-inline-end:1px solid var(--vui-color-border-default)">
      <div style="position:sticky;top:0;display:grid;gap:var(--vui-space-3);padding:var(--vui-space-3)">
        <nav class="vui-nav-menu" aria-label="Mục lục">
          <ul>
${menu('            ')}
          </ul>
        </nav>
        <button class="vui-btn" data-variant="quiet" data-size="sm" data-icon type="button" aria-label="Thu gọn mục lục" aria-pressed="false" style="justify-self:start">${icon('M6.25 3.5h11.5a2.75 2.75 0 0 1 2.75 2.75v11.5a2.75 2.75 0 0 1-2.75 2.75h-11.5a2.75 2.75 0 0 1-2.75-2.75v-11.5a2.75 2.75 0 0 1 2.75-2.75ZM9.5 3.5v17')}</button>
      </div>
    </div>
    ${main('style="flex:1;min-width:0;padding:var(--vui-space-5)"', `
      <h2 style="${h1}">Tổng quan</h2>
      <p style="color:var(--vui-color-text-muted)">Nội dung của trang đặt ở đây.</p>
    `)}
  </div>
</div>`
export const appShell = shell((attrs, body) => `<div ${attrs}>${body}</div>`)
export const appShellShown = shell((attrs, body) => `<main ${attrs}>${body}</main>`)

export const appShellScript = `// Fold the side menu to icons; the labels become tooltips
for (const button of document.querySelectorAll('.vui-nav-menu + button[aria-pressed]')) {
  button.addEventListener('click', () => {
    const menu = button.previousElementSibling
    const folded = menu.toggleAttribute('data-collapsed')
    button.setAttribute('aria-pressed', String(folded))
    for (const label of menu.querySelectorAll('.vui-nav-menu-label')) {
      if (folded) label.parentElement.title = label.textContent
      else label.parentElement.removeAttribute('title')
    }
  })
}`

const members = [
  ['Phạm Đức Anh', 'Xóm Bến, Phú Mỹ', 2022, false],
  ['Bùi Thị Ánh', 'Xóm Bến, Phú Mỹ', 2013, true],
  ['Nguyễn Văn Bình', 'Thôn Đông, Phú Mỹ', 2008, true],
  ['Trần Thị Hoa', 'Thôn Đoài, Phú Mỹ', 2011, true],
  ['Vạn Thị Lan', 'Thôn Đông, Phú Mỹ', 2015, true]
]
const head = `<thead>
          <tr>
            <th scope="col" class="vui-table-select"><input class="vui-checkbox" type="checkbox" aria-label="Chọn tất cả"></th>
            <th scope="col" aria-sort="ascending"><button class="vui-table-sort" type="button">Họ và tên<span class="vui-sr-only">, tăng dần</span></button></th>
            <th scope="col">Quê</th>
            <th scope="col" aria-sort="none" data-align="end"><button class="vui-table-sort" type="button">Năm vào hội</button></th>
            <th scope="col">Hội phí 2026</th>
          </tr>
        </thead>`
const table = (id, rows, query, filter) => `<section aria-labelledby="${id}-title" style="display:grid;gap:var(--vui-space-4);width:100%">
  <div style="display:flex;flex-wrap:wrap;align-items:end;justify-content:space-between;gap:var(--vui-space-3)">
    <div style="display:grid;gap:var(--vui-space-1)">
      <h2 id="${id}-title" style="${h1}">Sổ hội viên</h2>
      <p style="${muted}">Hội đồng hương Phú Mỹ tại TP.HCM</p>
    </div>
    <button class="vui-btn" data-variant="primary" type="button">Thêm hội viên</button>
  </div>
  <div role="search" style="display:flex;flex-wrap:wrap;align-items:end;gap:var(--vui-space-3)">
    <div class="vui-field" style="flex:1 1 16rem">
      <label class="vui-label" for="${id}-q">Tìm theo tên hoặc quê</label>
      <input class="vui-input" id="${id}-q" type="search" value="${query}">
    </div>
    <div class="vui-join vui-toggle-group" role="radiogroup" aria-label="Lọc theo hội phí">
${[['all', 'Tất cả'], ['paid', 'Đã đóng'], ['owing', 'Còn nợ']].map(([value, label]) => `      <label class="vui-toggle"><input type="radio" name="${id}-filter" value="${value}"${value === filter ? ' checked' : ''}> ${label}</label>`).join('\n')}
    </div>
  </div>
  <p role="status" style="${muted}">${rows.length ? 'Đã chọn 1 hội viên' : '0 hội viên'}</p>
  <div class="vui-table-wrap" role="region" aria-labelledby="${id}-title" tabindex="0">
    <table class="vui-table">
      ${rows.length ? head : head.replace('aria-label="Chọn tất cả"', 'aria-label="Chọn tất cả" disabled')}
      <tbody>
${rows.length
  ? rows.map(([name, home, year, paid], i) => `        <tr${i === 2 ? ' data-selected' : ''}><td class="vui-table-select"><input class="vui-checkbox" type="checkbox" aria-label="Chọn ${name}"${i === 2 ? ' checked' : ''}></td><th scope="row">${name}</th><td>${home}</td><td data-align="end">${year}</td><td><span class="vui-tag" data-tone="${paid ? 'success' : 'accent'}">${paid ? 'Đã đóng' : 'Còn nợ'}</span></td></tr>`).join('\n')
  : `        <tr class="vui-table-empty"><td colspan="5"><div class="vui-empty">
          <h2 class="vui-empty-title">Không có hội viên nào khớp</h2>
          <p class="vui-empty-text">Thử tìm không dấu, hoặc xem tất cả hội viên.</p>
          <div class="vui-empty-actions"><button class="vui-btn" data-variant="secondary" type="button">Xoá bộ lọc</button></div>
        </div></td></tr>`}
      </tbody>
    </table>
  </div>${rows.length ? `
  <nav class="vui-pagination" aria-label="Phân trang">
    <ul>
      <li><span class="vui-page" data-step data-disabled aria-hidden="true"><span class="vui-page-arrow" aria-hidden="true">←</span> Trước</span></li>
      <li><a class="vui-page" href="#" aria-label="Trang 1" aria-current="page">1</a></li>
      <li><a class="vui-page" href="#" aria-label="Trang 2">2</a></li>
      <li><a class="vui-page" data-step href="#" rel="next">Sau <span class="vui-page-arrow" aria-hidden="true">→</span></a></li>
    </ul>
  </nav>` : ''}
</section>`

export const dataTable = table('dt', members, '', 'all')
export const dataTableEmpty = table('dt-empty', [], 'Trịnh', 'owing')

export const dataTableScript = `// Keep select all, the row tint and the count in step with the boxes
for (const table of document.querySelectorAll('.vui-table:has(thead .vui-table-select)')) {
  const all = table.querySelector('thead input')
  const boxes = [...table.querySelectorAll('tbody input')]
  const status = table.closest('section').querySelector('[role=status]')
  if (!boxes.length) continue
  const sync = () => {
    const count = boxes.filter((box) => box.checked).length
    all.checked = count === boxes.length
    all.indeterminate = count > 0 && count < boxes.length
    for (const box of boxes) box.closest('tr').toggleAttribute('data-selected', box.checked)
    status.textContent = count ? 'Đã chọn ' + count + ' hội viên' : boxes.length + ' hội viên'
  }
  all.addEventListener('change', () => {
    for (const box of boxes) box.checked = all.checked
    sync()
  })
  for (const box of boxes) box.addEventListener('change', sync)
  sync()
}`
