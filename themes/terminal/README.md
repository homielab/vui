# Vietnam UI terminal themes

Men Ngọc (light) and Sơn Mài (dark) for eight terminals. Generated from the design tokens by `scripts/build-themes.mjs`; change the tokens, not these files. Every ANSI colour except black reaches 4.5:1 on the background. In Men Ngọc they are more vivid than the token steps, to tell apart on a light ground. The search colours in the Ghostty files need Ghostty 1.3 or later.

| Terminal | Files | Install |
| --- | --- | --- |
| Ghostty | `ghostty/vui-men-ngoc`, `ghostty/vui-son-mai` | Copy to `~/.config/ghostty/themes/`, then `theme = light:vui-men-ngoc,dark:vui-son-mai` |
| Kitty | `kitty/*.conf` | Copy to `~/.config/kitty/themes/`, then `kitty +kitten themes` or `include themes/vui-son-mai.conf` |
| Alacritty | `alacritty/*.toml` | under `[general]` in `alacritty.toml`: `import = ["~/.config/alacritty/vui-son-mai.toml"]` |
| WezTerm | `wezterm/*.toml` | Copy to `~/.config/wezterm/colors/`, then `config.color_scheme = 'Vietnam UI Sơn Mài'` |
| Windows Terminal | `windows-terminal/*.json` | Add the object to `"schemes"` in `settings.json`, then pick it in the profile's colour scheme |
| iTerm2 | `iterm2/*.itermcolors` | Settings → Profiles → Colors → Color Presets → Import |
| GNOME Terminal | `gnome-terminal/install.sh`, `*.dconf` | `sh gnome-terminal/install.sh`, then pick the profile under Profile in the menu. See below |
| Ptyxis | `ptyxis/vietnam-ui.palette` | Copy to `~/.local/share/org.gnome.Ptyxis/palettes/`, then pick Vietnam UI in Preferences → Appearance |

## GNOME Terminal

GNOME Terminal keeps its profiles in dconf, not in files. `install.sh` adds two profiles, Vietnam UI Men Ngọc and Vietnam UI Sơn Mài, each under an id of its own:

```sh
git clone --depth 1 https://github.com/homielab/vui
sh vui/themes/terminal/gnome-terminal/install.sh
```

Your other profiles and the default profile stay as they are; running it again updates the colours of these two without adding more. Pick one under Profile in the menu, or make it the default in Preferences. To remove one, delete the profile in Preferences.

By hand, for one theme: `dconf load /org/gnome/terminal/legacy/profiles:/:<a new uuid>/ < vui-son-mai.dconf`, then add that uuid to `/org/gnome/terminal/legacy/profiles:/list`.

## Ptyxis

Ptyxis is the app named Terminal on recent Fedora and Ubuntu. One palette holds both themes and follows the system's light or dark style: Men Ngọc in light, Sơn Mài in dark.

```sh
mkdir -p ~/.local/share/org.gnome.Ptyxis/palettes
cp ptyxis/vietnam-ui.palette ~/.local/share/org.gnome.Ptyxis/palettes/
```

The Flatpak reads `~/.var/app/app.devsuite.Ptyxis/data/app.devsuite.Ptyxis/palettes/` instead. A Ptyxis palette has no selection colour, so the selection is the app's own.

GNOME Console (kgx) takes no custom colours, so there is no theme for it.

## Palette

| ANSI | Men Ngọc | Sơn Mài | From |
| --- | --- | --- | --- |
| red | đỏ son | đỏ son 400 | cinnabar |
| green | lúa | lúa 300 | rice |
| yellow | vàng | vàng 300 | gold |
| blue | chàm | chàm 300 | indigo |
| magenta | sen | sen 300 | lotus |
| cyan | ngọc bích | ngọc bích 300 | jade |
| cursor | đỏ son | đỏ son | the seal |
