<div align="center">

<img src="site/src/assets/seal.svg" width="72" alt="" />

# Vietnam UI

**Từ mái đình tới màn hình.**

Hệ thiết kế mã nguồn mở lấy chất liệu từ gốm men ngọc, sơn mài và mái đình làng.<br />
Dùng được với CSS thuần, Tailwind CSS, React và app native.

[Tài liệu](https://vui.homielab.com) · [Cài đặt](https://vui.homielab.com/getting-started/) · [Thành phần](https://vui.homielab.com/components/button/) · [Dự án mẫu](https://vui.homielab.com/examples/) · [English](README.en.md)

[![npm](https://img.shields.io/npm/v/@homielab/vui?label=npm&color=a8201a)](https://www.npmjs.com/package/@homielab/vui)
[![CI](https://github.com/homielab/vui/actions/workflows/ci.yml/badge.svg)](https://github.com/homielab/vui/actions/workflows/ci.yml)
[![Giấy phép MIT](https://img.shields.io/npm/l/@homielab/vui?label=gi%E1%BA%A5y%20ph%C3%A9p&color=555)](LICENSE)

</div>

![Vietnam UI: chế độ sáng Men ngọc và chế độ tối Sơn mài](.github/assets/banner.png)

## Điểm chính

- **120 thành phần**, từ nút, form, bảng, biểu đồ tới lịch âm, VietQR, địa chỉ 34 tỉnh thành và ô nhập số tiền đọc thành chữ.
- **Hai theme**: [Mái đình và Đầm sen](https://vui.homielab.com/themes/), chọn theme nào thì import theme đó.
- **Sáng và tối** ở mọi theme, đổi bằng một thuộc tính `data-theme`.
- **Dễ đọc**: mọi cặp chữ và nền đạt WCAG 2.2 AA ở cả hai chế độ, có kiểm thử tự động.
- **Làm cho tiếng Việt**: font và khoảng cách dòng đủ chỗ cho dấu chồng (Ặ, Ễ, Ở).

## Cài đặt

### React

```sh
npm install @homielab/vui @homielab/vui-react
```

```tsx
import '@homielab/vui/vui.css'
import '@homielab/vui/patterns.css'
import { Button } from '@homielab/vui-react'

export const Save = () => <Button>Lưu thay đổi</Button>
```

### HTML, Vue, Svelte, Astro

```sh
npm install @homielab/vui
```

```js
import '@homielab/vui/vui.css'
import '@homielab/vui/patterns.css'
```

```html
<button class="vui-btn" data-variant="primary">Lưu thay đổi</button>
```

### Dùng AI agent

Dán prompt này cho Claude Code, Codex, Cursor…

```text
Đọc https://vui.homielab.com/skill.md và làm theo để áp dụng Vietnam UI (phong cách và component) cho dự án này. Giữ nguyên tính năng và nội dung.
```

Gói có sẵn tài liệu, lệnh kiểm mã và MCP server cho agent; `npx @homielab/vui init` cài chúng vào dự án. Xem [Dùng với AI agent](https://vui.homielab.com/ai-skill/).

### Bước tiếp theo

| Bạn cần | Xem |
| --- | --- |
| Font, chế độ tối, chỉ lấy vài thành phần | [Cài đặt](https://vui.homielab.com/getting-started/) |
| Chọn theme | [Bộ theme](https://vui.homielab.com/themes/) |
| Tailwind CSS v4 | [Tailwind CSS](https://vui.homielab.com/tailwind/) |
| Chép mã nguồn component về để sửa | [React](https://vui.homielab.com/react/) |
| Đổi màu một app shadcn/ui có sẵn | [Dùng với shadcn/ui](https://vui.homielab.com/shadcn/) |
| Làm trang quản trị | [Vietnam UI Admin](https://vui.homielab.com/admin/) |
| SwiftUI, Android, React Native, Figma | [App native và Figma](https://vui.homielab.com/native/) |
| Dự án chạy được ngay | [Bảy dự án mẫu](https://vui.homielab.com/examples/) |

![Thành phần Vietnam UI ở chế độ sáng Men ngọc và tối Sơn mài: nút, nhãn, công tắc, ô chọn, thẻ có băng mái ngói, thanh tiến độ và con triện](.github/assets/components.png)

## Các gói

| Gói | Có gì |
| --- | --- |
| [`@homielab/vui`](https://www.npmjs.com/package/@homielab/vui) | Token, CSS, họa tiết và hàm JavaScript: lịch âm, đọc số tiền, VietQR, địa chỉ |
| [`@homielab/vui-react`](packages/react) | Component React |
| [`@homielab/vui-admin`](packages/admin) | Khung trang quản trị: menu, đăng nhập, bảng có tìm và lọc |
| [`@homielab/vui-icons`](packages/icons) | Icon giao diện |

![Chín sắc màu, chín câu chuyện](.github/assets/hues.png)

Cùng bảng màu còn có theme cho [VS Code, Zed, Neovim và terminal](https://vui.homielab.com/editor-themes/), và [hình nền](https://vui.homielab.com/wallpapers/) cho điện thoại, máy tính.

## Ứng dụng đang dùng

- [Gia Phả OS](https://giapha-os.homielab.com): gia phả dòng họ, [mã nguồn mở](https://github.com/homielab/giapha-os).
- [Mate](https://mate.homielab.com): lịch âm, giá vàng, tỷ giá.

## Đóng góp

[Báo lỗi hoặc đề xuất](https://github.com/homielab/vui/issues/new/choose), [đặt câu hỏi](https://github.com/homielab/vui/discussions), bằng tiếng Việt hay tiếng Anh đều được. Trước khi gửi code, đọc [CONTRIBUTING.md](CONTRIBUTING.md). Lỗ hổng bảo mật: xem [SECURITY.md](SECURITY.md), đừng mở issue công khai. Mọi người tham gia theo [Quy tắc ứng xử](CODE_OF_CONDUCT.md).

## Giấy phép

[MIT](LICENSE) © HomieLab. Hai phần có giấy phép riêng:

- Font [Vietnam UI Sans](https://github.com/homielab/vietnam-ui-fonts) và Vietnam UI Mono (phát triển từ [Be Vietnam Pro](https://github.com/bettergui/BeVietnamPro)), Vietnam UI Serif (từ [Literata](https://github.com/googlefonts/literata)), Vietnam UI Sign: SIL Open Font License.
- Ảnh trong `site/public/origins/`: theo [danh sách từng ảnh](site/public/origins/README.md).
