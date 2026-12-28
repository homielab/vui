# Vietnam UI screens (blocks)

Three ready-made screens and two parts of a page (Hero, Footer) built from the components, as plain HTML; the React versions install with `npx shadcn add @vui/<name>` into `components/`. Docs page: `/blocks/`; the landing page parts (Features, Pricing, Testimonials, Cta, Landing) are on `/landing/`, the app screens (Dashboard, App shell, Data table) on `/app-screens/`, the lunar calendar blocks (Age card, Death anniversary card, Lunar date converter) on `/lunar-blocks/`, the commerce screens (Bank transfer, Shipping address, Invoice) on `/commerce/`.

- No CSS or tokens of their own: the layout is a few `style` lines on tokens (`--vui-space-*`, `--vui-font-*`), so it moves to Tailwind or your own CSS as is.
- One primary button per screen and at most one large accent (the lotus).
- The lotus in HTML: inline the package's `dist/lotus-icon.svg` (as in [Lotus](components.md#lotus)); on a card, set `--vui-lotus-ground: var(--vui-color-bg-raised)`. React uses `<Lotus simple />`.
- The React blocks install into `components/` and bring the components they use.

## Sign in (`@vui/sign-in`)

Card, Input, Checkbox, Button and one lotus. Both fields carry `autocomplete` so browsers can fill them; Tab goes username, password, remember me, sign in, forgot password.

```html
<article class="vui-card" style="width:100%;max-width:400px;margin-inline:auto">
  <div class="vui-card-body">
    <form method="post" style="display:grid;gap:var(--vui-space-4)">
      <div style="display:grid;justify-items:center;gap:var(--vui-space-2);text-align:center">
        <div style="width:56px;--vui-lotus-ground:var(--vui-color-bg-raised)"><!-- dist/lotus-icon.svg, inline --></div>
        <h2 class="vui-card-title">Đăng nhập</h2>
        <p class="vui-card-text">Tiếp tục ghi chép gia phả họ Vạn.</p>
      </div>
      <div class="vui-field">
        <label class="vui-label" for="si-user">Số điện thoại hoặc email <span class="vui-required" aria-hidden="true">*</span></label>
        <input class="vui-input" id="si-user" name="username" type="text" autocomplete="username" required>
      </div>
      <div class="vui-field">
        <label class="vui-label" for="si-pass">Mật khẩu <span class="vui-required" aria-hidden="true">*</span></label>
        <input class="vui-input" id="si-pass" name="password" type="password" autocomplete="current-password" required>
      </div>
      <label class="vui-check"><input class="vui-checkbox" type="checkbox" name="remember" checked> <span>Ghi nhớ đăng nhập trên máy này</span></label>
      <button class="vui-btn" data-variant="primary" type="submit" style="width:100%">Đăng nhập</button>
      <p class="vui-card-text" style="text-align:center"><a class="vui-link" href="#">Quên mật khẩu?</a></p>
    </form>
  </div>
</article>
```

```tsx
import { SignInForm } from '@/components/sign-in'

<SignInForm action='/dang-nhap' forgotHref='/quen-mat-khau' />
```

## Account settings (`@vui/account-settings`)

Alert, Fieldset, Input, Select, Switch and Button. The switches here are saved with the form on "Lưu thay đổi" (Save changes); to apply one at once, save it in `onCheckedChange`.

