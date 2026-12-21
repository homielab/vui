# Vietnam UI for Zed

Men Ngọc (light) and Sơn Mài (dark) as one Zed theme family. Generated from the design tokens by `scripts/build-themes.mjs`, with `extension.toml`; change the tokens, not these files. Every syntax colour reaches 7:1 on the editor and on the current line (comments 5.5:1).

## Install

Open **zed: extensions**, search for [**Vietnam UI Theme**](https://zed.dev/extensions?query=vietnam-ui-theme) and install it. Or copy `themes/vietnam-ui.json` to `~/.config/zed/themes/` (Windows: `%APPDATA%\Zed\themes\`).

Then run **theme selector: toggle** and pick **Vietnam UI Men Ngọc** or **Vietnam UI Sơn Mài**. To follow the OS, in `settings.json`:

```json
{
  "theme": {
    "mode": "system",
    "light": "Vietnam UI Men Ngọc",
    "dark": "Vietnam UI Sơn Mài"
  }
}
```
