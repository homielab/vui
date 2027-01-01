# Vietnam UI themes

Two pairs for editors and terminals: Men Ngọc (light) and Sơn Mài (dark); Đầm Sen Sớm Mai (light) and Đầm Sen Rạng Đông (dark), from the Đầm sen UI theme. Everything here is generated from the design tokens by `scripts/build-themes.mjs` (mapping in `src/themes/themes.mjs`); change those, not these files. How to install each, with previews: [vui.homielab.com/en/editor-themes](https://vui.homielab.com/en/editor-themes/).

The picture of all themes, `.github/assets/editor-themes.png`, is drawn from `vscode/themes/*.json`: after the themes change, run `node scripts/tools/editor-themes.mjs` (needs Chrome, and `bun install --cwd site` for the fonts) and commit the picture. The docs pictures of Neovim, Helix, tmux and the terminal, `site/public/themes/`, come from `node scripts/tools/terminal-shots.mjs` (needs Docker too). `node scripts/tools/vscode-colors.mjs` checks that no colour of the installed VS Code is left on its default.

The table names the first pair; the Đầm Sen files are `vui-dam-sen-som-mai` and `vui-dam-sen-rang-dong` in the same folders.

| For | Files | Install |
| --- | --- | --- |
| VS Code | [`vscode/`](vscode/) | The **Vietnam UI** extension, on the VS Code Marketplace and Open VSX |
| Zed | [`zed/`](zed/) | The **Vietnam UI Theme** extension |
| Neovim 0.9+ | `nvim/colors/vui-men-ngoc.lua`, `vui-son-mai.lua` | Copy to `~/.config/nvim/colors/`, then `:colorscheme vui-son-mai`. With lazy.nvim: add `homielab/vui` and, in its `config`, `vim.opt.rtp:append(plugin.dir .. '/themes/nvim')` |
| Helix | `helix/vui-men-ngoc.toml`, `vui-son-mai.toml` | Copy to `~/.config/helix/themes/`, then `theme = "vui-son-mai"` in `config.toml` |
| tmux 3.2+ | `tmux/vui-men-ngoc.conf`, `vui-son-mai.conf` | Copy to `~/.config/tmux/`, then `source-file ~/.config/tmux/vui-son-mai.conf` in `tmux.conf` |
| Ghostty, Kitty, Alacritty, WezTerm, Windows Terminal, macOS Terminal, iTerm2, GNOME Terminal, Ptyxis | [`terminal/`](terminal/) | See its README |

Keywords in cinnabar (petal pink in Đầm Sen, where cinnabar is only for errors), strings in rice green, numbers in gold, functions in indigo, types in jade. Every syntax colour reaches 7:1 on the editor and on the current line (comments 5.5:1) and 4.5:1 on a selection; `tests/unit/themes.test.mjs` keeps it so.