```html
<form method="post" style="display:grid;gap:var(--vui-space-5);width:100%;max-width:560px">
  <h2 style="margin:0;font-family:var(--vui-font-family-display);font-size:var(--vui-font-size-title);line-height:var(--vui-font-line-height-tight)">Cài đặt tài khoản</h2>
  <div class="vui-alert" data-tone="accent">
    <p class="vui-alert-title"><span class="vui-sr-only">Cảnh báo: </span>Email chưa được xác minh</p>
    <p class="vui-alert-text">Mở thư gửi tới hang.nguyen@example.com. Chưa xác minh thì bạn chưa nhận được lời nhắc ngày giỗ qua email.</p>
    <div class="vui-alert-actions"><button class="vui-btn" data-variant="secondary" data-size="sm" type="button">Gửi lại thư xác minh</button></div>
  </div>
  <fieldset class="vui-fieldset">
    <legend class="vui-legend">Thông tin cá nhân</legend>
    <div class="vui-field">
      <label class="vui-label" for="st-name">Họ và tên <span class="vui-required" aria-hidden="true">*</span></label>
      <input class="vui-input" id="st-name" name="name" type="text" autocomplete="name" value="Nguyễn Thị Hằng" required>
    </div>
    <div class="vui-field">
      <label class="vui-label" for="st-email">Email</label>
      <input class="vui-input" id="st-email" name="email" type="email" autocomplete="email" value="hang.nguyen@example.com">
    </div>
    <div class="vui-field">
      <label class="vui-label" for="st-prov">Quê quán</label>
      <div class="vui-select-wrap">
        <select class="vui-select" id="st-prov" name="province">
          <option value="" disabled hidden>Chọn tỉnh, thành</option>
          <option selected>Phú Thọ</option>
          <option>Hà Nội</option>
          <option>Nghệ An</option>
          <option>Huế</option>
          <option>Cần Thơ</option>
        </select>
      </div>
    </div>
  </fieldset>
  <fieldset class="vui-fieldset">
    <legend class="vui-legend">Thông báo</legend>
    <label class="vui-switch-label"><input class="vui-switch" type="checkbox" role="switch" name="remind" checked> Nhắc ngày giỗ trước một tuần</label>
    <label class="vui-switch-label"><input class="vui-switch" type="checkbox" role="switch" name="added" checked> Báo khi có người được thêm vào cây</label>
    <label class="vui-switch-label"><input class="vui-switch" type="checkbox" role="switch" name="digest"> Thư tổng hợp hằng tháng</label>
  </fieldset>
  <div style="display:flex;flex-wrap:wrap;gap:var(--vui-space-3)">
    <button class="vui-btn" data-variant="primary" type="submit">Lưu thay đổi</button>
    <button class="vui-btn" data-variant="secondary" type="reset">Huỷ</button>
  </div>
</form>
```

```tsx
import { AccountSettings } from '@/components/account-settings'

<AccountSettings action='/tai-khoan' unverifiedEmail='hang.nguyen@example.com' />
```

## List (`@vui/member-list`)

Table, Tag, DropdownMenu, Pagination; with nobody yet, an EmptyState takes the table's place. Each row's actions button has its own name ("Thao tác cho Vạn Văn Minh", Actions for …); "Xoá khỏi cây" (Remove from the tree) should open a confirming Dialog.

```html
<section aria-labelledby="ml-title" style="display:grid;gap:var(--vui-space-4);width:100%">
  <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:var(--vui-space-3)">
    <h2 id="ml-title" style="margin:0;font-family:var(--vui-font-family-display);font-size:var(--vui-font-size-title);line-height:var(--vui-font-line-height-tight)">Thành viên chi trưởng</h2>
    <button class="vui-btn" data-variant="primary" type="button">Thêm thành viên</button>
  </div>
  <div class="vui-table-wrap" role="region" aria-labelledby="ml-title" tabindex="0">
    <table class="vui-table">
      <thead><tr><th scope="col">Họ và tên</th><th scope="col" data-align="end">Đời</th><th scope="col" data-align="end">Năm sinh</th><th scope="col">Trạng thái</th><th scope="col"><span class="vui-sr-only">Thao tác</span></th></tr></thead>
      <tbody>
      <tr>
        <th scope="row">Vạn Văn Minh</th><td data-align="end">4</td><td data-align="end">1928</td><td><span class="vui-tag" data-tone="success">Đã xác minh</span></td>
        <td data-align="end">
          <button class="vui-btn" data-variant="quiet" data-size="sm" data-icon type="button" popovertarget="ml-menu-1" aria-label="Thao tác cho Vạn Văn Minh"><svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/></svg></button>
          <div class="vui-menu" id="ml-menu-1" popover role="group" aria-label="Thao tác cho Vạn Văn Minh">
            <button class="vui-menu-item" type="button">Sửa thông tin</button>
            <hr class="vui-menu-separator">
            <button class="vui-menu-item" data-tone="danger" type="button">Xoá khỏi cây</button>
          </div>
        </td>
      </tr>
      <tr>
        <th scope="row">Vạn Đức Hùng</th><td data-align="end">5</td><td data-align="end">1961</td><td><span class="vui-tag" data-tone="accent">Chờ duyệt</span></td>
        <td data-align="end">
          <button class="vui-btn" data-variant="quiet" data-size="sm" data-icon type="button" popovertarget="ml-menu-2" aria-label="Thao tác cho Vạn Đức Hùng"><svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/></svg></button>
          <div class="vui-menu" id="ml-menu-2" popover role="group" aria-label="Thao tác cho Vạn Đức Hùng">
            <button class="vui-menu-item" type="button">Sửa thông tin</button>
            <hr class="vui-menu-separator">
            <button class="vui-menu-item" data-tone="danger" type="button">Xoá khỏi cây</button>
          </div>
        </td>
      </tr>
      <tr>
        <th scope="row">Vạn Thị Ánh</th><td data-align="end">6</td><td data-align="end" class="vui-table-muted">Chưa rõ</td><td><span class="vui-tag">Thiếu thông tin</span></td>
        <td data-align="end">
          <button class="vui-btn" data-variant="quiet" data-size="sm" data-icon type="button" popovertarget="ml-menu-3" aria-label="Thao tác cho Vạn Thị Ánh"><svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/></svg></button>
          <div class="vui-menu" id="ml-menu-3" popover role="group" aria-label="Thao tác cho Vạn Thị Ánh">
            <button class="vui-menu-item" type="button">Sửa thông tin</button>
            <hr class="vui-menu-separator">
            <button class="vui-menu-item" data-tone="danger" type="button">Xoá khỏi cây</button>
          </div>
        </td>
      </tr>
      </tbody>
    </table>
  </div>
  <nav class="vui-pagination" aria-label="Phân trang">
    <ul>
      <li><span class="vui-page" data-step data-disabled aria-hidden="true"><span class="vui-page-arrow" aria-hidden="true">←</span> Trước</span></li>
      <li><a class="vui-page" href="#" aria-label="Trang 1" aria-current="page">1</a></li>
      <li><a class="vui-page" href="#" aria-label="Trang 2">2</a></li>
      <li><span class="vui-page-gap" aria-hidden="true">…</span></li>
      <li><a class="vui-page" href="#" aria-label="Trang 5">5</a></li>
      <li><a class="vui-page" data-step href="#" rel="next">Sau <span class="vui-page-arrow" aria-hidden="true">→</span></a></li>
    </ul>
  </nav>
</section>
```

