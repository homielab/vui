// Writes the editor and terminal themes from dist/tokens.json (run after build):
//
//   themes/vscode/themes/*.json   VS Code colour themes
//   themes/zed/                   Zed extension: extension.toml + themes/vietnam-ui.json
//   themes/terminal/<app>/…       Ghostty, Kitty, Alacritty, WezTerm,
//                                 Windows Terminal, iTerm2, macOS Terminal, GNOME Terminal, Ptyxis
//   themes/nvim/colors/*.lua      Neovim colorschemes
//   themes/helix/*.toml           Helix themes
//   themes/tmux/*.conf            tmux themes
import { chmod, mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

import { SLUGS, THEMES, helixTheme, nvimColorscheme, palette, terminalShared, terminals, tmuxTheme, useTokens, vscodeTheme, zedTheme } from '../src/themes/themes.mjs'

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)))
const tokens = async (file) => JSON.parse(await readFile(path.join(root, 'dist', file), 'utf8'))
useTokens(await tokens('tokens.json'), await tokens('themes/dam-sen/tokens.json'))

let count = 0
for (const theme of THEMES) {
  const vscode = path.join(root, 'themes/vscode/themes', `${SLUGS[theme]}-color-theme.json`)
  await mkdir(path.dirname(vscode), { recursive: true })
  await writeFile(vscode, JSON.stringify(vscodeTheme(theme), null, 2) + '\n')
  count++
  for (const [file, text] of [
    [`nvim/colors/${SLUGS[theme]}.lua`, nvimColorscheme(theme)],
    [`helix/${SLUGS[theme]}.toml`, helixTheme(theme)],
    [`tmux/${SLUGS[theme]}.conf`, tmuxTheme(theme)]
  ]) {
    const out = path.join(root, 'themes', file)
    await mkdir(path.dirname(out), { recursive: true })
    await writeFile(out, text)
    count++
  }
  const p = palette(theme)
  for (const make of Object.values(terminals)) {
    const { file, text } = make(theme, p)
    const out = path.join(root, 'themes/terminal', file)
    await mkdir(path.dirname(out), { recursive: true })
    await writeFile(out, text)
    count++
  }
}
for (const { file, text, mode } of terminalShared()) {
  const out = path.join(root, 'themes/terminal', file)
  await mkdir(path.dirname(out), { recursive: true })
  await writeFile(out, text)
  if (mode) await chmod(out, mode)
  count++
}
// The editor extensions have their own version, apart from the package's: the one
// in themes/vscode/package.json, bumped only when the published theme files change.
const { version } = JSON.parse(await readFile(path.join(root, 'themes/vscode/package.json'), 'utf8'))
await mkdir(path.join(root, 'themes/zed/themes'), { recursive: true })
await writeFile(path.join(root, 'themes/zed/themes/vietnam-ui.json'), JSON.stringify(zedTheme(), null, 2) + '\n')
await writeFile(
  path.join(root, 'themes/zed/extension.toml'),
  `id = "vietnam-ui-theme"
name = "Vietnam UI Theme"
version = "${version}"
schema_version = 1
authors = ["HomieLab <minh@homielab.com>"]
description = "Men Ngọc and Đầm Sen Sớm Mai (light), Sơn Mài and Đầm Sen Rạng Đông (dark), generated from the Vietnam UI design tokens."
repository = "https://github.com/homielab/vui"
`,
)
count += 2
console.log(`themes: ${count} files → themes/`)
