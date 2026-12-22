# Vietnam UI Themes

**Two VS Code themes made from Vietnamese craft: Lý dynasty celadon by day, black lacquer and cinnabar by night.**

![Vietnam UI Men Ngọc and Sơn Mài side by side](https://vui.homielab.com/vscode/hero.png)

## Men Ngọc: light

The grey-green glaze of Lý and Trần dynasty celadon, soft enough to work under all day. Ink-dark text, cinnabar keywords and a red seal on the active tab.

![Vietnam UI Men Ngọc, the light theme](https://vui.homielab.com/vscode/men-ngoc.png)

## Sơn Mài: dark

Black-brown lacquer with cinnabar and gold leaf, the palette of a Vietnamese lacquer painting. Warm ivory text instead of pure white, so it stays calm at night.

![Vietnam UI Sơn Mài, the dark theme](https://vui.homielab.com/vscode/son-mai.png)

## Every colour has a story

| In your code | Colour | From |
|---|---|---|
| Keywords, tags | Đỏ son (cinnabar) | Red lacquer and the family seal |
| Strings | Lúa (rice green) | Young rice on the terraces of Mù Cang Chải |
| Numbers, constants | Vàng (gold) | Gold leaf beaten in Kiêu Kỵ village |
| Functions, links | Chàm (indigo) | Chu Đậu blue-and-white ware |
| Types, classes | Ngọc bích (jade) | The Nho Quế river in the dry season |
| Properties | Sen and chàm mixed (violet) | Lotus pink over Chu Đậu indigo |
| Regular expressions | Gạch (brick) | The brick of the Cham towers at Mỹ Sơn |

Each colour was measured from a photo of the real material: [the story behind every hue](https://vui.homielab.com/en/origins/).

## Made for reading code

- **Readable everywhere.** Every syntax colour reaches 7:1 (WCAG AAA) on the editor and on the current line, comments 5.5:1, and all stay at 4.5:1 on selections and find matches. Line numbers and secondary labels reach 4.5:1.
- **Checked for colour blindness.** Keywords stay apart from numbers and strings with deuteranopia, the most common red-green colour blindness.
- **Quiet where it should be.** Comments, punctuation, inlay hints and line numbers step back, so the code comes first.
- **Matching terminal.** The integrated terminal uses a 16-colour ANSI palette from the same materials.
- **Semantic highlighting.** Properties, functions, types and read-only constants get their own colours in TypeScript and other languages with a language server.

## Install

Search **Vietnam UI** in the Extensions view, install it from the [VS Code Marketplace](https://marketplace.visualstudio.com/items?itemName=homielab.vietnam-ui) or [Open VSX](https://open-vsx.org/extension/homielab/vietnam-ui) (Cursor, Windsurf, VSCodium), or run:

```sh
code --install-extension homielab.vietnam-ui
```

Then open **Preferences: Color Theme** and choose **Vietnam UI Men Ngọc** or **Vietnam UI Sơn Mài**.

### Follow your system's light and dark mode

```json
{
  "window.autoDetectColorScheme": true,
  "workbench.preferredLightColorTheme": "Vietnam UI Men Ngọc",
  "workbench.preferredDarkColorTheme": "Vietnam UI Sơn Mài"
}
```

## Also for your terminal

The same palettes are available for Ghostty, Kitty, Alacritty, WezTerm, Windows Terminal, iTerm2, GNOME Terminal and Ptyxis: [vui.homielab.com/en/editor-themes](https://vui.homielab.com/en/editor-themes/).

## Part of Vietnam UI

These themes come from [Vietnam UI](https://vui.homielab.com), a design system built from Vietnamese materials: tokens, CSS, React components and an AI skill. The theme colours are generated from its design tokens, so the editor matches every app built with it.

## License

MIT