Script for the scrolling frame, as in Table:

```js
// The frame can be focused only while it scrolls
for (const frame of document.querySelectorAll('.vui-table-wrap')) {
  new ResizeObserver(() => {
    if (frame.scrollWidth > frame.clientWidth) frame.tabIndex = 0
    else frame.removeAttribute('tabindex')
  }).observe(frame)
}
```

With nobody yet:

```html
<section aria-labelledby="ml-empty-title" style="display:grid;gap:var(--vui-space-4);width:100%">
  <h2 id="ml-empty-title" style="margin:0;font-family:var(--vui-font-family-display);font-size:var(--vui-font-size-title);line-height:var(--vui-font-line-height-tight)">Thành viên chi thứ ba</h2>
  <div class="vui-empty">
    <div class="vui-empty-art" aria-hidden="true"><!-- dist/lotus-icon.svg, inline --></div>
    <h3 class="vui-empty-title">Chi này chưa có ai</h3>
    <p class="vui-empty-text">"Cây có cội, nước có nguồn." Bắt đầu từ người đời trước nhất mà bạn biết.</p>
    <div class="vui-empty-actions"><button class="vui-btn" data-variant="primary" type="button">Thêm người đầu tiên</button></div>
  </div>
</section>
```

```tsx
import { MemberList } from '@/components/member-list'

<MemberList
  members={members}
  page={page}
  pages={5}
  href={(n) => `/thanh-vien?trang=${n}`}
  onAdd={openAddDialog}
  onEdit={(m) => router.push(`/thanh-vien/${m.id}`)}
  onRemove={confirmRemove}
/>
```

## Hero (`@vui/hero`)

The opening of a landing page: a title, a line of text, one primary and one secondary button. The lotus is the only accent: large, bleeding off the end edge; on a narrow screen it moves under the words, never behind them. The two buttons are links with Button's classes (`<a class="vui-btn …">`) because they go to another page. In a real page the title is an `<h1>`.

