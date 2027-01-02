<div align="center">

<img src="site/src/assets/seal.svg" width="72" alt="" />

# Vietnam UI

**From village roof to screen.**

An open-source design system drawn from Vietnamese celadon, lacquer and village roofs.<br />
For plain CSS, Tailwind CSS, React and native apps.

[Documentation](https://vui.homielab.com/en/) · [Installation](https://vui.homielab.com/en/getting-started/) · [Components](https://vui.homielab.com/en/components/button/) · [Starter projects](https://vui.homielab.com/en/examples/) · [Tiếng Việt](README.md)

[![npm](https://img.shields.io/npm/v/@homielab/vui?label=npm&color=a8201a)](https://www.npmjs.com/package/@homielab/vui)
[![CI](https://github.com/homielab/vui/actions/workflows/ci.yml/badge.svg)](https://github.com/homielab/vui/actions/workflows/ci.yml)
[![MIT licence](https://img.shields.io/npm/l/@homielab/vui?label=licence&color=555)](LICENSE)

</div>

![Vietnam UI: the Men ngọc light theme and the Sơn mài dark theme](.github/assets/banner.png)

## Highlights

- **120 components**, from buttons, forms, tables and charts to the lunar calendar, VietQR, Vietnamese addresses and amounts in words.
- **Two themes**: [Mái đình and Đầm sen](https://vui.homielab.com/en/themes/); import the one you want.
- **Light and dark** in every theme, switched with one `data-theme` attribute.
- **Accessible**: every text and background pair meets WCAG 2.2 AA in both themes, checked by automated tests.
- **Made for Vietnamese text**: fonts and line heights leave room for stacked marks (Ặ, Ễ, Ở).

## Install

### React

```sh
npm install @homielab/vui @homielab/vui-react
```

```tsx
import '@homielab/vui/vui.css'
import '@homielab/vui/patterns.css'
import { Button } from '@homielab/vui-react'

export const Save = () => <Button>Save changes</Button>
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
<button class="vui-btn" data-variant="primary">Save changes</button>
```

### With an AI agent

Paste this into Claude Code, Codex, Cursor…

```text
Read https://vui.homielab.com/skill.md and follow it to apply Vietnam UI (style and components) to this project. Keep its features and content.
```

Its docs, a code check and an MCP server come with the package; `npx @homielab/vui init` sets them up for the agents of a project. See [AI agents](https://vui.homielab.com/en/ai-skill/).

### Next steps

| You need | See |
| --- | --- |
| Fonts, dark mode, only a few components | [Installation](https://vui.homielab.com/en/getting-started/) |
| To choose a theme | [Themes](https://vui.homielab.com/en/themes/) |
| Tailwind CSS v4 | [Tailwind CSS](https://vui.homielab.com/en/tailwind/) |
| To own and edit the component source | [React](https://vui.homielab.com/en/react/) |
| To recolour an existing shadcn/ui app | [Use with shadcn/ui](https://vui.homielab.com/en/shadcn/) |
| An admin app | [Vietnam UI Admin](https://vui.homielab.com/en/admin/) |
| SwiftUI, Android, React Native, Figma | [Native apps and Figma](https://vui.homielab.com/en/native/) |
| A project that runs at once | [Seven starter projects](https://vui.homielab.com/en/examples/) |

![Vietnam UI components in Men ngọc light and Sơn mài dark themes: buttons, tags, switch, checkbox, radio, card with a roof-tile band, progress bar and seal](.github/assets/components.png)

## Packages

| Package | What it has |
| --- | --- |
| [`@homielab/vui`](https://www.npmjs.com/package/@homielab/vui) | Tokens, CSS, motifs and JavaScript helpers: lunar calendar, amounts in words, VietQR, addresses |
| [`@homielab/vui-react`](packages/react) | React components |
| [`@homielab/vui-admin`](packages/admin) | Admin app frame: menu, sign-in, tables with search and filters |
| [`@homielab/vui-icons`](packages/icons) | Interface icons |

![Nine colours, each with its story](.github/assets/hues.png)

The same palette comes as themes for [VS Code, Zed, Neovim and terminals](https://vui.homielab.com/en/editor-themes/), and as [wallpapers](https://vui.homielab.com/en/wallpapers/) for phones and desktops.

## Used by

- [Gia Phả OS](https://giapha-os.homielab.com): family genealogy, [open source](https://github.com/homielab/giapha-os).
- [Mate](https://mate.homielab.com): lunar calendar, gold prices, exchange rates.

## Contributing

[Report a bug or make a proposal](https://github.com/homielab/vui/issues/new/choose), or [ask a question](https://github.com/homielab/vui/discussions), in Vietnamese or English. Read [CONTRIBUTING.md](CONTRIBUTING.md) before sending code. For a vulnerability, see [SECURITY.md](SECURITY.md) instead of opening a public issue. Everyone takes part under the [Code of conduct](CODE_OF_CONDUCT.md).

## License

[MIT](LICENSE) © HomieLab. Two parts have their own licences:

- The typefaces [Vietnam UI Sans](https://github.com/homielab/vietnam-ui-fonts) and Vietnam UI Mono (based on [Be Vietnam Pro](https://github.com/bettergui/BeVietnamPro)), Vietnam UI Serif (based on [Literata](https://github.com/googlefonts/literata)) and Vietnam UI Sign: SIL Open Font License.
- Photos in `site/public/origins/`: listed [one by one](site/public/origins/README.md).
