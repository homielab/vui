<div align="center">

<img src="site/src/assets/seal.svg" width="72" alt="" />

# Vietnam UI

**Hồn Việt trong từng điểm ảnh.**

Hệ thiết kế từ gốm men ngọc thời Lý, sơn mài và hoa sen,<br />
cho web, ứng dụng và trình soạn thảo. Sáng và tối, dễ đọc cho mọi người, tiếng Việt và tiếng Anh.

[Tài liệu](https://vui.homielab.com) · [Cài đặt](https://vui.homielab.com/getting-started/) · [Thành phần](https://vui.homielab.com/components/button/) · [English](README.en.md)

[![npm](https://img.shields.io/npm/v/@homielab/vui?label=npm&color=a8201a)](https://www.npmjs.com/package/@homielab/vui)
[![CI](https://github.com/homielab/vui/actions/workflows/ci.yml/badge.svg)](https://github.com/homielab/vui/actions/workflows/ci.yml)
[![VS Code Marketplace](https://img.shields.io/open-vsx/v/homielab/vietnam-ui?label=VS%20Code%20%C2%B7%20Open%20VSX&color=2f6f5e)](https://marketplace.visualstudio.com/items?itemName=homielab.vietnam-ui)
[![Giấy phép MIT](https://img.shields.io/npm/l/@homielab/vui?label=gi%E1%BA%A5y%20ph%C3%A9p&color=555)](LICENSE)

</div>

<br />

![Vietnam UI: chế độ sáng Men ngọc và chế độ tối Sơn mài](.github/assets/banner.png)

## Vì sao có Vietnam UI

Phần lớn các bộ thiết kế có thể là của bất kỳ nước nào. Vietnam UI bắt đầu từ chất liệu và biểu tượng Việt Nam, rồi biến chúng thành một hệ thống đầy đủ, có kiểm thử:

- **Hai chế độ, một bộ token.** _Men ngọc_ (sáng) lấy màu men gốm thời Lý; _Sơn mài_ (tối) lấy đen sơn then, đỏ son và vàng thếp. Đổi cả giao diện bằng một thuộc tính.
- **Dấu ấn riêng.** Hoa sen nhìn từ trên là điểm nhấn, con triện đỏ son là dấu lặp lại, đường chỉ vàng khung tiêu đề, mười một họa tiết truyền thống mang ý nghĩa.
- **Dễ đọc mặc định.** Mọi cặp chữ và nền đạt WCAG 2.2 AA ở cả hai chế độ, đỏ thương hiệu và đỏ báo lỗi vẫn phân biệt được với người mù màu, hỗ trợ tương phản cao và giảm chuyển động. Tất cả được kiểm tra tự động.
- **Làm cho tiếng Việt.** Vietnam UI Sans và Alegreya hiển thị dấu chồng (Ặ, Ễ, Ở) gọn gàng; khoảng cách dòng đủ chỗ cho dấu.
- **Dùng ở mọi nơi.** CSS thuần, Tailwind CSS v4, React qua npm hoặc registry shadcn, token chuẩn W3C DTCG cho app native, theme VS Code, Zed và terminal, skill cho trợ lý AI.

## Bắt đầu nhanh

Dùng AI agent (Claude Code, Codex, Cursor…) thì dán prompt này:

```text
Đọc https://vui.homielab.com/skill.md và làm theo để áp dụng Vietnam UI (phong cách và component) cho dự án này. Giữ nguyên tính năng và nội dung.
```

Tự cài:

```sh
npm install @homielab/vui
```

Với Tailwind CSS v4:

```css
@layer theme, base, vui, components, utilities;
@import 'tailwindcss';
@import '@homielab/vui/vui.css';
@import '@homielab/vui/patterns.css';
@import '@homielab/vui/tailwind.css';
```

```html
<main class="bg-canvas text-ink">
  <span class="vui-seal" aria-hidden="true"><span>1</span></span>
  <h1 class="font-display">Gia phả họ Vạn</h1>
  <button class="vui-btn" data-variant="primary">Xem cây gia phả</button>
</main>
```

Với React, cài component từ npm:

```sh
npm install @homielab/vui-react
```

```tsx
import { Button, Seal } from '@homielab/vui-react'
```

Muốn giữ mã nguồn component để sửa thì chép về từ registry: `npx shadcn add @vui/button @vui/seal` ([nên chọn cách nào](https://vui.homielab.com/react/)).

Làm trang quản trị thì thêm `@homielab/vui-admin`: menu, đăng nhập, bảng có tìm và lọc, trang lỗi, dựng từ các component trên:

```sh
npm install @homielab/vui-admin @homielab/vui-react @homielab/vui
```

Xem [hướng dẫn](https://vui.homielab.com/admin/), [dự án mẫu](examples/admin) và cách [chuyển từ shadcn/ui](https://vui.homielab.com/admin-shadcn/).

Với ứng dụng shadcn/ui có sẵn, import `@homielab/vui/tokens.css` cùng `@homielab/vui/shadcn.css` để đổi màu sang Men ngọc / Sơn mài mà giữ nguyên component ([hướng dẫn](https://vui.homielab.com/shadcn/)).

Lịch âm, đọc số tiền, tên người Việt, số điện thoại / CCCD, VietQR và địa chỉ dùng được không cần React: `import { toLunar } from '@homielab/vui/lunar'` (cùng `/vi`, `/vnd`, `/vn-id`, `/vietqr`, `/vn-address`; [hướng dẫn](https://vui.homielab.com/getting-started/#hàm-tiện-ích-không-cần-react)).

Cấu hình registry `@vui`, font và script chống nháy theme: xem [hướng dẫn cài đặt](https://vui.homielab.com/getting-started/).

Muốn thử ngay: bảy [dự án mẫu](https://vui.homielab.com/examples/) chạy được, chép về bằng một lệnh hoặc mở trong StackBlitz: [Vite + React](examples/vite-react), [Next.js](examples/nextjs), [Vue](examples/vue), [Svelte](examples/svelte), [Astro](examples/astro), [HTML thuần](examples/html), [trang quản trị](examples/admin).

Xem trong ứng dụng thật: [Gia Phả OS](https://giapha-os.homielab.com) (gia phả dòng họ, [mã nguồn mở](https://github.com/homielab/giapha-os)) và [Mate](https://mate.homielab.com) (lịch âm, giá vàng, tỷ giá).

## Gồm những gì

| | |
| --- | --- |
| **Token** | Chín sắc gốc tên Việt (`ngoc`, `then`, `son`, `vang`, `lua`, `cham`, `sen`, `gach`, `bich`), mỗi sắc 11 bậc; token ngữ nghĩa tên tiếng Anh (`bg-canvas`, `primary-default`…). Chuẩn W3C DTCG 2025.10, build bằng Style Dictionary. Có cả bản cho SwiftUI, Android (XML và Compose), JavaScript / React Native kèm kiểu, và biến Figma cho cả hai chế độ. |
| **CSS** | `vui.css`: token, nền và thành phần trong `@layer vui.*`, ghi đè được không cần `!important`. `components.css`: như trên nhưng không có style nền cho thẻ HTML, cho site đã có sẵn style riêng. Hoặc chỉ phần trang dùng: `tokens.css`, `base.css` và từng file component (`components/button.css`…), mỗi file tự kèm phần nó cần. |
| **Thành phần** | 95: Button, Icon, Tag, Motif, Card, Hover3D, ScrollArea, Resizable, TextRotate, Aura, Input, Switch, Seal, Divider, Lotus, ZodiacIcon / LunarYear, HoaGiap / HoaGiapPicker, Checkbox, RadioGroup, Select, Textarea, Slider, Fieldset, Join, ToggleGroup, OTP, FileInput, Rating, Calendar, DatePicker, Combobox, NumberField, CurrencyInput, PhoneInput / CccdInput, AddressSelect, Alert, Toast, Progress, RadialProgress, Spinner, Skeleton, Status, Indicator, Countdown, EmptyState, Badge, Dialog, Drawer, Popover, Tooltip, DropdownMenu, ContextMenu, Command, PreviewCard, Navbar, Megamenu, NavMenu, Menubar, Dock, FAB, Link, SkipLink, Tabs, Accordion, Collapsible, Steps, Breadcrumb, Pagination, Table, Tree, Stat, BarChart, LineChart, DonutChart, Sparkline, VietQR, List, Timeline, ChatBubble, Carousel, Diff, HoverGallery, Stack, Swap, Avatar, Kbd, Mask, Mockup, MeritCard, LichBloc, LiXi, CauDoi, VnIcon, VnFlag, Theme toggle. |
| **Họa tiết** | Mười một họa tiết: mái ngói, hoa thị, sóng nước, hoa sen, vân mây, hồi văn, thân tre, mặt trống đồng và dải chim Lạc, gạch bông, thổ cẩm. CSS mask và SVG. |
| **Theme** | [VS Code](https://marketplace.visualstudio.com/items?itemName=homielab.vietnam-ui) ([Open VSX](https://open-vsx.org/extension/homielab/vietnam-ui)) và [Zed](https://zed.dev/extensions?query=vietnam-ui-theme) (Men Ngọc, Sơn Mài), [Neovim, Helix, tmux](https://vui.homielab.com/editor-themes/#neovim), cùng Ghostty, Kitty, Alacritty, WezTerm, Windows Terminal, iTerm2, GNOME Terminal, Ptyxis; [hình nền](https://vui.homielab.com/wallpapers/) cho điện thoại và desktop. |
| **Skill AI** | `skills/vui`: dạy trợ lý AI thiết kế và viết giao diện đúng Vietnam UI. Trợ lý nào cũng đọc được tài liệu qua [`/llms.txt`](https://vui.homielab.com/llms.txt) và [`/llms-full.txt`](https://vui.homielab.com/llms-full.txt). |

![Chín sắc màu, chín câu chuyện](.github/assets/hues.png)

![Thành phần Vietnam UI ở chế độ sáng Men ngọc và tối Sơn mài: nút, nhãn, công tắc, ô chọn, thẻ có băng mái ngói, thanh tiến độ và con triện](.github/assets/components.png)

![Vietnam UI cho VS Code và terminal](.github/assets/editor-themes.png)

## Cấu trúc repo

```
vui/
├── src/
│   ├── tokens/        nguồn DTCG: primitive, semantic.light, semantic.dark
│   ├── css/           base, components/*.css, tailwind.css
│   ├── patterns/      mười một họa tiết (SVG)
│   ├── icons/         icon giao diện và icon đời sống Việt (SVG)
│   ├── lotus/         hình học hoa sen
│   └── themes/        ánh xạ màu cho editor và terminal
├── registry/          component React (nguồn của registry shadcn và gói npm)
├── packages/          gói npm vui-react (component React), vui-admin (khung trang quản trị) và vui-icons (icon)
├── examples/          dự án mẫu chạy ngay: Vite + React, Next.js, Vue, Svelte, Astro, HTML thuần, trang quản trị
├── site/              trang tài liệu (Astro Starlight, vi + en)
├── themes/            extension VS Code, theme Zed và terminal (sinh tự động)
├── skills/vui/        skill cho AI
├── scripts/           các bước build
└── tests/             unit (token, tương phản, theme), ui (hành vi React) và e2e (axe trên trang tài liệu)
```

Mọi thứ trong `dist/`, `themes/`, `site/public/r/` và `skills/vui/references/tokens.md` được sinh từ `src/`.

## Phát triển

```sh
bun install
bun install --cwd site
bun run check         # build tất cả, test, typecheck, lint
bun run site:dev      # tài liệu tại http://localhost:4321
bun run sync:examples # chép lại component từ registry vào examples/ (--check: chỉ báo lệch)
bun run site:build && bunx playwright install chromium && bun run test:e2e
```

## Đóng góp

Issue và pull request viết bằng tiếng Việt hay tiếng Anh đều được.

- **Báo lỗi** hoặc **đề xuất thành phần, họa tiết, màu**: [mở issue](https://github.com/homielab/vui/issues/new/choose). Một đề xuất cần nêu nguồn gốc Việt Nam của nó (hiện vật, công trình, nghề, phong tục), vì mọi thứ ở đây đều bắt đầu từ một điều có thật.
- **Câu hỏi và ý tưởng**: [Discussions](https://github.com/homielab/vui/discussions).
- **Gửi code**: đọc [CONTRIBUTING.md](CONTRIBUTING.md) (cách chạy, file nào sửa ở đâu, các quy tắc) trước khi gửi pull request.
- **Lỗ hổng bảo mật**: đừng mở issue công khai, xem [SECURITY.md](SECURITY.md).

Mọi người tham gia theo [Quy tắc ứng xử](CODE_OF_CONDUCT.md).

## Ghi nhận

Hoa sen được vẽ bằng hình học đơn giản. Họa tiết là hình vẽ mới, phỏng theo hoa văn truyền thống Việt Nam. Font: [Vietnam UI Sans](https://github.com/homielab/vietnam-ui-fonts) (phát triển từ [Be Vietnam Pro](https://github.com/bettergui/BeVietnamPro)) và [Alegreya](https://fonts.google.com/specimen/Alegreya), giấy phép SIL Open Font License.

## Giấy phép

[MIT](LICENSE) © HomieLab

Ảnh trong `site/public/origins/` giữ giấy phép riêng của từng ảnh, liệt kê ở [README của thư mục đó](site/public/origins/README.md).