```html
<section aria-labelledby="hero-title" style="position:relative;overflow:hidden;box-sizing:border-box;width:100%;padding:var(--vui-space-7) var(--vui-space-5);border:1px solid var(--vui-color-border-default);border-radius:var(--vui-mai-radius-lg);background:var(--vui-color-bg-raised);--vui-lotus-ground:var(--vui-color-bg-raised)">
  <div style="position:relative;display:flex;flex-wrap:wrap;align-items:center;gap:var(--vui-space-6)">
    <div style="flex:1 1 20rem;display:grid;justify-items:start;gap:var(--vui-space-4)">
      <h2 id="hero-title" style="margin:0;font-family:var(--vui-font-family-display);font-size:var(--vui-font-size-display);line-height:var(--vui-font-line-height-tight);text-wrap:balance">Cây có cội, nước có nguồn</h2>
      <p style="margin:0;max-width:34rem;font-size:var(--vui-font-size-body-lg);color:var(--vui-color-text-muted)">Ghi lại mười bốn đời họ Vạn, từ cụ tổ ở làng ven sông Đáy tới các cháu sinh năm nay, để con cháu biết mình từ đâu tới.</p>
      <div style="display:flex;flex-wrap:wrap;gap:var(--vui-space-3)">
        <a class="vui-btn" data-variant="primary" data-size="lg" href="#">Bắt đầu ghi gia phả</a>
        <a class="vui-btn" data-variant="secondary" data-size="lg" href="#">Xem cây mẫu</a>
      </div>
    </div>
    <div style="flex:0 1 300px;min-width:160px;margin-inline:auto calc(var(--vui-space-6) * -1)"><!-- dist/lotus.svg, inline, with class="vui-lotus" aria-hidden="true" --></div>
  </div>
</section>
```

With a motif behind the words: a Motif at `data-strength="quiet"` over the whole block (needs `patterns.css`). For a photo, put it in place of the lotus, cut to eave corners with Mask; with a photo, drop the lotus: one accent per screen. The motif is the first child of the section:

```html
<div class="vui-motif vui-motif-song-nuoc" data-strength="quiet" aria-hidden="true" style="position:absolute;inset:0"></div>
```

```tsx
import { Hero } from '@/components/hero'

<Hero
  title='Cây có cội, nước có nguồn'
  description='Ghi lại mười bốn đời họ Vạn…'
  primary={{ label: 'Bắt đầu ghi gia phả', href: '/dang-ky' }}
  secondary={{ label: 'Xem cây mẫu', href: '/cay-mau' }}
  motif='song-nuoc'
/>
```

- `title`, `description`, `primary` and `secondary` (`{ label, href }`), `motif` (a motif name), `media` (in place of the lotus), `headingLevel` (1 by default, or 2); other props go to the `<section>`.

## Footer (`@vui/footer`)

The end of a page. A piece of calligraphy ends with the lạc khoản: the writer's name and a cinnabar seal; so does the page, its name next to the seal. Beside it, columns of links in one `<nav aria-label="Chân trang">` (each column's title names its list), and the copyright line last. The links have the Link look: always underlined. The seal is `aria-hidden` here because the name stands right next to it. The columns wrap when narrow.

