<div align="center">

<img src="site/src/assets/seal.svg" width="72" alt="" />

# Vietnam UI

**The soul of Vietnam, in every pixel.**

A design system drawn from Lý dynasty celadon, black lacquer and the lotus,<br />
for the web, apps and editors. Light and dark, accessible, in Vietnamese and English.

[Documentation](https://vui.homielab.com) · [Getting started](https://vui.homielab.com/en/getting-started/) · [Components](https://vui.homielab.com/en/components/button/) · [Tiếng Việt](README.md)

[![npm](https://img.shields.io/npm/v/@homielab/vui?label=npm&color=a8201a)](https://www.npmjs.com/package/@homielab/vui)
[![CI](https://github.com/homielab/vui/actions/workflows/ci.yml/badge.svg)](https://github.com/homielab/vui/actions/workflows/ci.yml)
[![VS Code Marketplace](https://img.shields.io/open-vsx/v/homielab/vietnam-ui?label=VS%20Code%20%C2%B7%20Open%20VSX&color=2f6f5e)](https://marketplace.visualstudio.com/items?itemName=homielab.vietnam-ui)
[![MIT licence](https://img.shields.io/npm/l/@homielab/vui?label=licence&color=555)](LICENSE)

</div>

<br />

![Vietnam UI: the Men ngọc light theme and the Sơn mài dark theme](.github/assets/banner.png)

## Why Vietnam UI

Most design systems could belong to any country. Vietnam UI starts from Vietnamese materials and symbols, and turns them into a complete, tested system:

- **Two themes, one set of tokens.** _Men ngọc_ (light) takes the grey-green glaze of Lý dynasty celadon; _Sơn mài_ (dark) takes black lacquer, cinnabar and gold leaf. Everything switches with one attribute.
- **A signature of its own.** A lotus seen from above is the bold element, the cinnabar seal (con triện) the repeated mark, gold inlay rules frame the headings, and eleven traditional motifs carry meaning.
- **Accessible by default.** Every text and background pair meets WCAG 2.2 AA in both themes, brand red and danger stay apart under colour blindness, and high contrast and reduced motion are respected. All checked in CI.
- **Made for Vietnamese.** Vietnam UI Sans and Alegreya render stacked marks (Ặ, Ễ, Ở) cleanly; line heights leave them room.
- **Use it anywhere.** Plain CSS, Tailwind CSS v4, React from npm or a shadcn registry, tokens for SwiftUI, Android, React Native and Figma, VS Code, Zed and terminal themes, and a skill for AI assistants.

## Quick start

With an AI agent (Claude Code, Codex, Cursor…), paste this:

```text
Read https://vui.homielab.com/skill.md and follow it to apply Vietnam UI (style and components) to this project. Keep its features and content.
```

By hand:

```sh
npm install @homielab/vui
```

With Tailwind CSS v4:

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

With React, install the components from npm:

```sh
npm install @homielab/vui-react
```

```tsx
import { Button, Seal } from '@homielab/vui-react'
```

To own and edit their source, copy them from the registry instead: `npx shadcn add @vui/button @vui/seal` ([which to choose](https://vui.homielab.com/en/react/)).

For an admin app, add `@homielab/vui-admin`: the menu, sign-in, tables with search and filters, and error pages, built from the same components:

```sh
npm install @homielab/vui-admin @homielab/vui-react @homielab/vui
```

See the [guide](https://vui.homielab.com/en/admin/), the [starter project](examples/admin) and how to [move from shadcn/ui](https://vui.homielab.com/en/admin-shadcn/).

With an existing shadcn/ui app, import `@homielab/vui/tokens.css` and `@homielab/vui/shadcn.css` to apply the Men ngọc and Sơn mài palettes without replacing components ([guide](https://vui.homielab.com/en/shadcn/)).

The lunar calendar, đồng in words, Vietnamese names, phone / CCCD numbers, VietQR and addresses work without React: `import { toLunar } from '@homielab/vui/lunar'` (also `/vi`, `/vnd`, `/vn-id`, `/vietqr`, `/vn-address`; [guide](https://vui.homielab.com/en/getting-started/#utilities-without-react)).

Set up the `@vui` registry, fonts and the no-flash theme script in the [installation guide](https://vui.homielab.com/en/getting-started/).

To try it at once: seven [starter projects](https://vui.homielab.com/en/examples/) that run as they are, copied with one command or opened in StackBlitz: [Vite + React](examples/vite-react), [Next.js](examples/nextjs), [Vue](examples/vue), [Svelte](examples/svelte), [Astro](examples/astro), [plain HTML](examples/html), [an admin app](examples/admin).

See it in real apps: [Gia Phả OS](https://giapha-os.homielab.com) (family genealogy, [open source](https://github.com/homielab/giapha-os)) and [Mate](https://mate.homielab.com) (lunar calendar, gold prices, exchange rates).

## What's inside

| | |
| --- | --- |
| **Tokens** | Nine primitive hues with Vietnamese names (`ngoc`, `then`, `son`, `vang`, `lua`, `cham`, `sen`, `gach`, `bich`), 11 steps each; semantic tokens in English (`bg-canvas`, `primary-default`…). W3C DTCG 2025.10, built with Style Dictionary. Also as SwiftUI, Android (XML and Compose), JavaScript / React Native with types, and Figma variables in both themes. |
| **CSS** | `vui.css`: tokens, base and components in `@layer vui.*`, overridable without `!important`. `components.css`: the same without base element styles, for sites that already have their own. Or only what a page uses: `tokens.css`, `base.css` and one file per component (`components/button.css`…), each bringing what it needs. |
| **Components** | 95: Button, Icon, Tag, Motif, Card, Hover3D, ScrollArea, Resizable, TextRotate, Aura, Input, Switch, Seal, Divider, Lotus, ZodiacIcon / LunarYear, HoaGiap / HoaGiapPicker, Checkbox, RadioGroup, Select, Textarea, Slider, Fieldset, Join, ToggleGroup, OTP, FileInput, Rating, Calendar, DatePicker, Combobox, NumberField, CurrencyInput, PhoneInput / CccdInput, AddressSelect, Alert, Toast, Progress, RadialProgress, Spinner, Skeleton, Status, Indicator, Countdown, EmptyState, Badge, Dialog, Drawer, Popover, Tooltip, DropdownMenu, ContextMenu, Command, PreviewCard, Navbar, Megamenu, NavMenu, Menubar, Dock, FAB, Link, SkipLink, Tabs, Accordion, Collapsible, Steps, Breadcrumb, Pagination, Table, Tree, Stat, BarChart, LineChart, DonutChart, Sparkline, VietQR, List, Timeline, ChatBubble, Carousel, Diff, HoverGallery, Stack, Swap, Avatar, Kbd, Mask, Mockup, MeritCard, LichBloc, LiXi, CauDoi, VnIcon, VnFlag, Theme toggle. |
| **Motifs** | Eleven: roof tiles, four-petal flower, waves, lotus, clouds, fret, bamboo, the bronze drum face and its band of Lạc birds, cement tiles, brocade. CSS masks and SVG. |
| **Themes** | [VS Code](https://marketplace.visualstudio.com/items?itemName=homielab.vietnam-ui) ([Open VSX](https://open-vsx.org/extension/homielab/vietnam-ui)) and [Zed](https://zed.dev/extensions?query=vietnam-ui-theme) (Men Ngọc, Sơn Mài), [Neovim, Helix, tmux](https://vui.homielab.com/en/editor-themes/#neovim), and Ghostty, Kitty, Alacritty, WezTerm, Windows Terminal, iTerm2, GNOME Terminal, Ptyxis; [wallpapers](https://vui.homielab.com/en/wallpapers/) for phones and desktops. |
| **AI skill** | `skills/vui`: teaches AI assistants to design and build the Vietnam UI way. Any assistant can also read the docs at [`/llms.txt`](https://vui.homielab.com/llms.txt) and [`/llms-full.txt`](https://vui.homielab.com/llms-full.txt). |

![Nine colours, each with its story](.github/assets/hues.png)

![Vietnam UI components in Men ngọc light and Sơn mài dark themes: buttons, tags, switch, checkbox, radio, card with a roof-tile band, progress bar and seal](.github/assets/components.png)

![Vietnam UI for VS Code and the terminal](.github/assets/editor-themes.png)

## Repository

```
vui/
├── src/
│   ├── tokens/        W3C DTCG source: primitive, semantic.light, semantic.dark
│   ├── css/           base, components/*.css, tailwind.css
│   ├── patterns/      the eleven motifs (SVG)
│   ├── icons/         interface icons and Vietnamese life icons (SVG)
│   ├── lotus/         geometry of the lotus
│   └── themes/        editor and terminal colour mapping
├── registry/          React components (source of the shadcn registry and the npm package)
├── packages/          npm packages vui-react (React components), vui-admin (admin app frame) and vui-icons (icons)
├── examples/          starter projects that run at once: Vite + React, Next.js, Vue, Svelte, Astro, plain HTML, an admin app
├── site/              documentation (Astro Starlight, vi + en)
├── themes/            generated VS Code extension, Zed and terminal themes
├── skills/vui/        AI skill
├── scripts/           build steps
└── tests/             unit (tokens, contrast, themes), ui (React behaviour) and e2e (axe on the site)
```

Everything in `dist/`, `themes/`, `site/public/r/` and `skills/vui/references/tokens.md` is generated from `src/`.

## Development

```sh
bun install
bun install --cwd site
bun run check         # build everything, tests, typecheck, lint
bun run site:dev      # docs at http://localhost:4321
bun run sync:examples # copy components from the registry into examples/ again (--check: only report drift)
bun run site:build && bunx playwright install chromium && bun run test:e2e
```

## Contributing

Issues and pull requests are welcome in Vietnamese or English.

- **A bug**, or **a proposal for a component, motif or colour**: [open an issue](https://github.com/homielab/vui/issues/new/choose). A proposal says where in Vietnam it comes from (an object, a building, a craft, a custom), because everything here starts from something real.
- **Questions and ideas**: [Discussions](https://github.com/homielab/vui/discussions).
- **Code**: read [CONTRIBUTING.md](CONTRIBUTING.md) (how to run it, which file to edit for what, the rules) before opening a pull request.
- **A vulnerability**: do not open a public issue; see [SECURITY.md](SECURITY.md).

Everyone takes part under the [Code of conduct](CODE_OF_CONDUCT.md).

## Credits

The lotus is drawn from simple geometry. The motifs are original drawings after traditional Vietnamese patterns. Typefaces: [Vietnam UI Sans](https://github.com/homielab/vietnam-ui-fonts) (based on [Be Vietnam Pro](https://github.com/bettergui/BeVietnamPro)) and [Alegreya](https://fonts.google.com/specimen/Alegreya), under the SIL Open Font License.

## License

[MIT](LICENSE) © HomieLab

Photos in `site/public/origins/` keep their own licences, listed in [that folder's README](site/public/origins/README.md).
