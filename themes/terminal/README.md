# Vietnam UI terminal themes

Men Ngọc (light) and Sơn Mài (dark) for six terminals. Generated from the design tokens by `scripts/build-themes.mjs`; change the tokens, not these files. Every ANSI colour except black reaches 4.5:1 on the background.

| Terminal | Files | Install |
| --- | --- | --- |
| Ghostty | `ghostty/vui-men-ngoc`, `ghostty/vui-son-mai` | Copy to `~/.config/ghostty/themes/`, then `theme = light:vui-men-ngoc,dark:vui-son-mai` |
| Kitty | `kitty/*.conf` | Copy to `~/.config/kitty/themes/`, then `kitty +kitten themes` or `include themes/vui-son-mai.conf` |
| Alacritty | `alacritty/*.toml` | under `[general]` in `alacritty.toml`: `import = ["~/.config/alacritty/vui-son-mai.toml"]` |
| WezTerm | `wezterm/*.toml` | Copy to `~/.config/wezterm/colors/`, then `config.color_scheme = 'Vietnam UI Sơn Mài'` |
| Windows Terminal | `windows-terminal/*.json` | Add the object to `"schemes"` in `settings.json`, then pick it in the profile's colour scheme |
| iTerm2 | `iterm2/*.itermcolors` | Settings → Profiles → Colors → Color Presets → Import |

## Palette

| ANSI | Men Ngọc | Sơn Mài | From |
| --- | --- | --- | --- |
| red | đỏ son 600 | đỏ son 400 | cinnabar |
| green | lúa 700 | lúa 300 | rice |
| yellow | vàng 700 | vàng 300 | gold |
| blue | chàm 700 | chàm 300 | indigo |
| magenta | sen 700 | sen 300 | lotus |
| cyan | ngọc bích 700 | ngọc bích 300 | jade |
| cursor | đỏ son | đỏ son | the seal |