```html
<footer style="display:grid;gap:var(--vui-space-6);box-sizing:border-box;width:100%;padding:var(--vui-space-6) var(--vui-space-5);border-block-start:1px solid var(--vui-color-border-default)">
  <div style="display:flex;flex-wrap:wrap;gap:var(--vui-space-6) var(--vui-space-7)">
    <div style="flex:1 1 16rem;display:grid;align-content:start;gap:var(--vui-space-3)">
      <div style="display:flex;align-items:center;gap:var(--vui-space-3)">
        <span class="vui-seal" aria-hidden="true"><span><span>Vạn</span></span></span>
        <strong style="font-family:var(--vui-font-family-display);font-size:var(--vui-font-size-heading)">Gia phả họ Vạn</strong>
      </div>
      <p style="margin:0;font-size:var(--vui-font-size-small);color:var(--vui-color-text-muted)">Mười bốn đời, một cuốn sổ chung cho cả họ.</p>
    </div>
    <nav aria-label="Chân trang" style="flex:2 1 24rem;display:flex;flex-wrap:wrap;gap:var(--vui-space-5) var(--vui-space-6)">
      <div style="flex:1 1 9rem;display:grid;align-content:start;gap:var(--vui-space-3)">
        <h2 id="ft-1" style="margin:0;font-size:var(--vui-font-size-label);font-weight:var(--vui-font-weight-semibold)">Gia phả</h2>
        <ul aria-labelledby="ft-1" style="display:grid;gap:var(--vui-space-2);margin:0;padding:0;list-style:none">
          <li><a class="vui-link" href="#">Sơ đồ cả họ</a></li>
          <li><a class="vui-link" href="#">Các chi</a></li>
          <li><a class="vui-link" href="#">Ngày giỗ</a></li>
        </ul>
      </div>
      <div style="flex:1 1 9rem;display:grid;align-content:start;gap:var(--vui-space-3)">
        <h2 id="ft-2" style="margin:0;font-size:var(--vui-font-size-label);font-weight:var(--vui-font-weight-semibold)">Tư liệu</h2>
        <ul aria-labelledby="ft-2" style="display:grid;gap:var(--vui-space-2);margin:0;padding:0;list-style:none">
          <li><a class="vui-link" href="#">Gia phả chữ Hán</a></li>
          <li><a class="vui-link" href="#">Ảnh nhà thờ họ</a></li>
          <li><a class="vui-link" href="#">Văn tế</a></li>
        </ul>
      </div>
      <div style="flex:1 1 9rem;display:grid;align-content:start;gap:var(--vui-space-3)">
        <h2 id="ft-3" style="margin:0;font-size:var(--vui-font-size-label);font-weight:var(--vui-font-weight-semibold)">Liên hệ</h2>
        <ul aria-labelledby="ft-3" style="display:grid;gap:var(--vui-space-2);margin:0;padding:0;list-style:none">
          <li><a class="vui-link" href="#">Ban liên lạc họ</a></li>
          <li><a class="vui-link" href="#">Góp tư liệu</a></li>
        </ul>
      </div>
    </nav>
  </div>
  <div style="display:flex;flex-wrap:wrap;justify-content:space-between;gap:var(--vui-space-2) var(--vui-space-5);padding-block-start:var(--vui-space-4);border-block-start:1px solid var(--vui-color-border-default)">
    <p style="margin:0;font-size:var(--vui-font-size-small);color:var(--vui-color-text-muted)">© 2026 Họ Vạn, làng Đại Phùng.</p>
    <ul style="display:flex;flex-wrap:wrap;gap:var(--vui-space-2) var(--vui-space-4);margin:0;padding:0;list-style:none;font-size:var(--vui-font-size-small)">
      <li><a class="vui-link" href="#">Quyền riêng tư</a></li>
      <li><a class="vui-link" href="#">Điều khoản</a></li>
    </ul>
  </div>
</footer>
```

```tsx
import { Footer } from '@/components/footer'

<Footer
  name='Gia phả họ Vạn'
  seal='Vạn'
  groups={[
    { title: 'Gia phả', links: [{ label: 'Sơ đồ cả họ', href: '/so-do' }, { label: 'Các chi', render: <NextLink href='/chi' /> }] }
  ]}
  copyright='© 2026 Họ Vạn, làng Đại Phùng.'
/>
```

- `name`, `seal` (one or two short lines), `tagline`, `groups` (`{ title, links }`, each link `{ label, href }` or `render` for your router's link), `copyright`, `legal` (the links on the copyright line), `label` (the name of the `<nav>`, "Chân trang" by default); other props go to the `<footer>`.

## Landing page parts

Between Hero and Footer; the full plain HTML is on the docs page `/landing/`. Each part is a `<section aria-labelledby>` with an `<h2>`, its points `<h3>`; the page's one `<h1>` and one lotus are in the Hero. The primary button does one thing: the Hero states it, the Cta repeats it, the picked plan uses it.

### Features (`@vui/features`)

A title and a line, then `<ul>` in a grid `repeat(auto-fit, minmax(min(100%, 15rem), 1fr))` of three to six points: an icon (`aria-hidden`), or a small `Seal` with the number (`aria-hidden`), an `<h3>` and a muted line. Props: `title`, `description`, `items: { title, description, icon? }[]`, `headingLevel`.

### Pricing (`@vui/pricing`)

Two or three plans in a `<ul>` grid (`minmax(min(100%, 11rem), 1fr)`, so three fit in 36rem); the picked one has `border: 2px solid var(--vui-color-primary-default)`, a primary Tag and the primary button, the others secondary buttons. Below, the comparison is a Table with a `<caption>`, plan names in `<th scope="col">`, features in `<th scope="row">`; yes / no cells hold a mark (`aria-hidden`) and the word ("Có" / "Không"). Props: `plans: { name, price, period?, description?, featured?, action }[]`, `rows: { label, values: (boolean | string)[] }[]`, `labels`.

### Testimonials (`@vui/testimonials`)

Each quote a `<figure>`: `<blockquote><p>` and a `<figcaption>` with a decorative Avatar, the name in `<strong>` and who they are in muted small text. Props: `items: { quote, name, role?, avatar? }[]`.

### Call to action (`@vui/cta`)

A centred band on `--vui-color-primary-soft` with a quiet Motif (`mai-ngoi`, coloured `--vui-color-primary-default`, needs `patterns.css`): `<h2>`, one line that removes a worry, the primary button and a secondary one (quiet fails contrast on the soft ground). Put `grid-template-columns: minmax(0, 1fr)` on its inner grid so long titles wrap on phones.

### Landing (`@vui/landing`)

Navbar (sticky, `z-index: var(--vui-layer-raised)`; links are in-page anchors and open in a Drawer on phones), `<main>` with Hero, Features, Testimonials, Pricing, Cta, each in a band `max-width: 72rem; margin-inline: auto`, then Footer. `<main>` is a grid with `grid-template-columns: minmax(0, 1fr)`: without it a wide table widens the whole column on phones. Anchored sections get `scroll-margin-block-start` so the bar does not cover them. It imports the other blocks with `./hero` etc.; edit `components/landing.tsx` or pass your own parts as `children`.

## App screens

Screens for the inside of an app; the full plain HTML is on the docs page `/app-screens/`. Each has exactly one `<h1>` and one primary button; parts inside use `<h2>`.

### Dashboard (`@vui/dashboard`)

Stat group (four figures), a BarChart of money in and out, a compact Table of the latest entries with a Link to all, and a Timeline of what was done, is under way and comes next; two columns that become one when narrow. Props: `title`, `description`, `stats`, `chart` (the props of `BarChart`, `null` for none), `entries`, `activity`, `entriesHref`, `onAdd`.

### App shell (`@vui/app-shell`)

Navbar on top, NavMenu at the side that folds to icons (a quiet button with `aria-pressed`), the page in `<main>`. On phones the side menu hides and the Navbar's toggle opens the same links in a Drawer. The trick, no media query: the frame is the Navbar's container, and the sidebar carries `.vui-navbar-collapse`, so both hide below 36rem of the frame's width. Don't set `display` inline on the sidebar.

```html
<div style="container:vui-navbar / inline-size;display:flex;flex-direction:column;min-height:100dvh">
  <header class="vui-navbar"><!-- toggle (opens the drawer), brand, end --></header>
  <dialog class="vui-drawer" data-side="start" closedby="any"><!-- the same nav --></dialog>
  <div style="display:flex;flex:1">
    <div class="vui-navbar-collapse" style="border-inline-end:1px solid var(--vui-color-border-default)">
      <nav class="vui-nav-menu" aria-label="Mục lục"><!-- links --></nav>
    </div>
    <main style="flex:1;min-width:0;padding:var(--vui-space-5)"><h1>Tổng quan</h1></main>
  </div>
</div>
```

React: `<AppShell brand='…' links={[{ href, label, icon, current }]}><Dashboard /></AppShell>`; for a router, give `NavMenuItem` and `NavbarBrand` a `render={<Link href='…' />}` in the file.

### Data table (`@vui/data-table`)

A `role="search"` area with a search Input and a ToggleGroup filter, a `role="status"` line (row count, or "Đã chọn N hội viên" with an action button), Table with select-all, sortable headers and Tag cells, an empty row holding an EmptyState with "Xoá bộ lọc" (secondary), and Pagination. Search folds Vietnamese marks (`normalize('NFD')`, strip marks, `đ` → `d`), so "binh" finds "Bình". Vietnamese names sort by the given name (the last word) with `localeCompare(…, 'vi')`, not by the family name. It works on the data it is given; for server data, lift `query`, `filter`, `sort`, `page` up and fetch by them.

## Commerce screens

Three screens for selling in Vietnam; the full plain HTML and its scripts are on the docs page `/commerce/`. They show details and submit a form: no payment gateway, no request of their own.

### Bank transfer (`@vui/bank-transfer`)

A Card with the state on top, then the VietQR code (`.vui-vietqr`) beside `<dl class="vui-vietqr-details">` with bank, account, holder, amount and memo, each row ending in a small secondary Button "Chép" whose hidden text names the row. People paying on the phone they are holding cannot scan their own screen, so the rows matter as much as the code.

- Copy raw values: the amount as `1150200` (no dots, no ₫), the memo without marks, exactly as in the code (`vietQRMemo`). Say "Đã chép số tiền." in a `role="status"` line.
- `status='waiting'`: a Status "Đang chờ chuyển khoản" and, outside the status region, an inline Countdown for the hold. `status='received'`: a success Alert; code and clock are gone.
- Only the server decides that the money came. No "I have paid" button that is taken at its word.
- Time is up: hide the code, set the copy buttons `aria-disabled="true"`, show a warning Alert that says not to pay with these details.
- Plain HTML counts `data-seconds-left`, not a time of day: the visitor's clock may be wrong.

```tsx
<BankTransfer bin='970415' bankName='VietinBank' account='CT1111' accountName='BAN VAN DONG CUU TRO TRUNG UONG' amount={order.total} memo={order.code} expiresAt={order.heldUntil} status={order.paid ? 'received' : 'waiting'} onExpire={refreshOrder} />
```

Also `receivedMessage`, `expiredActions`, `note`, `countdownUnits` (add `'hours'` for a long hold), `title`, `headingLevel`. That account is a sample (the relief account of the Vietnam Fatherland Front): always replace it with the shop's own.

### Shipping address (`@vui/shipping-address`)

A Card with one form: full name, phone, province then ward (AddressSelect; no district since 1 July 2025), house number and street, an optional note, one primary button. It submits `fullName`, `phone` (`0912345678`), `address.province`, `address.provinceName`, `address.ward`, `address.wardName`, `address.street`, `note`. Store codes and names. Errors are in Vietnamese under each field; the server checks again and passes its own through `errors`.

```tsx
<ShippingAddressForm action={saveAddress} defaultValue={saved} errors={state.errors} loading={pending} />
```

`defaultValue` is `{ fullName, phone, address: { province, ward }, street, note }` with the address as codes; also `submitLabel`, `loadWards`, `title`, `headingLevel`. Plain HTML uses two `<select>` and the ward script of [Address select](components.md#address-select), and sends codes only.

### Invoice (`@vui/invoice`)

A Card with number and date, seller and buyer, a compact Table with the caption "Hàng hoá", the sums in a `<dl>`, "Số tiền bằng chữ" from `docSoTienVND`, an optional large Seal "Đã thanh toán", and a secondary button "In hoá đơn". Its print CSS (`INVOICE_PRINT_CSS`, scoped to `[data-invoice]`) gives A4, dark ink on white in either theme and no buttons; the print button sets `data-invoice-printing` so only the invoice goes on the paper.

```tsx
<Invoice number='HD-2012' date='2026-12-20' seller={shop} buyer={customer} items={[{ id: 'non-la', name: 'Nón lá làng Chuông', unit: 'chiếc', quantity: 3, price: 85000 }]} taxRate={8} paid />
```

`price` is before tax, `taxRate` in per cent. `invoiceTotals(items, taxRate)` returns `{ subtotal, tax, total }`: use it on the server too, so the transfer asks for the same amount. It is not a legal e-invoice (hoá đơn điện tử); don't present it as one.

## Lunar calendar blocks

Blocks that take a solar date and answer in the Vietnamese lunar calendar; the full plain HTML is on the docs page `/lunar-blocks/`. Every lunar value comes from `lunar.ts` (`@vui/lunar`), never from your own arithmetic: the lunar year turns at Tết, not on 1 January.

### Age card (`@vui/age-card`)

A Card with a large Seal holding the can chi year (`aria-hidden`, the text says it too; the card's one accent), an `<h2>`, a field for the solar birthday (labelled as solar; no day after today) and one `role="status"` region with the result: a vertical Stat group (lunar date "24 tháng Chạp" + "năm Kỷ Tỵ (1989)", the animal "Rắn" + "tuổi Tỵ", tuổi mụ "38 tuổi") and, for a birthday before Tết, an info Alert that names that year's Tết date and says why the year is the one before (20/01/1990 is Kỷ Tỵ, not Canh Ngọ: Tết came on 27/01/1990). Without the explanation people think the result is wrong.

```html
<article class="vui-card" style="width:100%;max-width:30rem;margin-inline:auto">
  <div class="vui-card-body" style="display:grid;gap:var(--vui-space-4)">
    <div style="display:flex;align-items:center;gap:var(--vui-space-3)">
      <span class="vui-seal" data-size="lg" aria-hidden="true"><span><span>Kỷ</span><span>Tỵ</span></span></span>
      <div><h2 class="vui-card-title">Tuổi theo âm lịch</h2><p class="vui-card-text">…</p></div>
    </div>
    <form method="get" style="display:flex;flex-wrap:wrap;align-items:end;gap:var(--vui-space-3)">
      <div class="vui-field" style="flex:1 1 12rem">
        <label class="vui-label" for="ngay-sinh">Ngày sinh (dương lịch)</label>
        <input class="vui-input" type="date" id="ngay-sinh" name="ngay-sinh" value="1990-01-20" max="2026-12-21" required>
      </div>
      <button class="vui-btn" data-variant="primary" type="submit">Xem tuổi</button>
    </form>
    <div role="status" style="display:grid;gap:var(--vui-space-4)">
      <dl class="vui-stats" data-orientation="vertical"><!-- .vui-stat × 3: label, value, desc --></dl>
      <div class="vui-alert" data-tone="info">
        <p class="vui-alert-title">Vì sao là Kỷ Tỵ mà không phải Canh Ngọ?</p>
        <p class="vui-alert-text">Năm âm lịch đổi ở Tết chứ không ở ngày 1 tháng 1. Tết Canh Ngọ rơi vào ngày 27/01/1990…</p>
      </div>
    </div>
  </div>
</article>
```

Plain HTML has no script: the form sends the birthday and the server fills the result with `toLunar`, `lunarYearName`, `zodiac`, `tuoiMu`. React: `<AgeCard defaultValue={new Date(1990, 0, 20)} onValueChange={…} />` works it out as the date is typed or picked (DatePicker with the lunar calendar); `today` sets the day tuổi mụ is counted on, `title`, `description`, `headingLevel`.

### Death anniversary card (`@vui/anniversary-card`)

For a ngày giỗ: a Card with a large Seal holding the lunar day and month of death (`aria-hidden`), an `<h2>`, a Fieldset "Ngày mất (âm lịch)" with two Selects (day 1–30, month Giêng…Chạp) and a Checkbox "Mất vào tháng nhuận", then one `role="status"` region: a vertical Stat group (the next anniversary as `dd/mm/yyyy` with the weekday and the lunar date under it, and the one after), plus an info Alert for each case that moves the date. A Countdown (`role="timer"`, days, hours, minutes) follows **outside** the status region, since it changes all the time; on the day itself a sentence replaces it.

The date comes from `nextAnniversary` in `lunar.ts`, never your own arithmetic. Say which rule applied instead of silently changing the date:

- died on the 30th and the month has 29 days that year → kept on the 29th ("Tháng Ba năm Đinh Mùi thiếu");
- died in a leap month → kept in the ordinary month of that number every year;
- the year has that month twice → kept in the first (ordinary) one.

React: `<AnniversaryCard name='cụ Vạn Văn Phúc' defaultValue={{ month: 3, day: 10 }} onValueChange={…} />`; `today` sets the day to count from; `anniversaryFacts(death, from)` from the same file returns `{ date, lunarDay, lunarYear, shortMonth, leapYear }` for lists. Plain HTML: a GET form with the two selects and the checkbox, the result filled in by the server, and the Countdown markup with `data-to` and its script.

### Lunar date converter (`@vui/lunar-converter`)

Solar ↔ lunar, both ways: a Card with a large decorative Zodiac glyph of the lunar year, an `<h2>`, a solar date field "Ngày dương lịch" (React: DatePicker with `lunar`), a Fieldset "Ngày âm lịch" with a Select for the day (1–30), a Select for the month (Giêng…Chạp), a number Input for the year (1900–2100) and a Checkbox "Tháng nhuận", then one `role="status"` region with a vertical Stat group: the solar date as `dd/mm/yyyy` with its weekday, and the lunar date with the can chi year and the animal.

A lunar date that doesn't exist is an error, never a guess: no solar date is shown, and the Fieldset carries the reason and the fix (`data-invalid`, `role="alert"` on the hint, `aria-describedby`):

- a leap month the year doesn't have → "Năm Bính Ngọ (2026) không nhuận tháng Năm: năm ấy không có tháng nhuận. …" (it names the year's real leap month when there is one);
- the 30th of a 29-day month → "Tháng Ba năm Đinh Mùi (2027) thiếu, chỉ có 29 ngày. Chọn ngày 29 hoặc một ngày trước đó.";
- a year outside 1900–2100.

`fromLunar` returns `null` for a day that does not exist (the 30th of a short month, a leap month the year lacks, month outside 1–12, day outside 1–30); for the reason in words use `solarOfLunar(lunar)` from the block, which returns `{ date }` or `{ error }` (Vietnamese; `solarOfLunar(lunar, 'en')` for English); `leapMonthOf(year)` gives the leap month or `0`.

React: `<LunarConverter defaultValue={new Date(2027, 1, 6)} onValueChange={(date) => …} />` (`date` is null while the lunar date doesn't exist). Plain HTML: one GET form with two submit buttons, one per direction (`name="chieu"`), the server filling both sides.
