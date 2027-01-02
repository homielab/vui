# Changelog

All notable changes to Vietnam UI. The project follows [Semantic Versioning](https://semver.org/); while it is 0.x, a minor version may break. Token names and `vui-*` class names are public API: renaming one is a breaking change.

## Unreleased

### Added

- **Install the fonts with one command** on [macOS, Linux](https://vui.homielab.com/fonts.sh) and [Windows](https://vui.homielab.com/fonts.ps1); run it again to update. The [fonts page](https://vui.homielab.com/en/fonts/) has the steps.
- **Vietnam UI Mono NF**: the Mono with the icons of Nerd Fonts, for [terminals](https://vui.homielab.com/en/vietnam-ui-mono/#icons-in-the-terminal).
- **[Vietnam UI Sign](https://vui.homielab.com/en/vietnam-ui-sign/)**: capitals after the blue street signs of Hanoi, for signs, menus and posters, with a film and a page to try it.
- **Themes for Terminal on macOS**: the four Vietnam UI themes as `.terminal` profiles, in [`themes/terminal/macos-terminal`](themes/terminal/macos-terminal).

## 0.21.0 - 2027-01-01

### Added

- **A page for each font**: [Vietnam UI Mono](https://vui.homielab.com/vietnam-ui-mono/) and [Vietnam UI Serif](https://vui.homielab.com/vietnam-ui-serif/) join Vietnam UI Sans, in Vietnamese and English: type your own text, compare with the font you use, copy any character, download.
- **Films** on the fonts and icons pages; they load from YouTube only when played.

### Changed

- **The three fonts are now Vietnam UI's own.** Headings use Vietnam UI Serif Display in place of Alegreya, code uses Vietnam UI Mono in place of JetBrains Mono. To follow, install `@homielab/vietnam-ui-serif` and import `@homielab/vietnam-ui-serif/display.css` where you imported Alegreya. A project that does not change its imports still shows Alegreya and JetBrains Mono: they are next in the font stacks.
- `--vui-font-line-height-tight` goes from 1.2 to 1.3: the serif is taller, and stacked marks need the room. `Seal`, `Avatar`, `LichBloc`, `LiXi`, `CauDoi`, `Stat` and `Countdown` set their letters a little smaller to match.
- `@homielab/vui-admin` brings Vietnam UI Serif instead of Alegreya, and Vietnam UI Mono, which shows request ids, error details, shortcuts and one-time codes.

### Fixed

- `Stat`: in a group, a long amount such as `9.755.000 ₫` keeps its sign on the same line; the stat takes the room or moves to the next row.
- **Docs set in fonts 1.3.1**: in Vietnam UI Mono and Serif the circumflex of `ấ ề ổ` sits over the letter.
- **Fonts page**: the bars that compare two fonts are drawn to scale; a long one was cut short and looked equal to its neighbour.
- **Fonts page on phones**: titles have room between lines, so the `ố` of "gốm" no longer touches the `g` above; the sample order keeps every row on one line.

## 0.20.0 - 2026-12-31

### Added

- **Fifteen new components**, each with CSS, React, and docs in Vietnamese and English:
  - Forms: `InputGroup` (an icon, a unit or a button inside a field), `PasswordInput` (show and hide, rules ticked as you type), `SearchInput` (asks once typing stops), `TagsInput`, `TimePicker`, `ColorPicker` (the nine hues, or any hex), `RangeSlider` (two thumbs).
  - Navigation and data: `Sidebar` (a head, a menu that scrolls, a foot, a rail of icons when folded), `Toolbar` (one Tab stop, arrows between buttons), `DescriptionList`, `QrCode`.
  - Feedback and overlays: `Meter`, `CopyButton`, `Tour` (shows a new person around, step by step), `Lightbox` (pictures at full size).
- **Seven more**: `TreeSelect`, `TransferList`, `MentionInput` (@ and a few letters, marks optional), `EventCalendar` (month and week, with lunar dates and holidays), `Heatmap`, `ScatterChart` and `RadarChart`.
- **Motion**: easing tokens (`--vui-ease-out`, `-in`, `-in-out`) and `--vui-duration-slow`; `@homielab/vui/motion.css` with `vui-enter`, `vui-stagger` and `vui-reveal` for your own content, CSS only; `AnimatedNumber`; a guide. 120 components in all.
- **An MCP server** in `@homielab/vui`, for Claude Code, Cursor, VS Code, Codex and others: `npx -y @homielab/vui mcp`. It finds components, reads their docs, looks up tokens and icons, and checks code, offline and at the version you have.
- **The `vui` command**: `list`, `search`, `docs`, `tokens` and `icons` look things up in the terminal; `check` finds classes, tokens, variants and imports that do not exist, and raw colours; `init` sets up the coding agents of a project.
- **`DESIGN.md`**, the look in one file for design agents: `/design.md`, or `npx @homielab/vui design`.
- **Đầm Sen editor and terminal themes**: Đầm Sen Sớm Mai (light) and Đầm Sen Rạng Đông (dark), from the Đầm sen theme, for VS Code, Zed, Neovim, Helix, tmux and eight terminals. The GNOME Terminal script now adds four profiles.
- `docGio` in `@homielab/vui/vi` reads a time as people write it: `docGio('8h30 tối')` is `'20:30'`.
- **A page for the three Vietnam UI fonts** (Sans, Mono, Serif): type your name and compare them, pixel by pixel, with the font you use now; a film; what was measured and how to run it again.
- A guide to forms: the browser's validation, server actions, React Hook Form and TanStack Form.

### Changed

- **The CSS files are half as large.** `vui.css`, `core.css`, `components.css` and the file of each component ship without the comments of their source: `vui.css` goes from 75 to 46 KB gzipped, the new components included. No rule changed.
- The body of an accordion, and of a collapsible in plain HTML, slides open in browsers that can animate to a height of `auto`.
- The HTML starter project loads an exact version from the CDN, with an `integrity` hash for each file.

### Fixed

- Docs for AI agents (`llms-full.txt` and the `.md` copy of a page): texts of photos are no longer cut off at a quotation mark.

## 0.19.0 - 2026-12-30

### Added

- `TextDiff`: old text against new, by line or by word, with the changed words marked. `rows` takes lines already compared on the server.

## 0.18.0 - 2026-12-30

### Added

- `BarChart`: `stacked` puts the series of a label on top of each other, with the total in the data table and at the end of the bar.
- `SegmentBar`: one bar in parts by state, with the names and numbers under it.
- `@homielab/vui-admin`, for lists: `sortFirst`, `hint` and `hideBelow: 'xl'` on a column; `selectable` and `clearableSort` on `DataTable`; `cursorPages` can give the `total`.
- `useLive`: `refreshing`, `keepPrevious`, and `refresh()` returns a promise.
- `accessProxy`: `forwardHeaders`, the only headers of the browser to pass on.
- `RecordSheet` and `DrawerContent`: `size='lg'`. A menu item can have a `contextMenu`.
- `toast`: `onClose` says whether the action was pressed, for Undo.
- `Button`: `pressed`. `Avatar`: `icon`. `Select`: `size='sm'`. `Input`: `action`, a button beside the box. `Input` and `Textarea`: `countBy`, for limits in bytes. `Stat`: `goodTrend='down'`, when less is better. `TableSortHeader`: `first`, `clearable` and `after`.
- `keepToastsAbove` in `@homielab/vui-react/vui`: a ref for a bar at the bottom of the window.

### Changed

- Text fields are at least 16px on touch screens, so an iPhone no longer zooms the page into them.
- Buttons with `aria-pressed="true"` look pressed.
- `Avatar` is centred on its line (`vertical-align: middle`).
- An adapter of your own for `useDataTable` that gives both `total` and `next`: `next` now decides whether there is another page.

### Fixed

- `Combobox`: Esc on a closed list no longer empties the field, and focus selects the name of the chosen item, so typing replaces it.
- Toasts stay clear of the buttons of a `Drawer`. The buttons of an error toast can be reached by screen readers.
- `Pagination`: Previous and Next on the first and last page have enough contrast to read.
- An error toast on screen no longer keeps the quick search of `@homielab/vui-admin` from opening.
- `Command`: Ctrl+K also opens it on a Mac, outside text fields.
- `Page`: a short button stays beside the title on phones.
- `useConfirm`: the description may hold lists and paragraphs.

## 0.17.1 - 2026-12-30

### Fixed

- Loading component files one by one with Tailwind CSS, or with `@homielab/vui-admin/frame.css`: the menu button of a navbar no longer shows on wide screens, and the close buttons of dialogs and toasts, floating buttons, chips and preview cards keep their own look. Tailwind writes a shared file again for every import, which undid them.

## 0.17.0 - 2026-12-30

### Added

- Themes: import the one you want. `@homielab/vui/themes/mai-dinh.css` is the look so far, and stays the default; `@homielab/vui/themes/dam-sen.css` is new: lotus-leaf green on young green rice, with a pink lotus, đỏ son seals, flat buttons and leaf corners. Each has a light and a dark mode. Use a theme with `@homielab/vui/core.css`, or in place of `tokens.css`. `vui.css` and `tokens.css` work as before.
- `@homielab/vui/core.css`: every component without a theme.
- Every theme has its own shadcn/ui bridge, resolved tokens, SwiftUI, Android, React Native and Figma files in `@homielab/vui/themes/<name>/`.
- `@homielab/vui-admin`, for lists: `useDataTable` keeps search, filters, order and page in the address through `view` and `onViewChange`; `sizes` lets people choose the rows per page; `hideBelow` leaves a column out on narrow screens. `Pager` says which rows are on screen, and a failed list shows the request ID.
- `@homielab/vui-admin`, for forms: `FieldGrid` (two columns, one when narrow) and `SaveBar`, which stays in view, says what is not saved and asks before the page is closed.
- `useConfirm`: `onConfirm` does the work while the question is open, and keeps the reason when it fails. Also `defaultReason`, `reasonHint` and `maxReason`.
- `accessProxy`: `maxBody`, `timeout`, and headers against type guessing and search engines on every answer.
- `ApiError.requestId`; `expireSession` and `checkSession` for an API client of your own; `timeZone` in the admin config; `AppLink`.
- `@homielab/vui-admin/frame.css`: only the styles the admin frame uses, less than half of `styles.css`.
- `toast.success`, `toast.error`, `toast.info`; a toast with an `id` replaces the one on screen, and `duration: Infinity` keeps it until it is closed.
- `Input` and `Textarea`: `maxCount` counts characters without stopping the typing. `Input` also has `showCount`.
- `Stat`: `tone` and `href`. `DialogContent`: `size='lg'`. `Card`: `size='sm'`. Table: `data-hide-below`.
- Tokens for what a theme can change in shape: `--vui-font-family-title` (titles inside components, `font-title` in Tailwind), `--vui-mai-beam-action`, `--vui-mai-beam-control`, `--vui-mai-beam-field` and `--vui-mai-tiles`.

### Changed

- The token sources moved to `src/tokens/themes/<name>/light.json` and `dark.json`. The imports `@homielab/vui/tokens/semantic.light.json` and `semantic.dark.json` still work.
- `accessProxy` refuses request bodies over 1 MB unless `maxBody` allows more. Set it if your app uploads files.
- `Pager` shows "1–10 of 42 · Page 1 of 5" instead of the page alone.
- The title of a VietQR card uses `--vui-font-family-title`, like other titles inside components. It looks the same in the default theme.

### Fixed

- Admin: two changes to a table in one handler (two filters, or a filter and a search) no longer lose the first.
- Admin: when Cloudflare Access redirects a request to its sign-in page, the frame now says that the session has ended. It used to look like a network error.
- Admin: titles of `Page` and `Section` stay bold in apps with Tailwind CSS.
- Admin: an answer cut off midway is an `ApiError` like every other failure.
- Admin: the breadcrumb no longer says a name twice when a menu group and its item share it.

## 0.16.1 - 2026-12-30

### Fixed

- Drawer: the buttons in `.vui-drawer-actions` (`DrawerActions`) stay in view at the bottom while long content scrolls behind them, with a hairline above. A field reached with Tab is never hidden behind them. In very short windows they scroll with the content.
- The examples in the editor hints of `DialogTrigger`, `AlertDialogTrigger`, `DrawerTrigger`, `PopoverTrigger`, `DropdownMenuTrigger` and `CommandTrigger`, and the `CommandTrigger` example in the docs and the AI skill, now pass type-checking when copied.

## 0.16.0 - 2026-12-29

### Added

- `@homielab/vui-admin`: the frame of an admin app, ready to import. Give it your menu and your router; it brings the sidebar, top bar, breadcrumb, light and dark themes, and error pages. Sign-in works with Cloudflare Access, a password or your own provider, and an API client and a Worker proxy come with it. So do the parts pages are made of: a data table with search, filters and pages from any API, a side sheet for one record, a question that can ask for a reason, status badges, live figures, and numbers and dates written in Vietnamese or English. Ctrl+K searches the menu and runs commands of your own.
- An admin starter project, `examples/admin`: a small shop to copy and make yours, with sign-in, a chart, a list, a form and settings, in Vietnamese and English.
- A guide for moving an admin app from shadcn/ui, with what replaces each component, and an admin chapter in the skill for AI agents.
- `SkipLink`: "Skip to main content", the first stop of the Tab key, so keyboard users pass the menu in one step. The admin frame has it built in.
- `Breadcrumb`: `current: false` keeps the last item a link, for a page that is not in the trail itself.
- A page for Vietnam UI Sans: type in the font, switch its features, copy characters and download it. The docs now use version 1.1.

### Fixed

- Menu items stay inside their menu, and toast titles keep their size, in apps without a CSS reset.
- Alerts and toasts no longer have extra space at the bottom, and toast titles use the interface font.

## 0.15.0 - 2026-12-29

### Added

- `@homielab/vui-react`: install the React components from npm and import them, with nothing to copy into your app. The shadcn registry stays, for when you want to edit the source.
- `@homielab/vui-icons`, the interface icons and the Vietnamese life icons as a package of their own: React components and SVG files, with no other part of Vietnam UI to install and no CSS. Code written for `lucide-react` keeps its icon names; change the import.
- `co-viet-nam`, the flag of Vietnam as a line icon, among the Vietnamese life icons.
- 293 more interface icons, over 500 in all: files and folders, text formatting, sorting, charts, media, devices, shopping and money, food, health, weather, travel, animals, developer tools. The Icon page lists the Lucide names that differ here.

### Changed

- Some icons are redrawn so they read right away: `settings` is a gear with teeth, `download` and `upload` have a straight tray, and the arrows of `clipboard-copy` and `clipboard-paste`, which were the wrong way round, point in and out of the board.

### Fixed

- In shadcn/ui apps coloured with `shadcn.css`, the chosen and hovered items of the sidebar show in the light theme.

## 0.14.0 - 2026-12-29

### Changed

- Interface text uses [Vietnam UI Sans](https://github.com/homielab/vietnam-ui-fonts), our own font based on Be Vietnam Pro: digits line up in prices, calendars and tables. Install `@homielab/vietnam-ui-sans`; without it, Be Vietnam Pro shows as before.

### Fixed

- The theme builder gives an accent of your own a soft tint that stands out from cards in the dark theme, like the default one.

## 0.13.0 - 2026-12-29

### Added

- 219 interface icons for buttons, menus and navigation, so you need no other icon set: `SearchIcon`, `Trash2Icon` and the rest in React (named as in Lucide), or SVG files in `@homielab/vui/icons/ui/`. The docs page finds them by English or Vietnamese words.
- `--vui-radius-xs` (2px), `rounded-xs` in Tailwind: corners of the smallest marks.

### Changed

- **The slanted Mái đình corners are now an accent.** Cards, dialogs, drawers, calendar sheets, the primary button and the FAB keep them; every other component (secondary buttons, inputs, tags, avatars, tables, menus, alerts, toasts…) has even corners. Class names and the values of `--vui-mai-*` stay the same.
- Dialogs have two rows of roof tiles along the top edge in place of the curled red line. Alert dialogs and the command palette stay plain.
- The chosen tab, navbar link and open menubar menu have a straight red rule. Empty states no longer have a line over the title, and Text rotate has a straight gold one.
- The pictures in ThemeToggle, the phone and ID card inputs and the ready-made screens use the new icons.

### Fixed

- The theme builder on the Customise page works again: since 0.12.0 it stopped before showing any theme or CSS.

## 0.12.0 - 2026-12-29

### Changed

- **The default surface colours changed in both themes**, so the page, cards, nested fills and borders stand apart. Men ngọc: near-white cards on a paler page, with darker card borders. Sơn mài: a near-black page with less red, lighter cards and clearer borders, and a slightly brighter cinnabar. Token names are the same; look over your screens after upgrading, above all where you set your own colour next to ours. To keep the old colours, paste this after `vui.css`:

  ```css
  :root,
  [data-theme='light'] {
    --vui-color-bg-canvas: #e4e9df;
    --vui-color-bg-raised: #f4f6f0;
    --vui-color-bg-sunken: #d8dfd2;
    --vui-color-bg-fill: #d8dfd2;
    --vui-color-border-default: #c5cebd;
  }
  @media screen {
    [data-theme='dark'] {
      --vui-color-bg-canvas: #160d0a;
      --vui-color-bg-raised: #2a1813;
      --vui-color-bg-sunken: #0e0806;
      --vui-color-bg-fill: #2f1c17;
      --vui-color-border-default: #4a3329;
      --vui-color-border-strong: #7e665a;
      --vui-color-primary-default: #e35d4b;
      --vui-color-primary-hover: #f07766;
    }
  }
  @media screen and (prefers-color-scheme: dark) {
    :root:not([data-theme]) {
      --vui-color-bg-canvas: #160d0a;
      --vui-color-bg-raised: #2a1813;
      --vui-color-bg-sunken: #0e0806;
      --vui-color-bg-fill: #2f1c17;
      --vui-color-border-default: #4a3329;
      --vui-color-border-strong: #7e665a;
      --vui-color-primary-default: #e35d4b;
      --vui-color-primary-hover: #f07766;
    }
  }
  ```

- Calendar and DatePicker: today sits in the frame of a seal instead of a line under the number, so it stays apart from the chosen day without colour. A chosen today reads as a whole seal.

### Fixed

- Calendar: today is visible again in the middle of a chosen range.
- Calendar: in forced colors, the lunar number of a day that can't be picked is greyed like the day itself.
- Docs site: a page opened in the first minutes after a deploy no longer keeps a missing script in the browser cache for a year; it recovers within 10 minutes.

## 0.11.0 - 2026-12-28

### Added

- Docs site: a [component showcase](https://vui.homielab.com/en/showcase/), the last day of the lunar year from dawn to midnight, with live components in each scene.
- Docs site: a short prompt to copy for your AI agent on the home page, the setup pages and every component and block page.
- Docs for AI agents: the skill at `https://vui.homielab.com/skill.md`, and every English page as Markdown at its address plus `.md` (`/en/components/button.md`), linked from `/llms.txt`.
- AI skill: steps for applying Vietnam UI to an existing project, and the `@vui` registry setup.
- Docs site: links to two live apps built with Vietnam UI, Gia Phả OS and Mate, on the home page and the starter projects page.

### Fixed

- Sign-in block: the "Quên mật khẩu?" link now uses the link style instead of the browser's default blue; the React block installs `@vui/link`.

## 0.10.0 - 2026-12-27

### Added

- Four free tools on the docs site: a countdown to Tết, Vietnamese text without marks, old to new provinces, and what a citizen ID number says.
- `LiXi`, the red envelope of Tết, and `CauDoi`, a pair of parallel lines set one word under another.
- A Tết card maker on the docs site: type a greeting and your name, choose a card, download the picture.
- React components speak English: wrap your app in `<VuiProvider locale='en'>` and every component, its error messages and the lunar blocks (age, death anniversary, date converter) use English words. The English tool pages do too.
- Three commerce blocks: `bank-transfer` (VietQR with copy buttons and a time limit), `shipping-address` and `invoice`, which prints on A4.
- Charts without a chart library: `BarChart`, `LineChart`, `DonutChart` and `Sparkline`, each with a data table for screen readers. The `dashboard` block has one.
- Starter projects for Vue, Svelte and Astro, and a guide to using Vietnam UI without React.
- 24 icons from Vietnamese life, such as nón lá, lanterns, bánh chưng and the One Pillar Pagoda: `VnIcon` in React, or SVG files in `@homielab/vui/icons/`.
- A [What's new](https://vui.homielab.com/en/changelog/) page on the docs site, with an RSS feed at `https://vui.homielab.com/changelog.xml`.

### Fixed

- Docs site: folded code, home page links and tool results show their intended colours.

## 0.9.0 - 2026-12-22

### Added

- The VS Code and Zed themes cover the whole window: diffs, merges, debugging, tests, source control, charts, notebooks, chat, Vim modes.
- Terminal themes colour tabs, splits, links, search and hints where the terminal has settings for them; Neovim, Helix and tmux themes cover the groups and options of current versions.
- Screenshots of every app on the editor themes page.
- A new docs home page: a lotus split between the two themes that you can drag, components at work, and the real objects next to what they became.

### Changed

- Men Ngọc editor themes: vivid syntax colours on a nearly white editor, so kinds of code tell apart at a glance, and stronger borders between regions.
- Terminal themes have the same background as the editor themes, so Neovim or Helix in a terminal shows no seam; Men Ngọc's ANSI colours are more vivid.
- Editor themes show errors in red instead of brick, so they no longer look like warnings.

### Fixed

- Docs pages no longer show unstyled for a moment before their styles arrive.
- Neovim's built-in TypeScript, JSX and CSS syntax is coloured correctly without Treesitter.

## 0.8.0 - 2026-12-22

### Added

- Lunar calendar, đồng in words, Vietnamese text, phone / CCCD, VietQR and address helpers work without React: `@homielab/vui/lunar`, `/vi`, `/vnd`, `/vn-id`, `/vietqr`, `/vn-address`.
- `@homielab/vui/shadcn.css` gives an existing shadcn/ui app the Men ngọc and Sơn mài colours with one import.
- Form fields show errors in Vietnamese (English under `lang="en"`) instead of the browser's bubble; `thongBaoLoi` returns the sentence.
- Lunar calendar pages for 2026 to 2030, with Tết, holidays and the leap month.
- Men Ngọc and Sơn Mài wallpapers for phones and desktops, plus GNOME Terminal and Ptyxis themes.
- A stop button on `TextRotate`, and the design token sources at `@homielab/vui/tokens/*.json`.

### Changed

- Lunar dates before 1968 now follow the calendar of the time (UTC+8): 27 months begin a day later, so Tết 1965 is 2 February.
- `fromLunar` returns `null` for a lunar day that does not exist, instead of a nearby date.
- CSS font sizes are in `rem`, so text follows the browser's font size setting.

### Fixed

- Lunar calendar: solar terms near midnight, day 0 at some month ends, and day-30 death anniversaries before a leap month.
- `parseVND` reads decimals, minus signs and nghìn / triệu / tỷ (`1,5 triệu`, `1tr2`); unused mobile prefixes are refused.
- Form components: caret position, `form.reset()`, custom `ref`, hydration errors, and messages hidden by `error={false}`.
- VietQR, Carousel, Tree view, Resizable, Command, Countdown, Avatar and several other React components behave correctly in edge cases.
- Nested themes, dark contrast, printing, reduced motion, right-to-left layouts and narrow screens.

## 0.7.0 - 2026-12-21

- New: `--vui-color-bg-fill` (Tailwind `bg-fill`), the fill for parts that sit inside a card. On sơn mài it is a step lighter than the card instead of a near-black hole. Neutral tags and badges, disabled and read-only fields, table headers, progress tracks and hover rows use it; `bg-sunken` is now for page-level areas only (sidebars, code blocks). (#1)
- Changed: on sơn mài the soft tints of accent, success, info, highlight and danger move from step 900 to 800, so a chip, icon tile or band shows on a raised card (1.27:1 to 1.75:1 against raised; tone text on them stays at 4.5:1 or more). `primary-soft` stays at 900: cinnabar text on a lighter tint would drop below 4.5:1. Tags gain a hairline in their own colour so every tone keeps its shape on any surface. (#4)
- Changed: the base link style (cinnabar, underlined, pink once visited) applies to links without a class only. An `<a>` with a class (a nav item, a card, a Next.js `<Link className>`) inherits its colour and has no underline; add `vui-link` to keep the link look. (#3)
- Changed: tags, dock labels, menu group labels, nav menu titles and diff labels are 13px (`small`) instead of 12px, so stacked Vietnamese marks (Đời, Ngưu, Dậu) stay apart. 12px stays for counts. Typography docs and the AI skill say Vietnamese interface text starts at 13px. (#5)
- Changed: the display font (Alegreya) is on `h1` and `h2` only; `h3` and smaller card headings use Be Vietnam Pro. (#6)
- New (docs): lotus guidance for phones: about 120% of the screen width, below the top bar, with no control on the flower, and a responsive React example. (#7)
- Changed (registry): `vui-lib`, which every component installs, depends on `@homielab/vui` at the release it was written for, so `shadcn add` also installs the matching CSS. (#8)

## 0.6.0 - 2026-12-21

- New (docs): [From material to UI](https://vui.homielab.com/en/origins/) tells the story of the red flag with a yellow star, with its legal sources, and why it is the one thing Vietnam UI draws exactly instead of stylising; [Principles](https://vui.homielab.com/en/principles/) now tell the real flag, welcome where it means something, from red-and-gold gradients, which are not.
- New: Vietnam flag (`VnFlag`, `vui-vn-flag`), cờ đỏ sao vàng drawn to the proportions of the 2013 Constitution and TCVN 2242:1977 (2:3, the star centred with one point up), in its own fixed red and yellow in both themes and in high contrast. Use it beside "Tiếng Việt" in a language picker or before +84; it carries the name "Cờ Việt Nam" on its own and hides from screen readers beside text that says the same.

- New: Men Ngọc and Sơn Mài for Neovim (`themes/nvim/colors/vui-men-ngoc.lua`, `vui-son-mai.lua`: standard groups, Treesitter, LSP diagnostics, telescope.nvim, gitsigns.nvim, nvim-tree.lua), Helix (`themes/helix/*.toml`) and tmux (`themes/tmux/*.conf`), generated from the same mapping as the VS Code and Zed themes: syntax 7:1 on the editor and the current line, 4.5:1 on a selection or a search match.
- New (repository): issue forms for a bug and for a component, motif or colour proposal (which asks for its Vietnamese origin), a pull request checklist, `SECURITY.md` and `CODE_OF_CONDUCT.md`; the README gains badges and a Contributing section.
- New: Vietnamese text helpers in one file with no dependency, `vi.ts` (`@vui/vi`): `boDau`, `khongDau` and `timKhongDau` (search without marks; đ and text typed with combining marks included), `tenGoi`, `soSanhTen` and `chuDau` (names sorted and abbreviated by the given name, in the Vietnamese alphabet), `dinhDangNgay` ("21/12/2026", "Thứ Hai, 21 tháng 12"), `cachDay` ("5 phút trước", "hôm qua"), `dinhDangSo` and `tien` ("1.234.567 ₫"). Combobox, Command, Tree view, Avatar and the data table block now use them instead of their own copies (`foldVietnamese` and `initials` stay exported); they install `@vui/vi` with them. A new section of [Designing UI for Vietnamese text](https://vui.homielab.com/en/vietnamese-text/) shows the usual mistakes beside the right result.
- New (docs): a Tools group with four pages that run in the browser, in Vietnamese and English: a [lunar date converter](https://vui.homielab.com/en/tools/lunar-converter/), [an amount of đồng in words](https://vui.homielab.com/en/tools/money-to-words/) with a copy button, a [VietQR code maker](https://vui.homielab.com/en/tools/vietqr/) for your own account with a PNG download (nothing typed leaves the browser), and a [can chi, zodiac animal and tuổi mụ lookup](https://vui.homielab.com/en/tools/can-chi/). Each page is the library's own component, says how the result is worked out, and shows how to add the component to a project.
- New: Menubar (`Menubar`, `vui-menubar`), the bar of an application's menus (File, Edit, View): one Tab stop, Left and Right move between the menus and open the neighbour while one is open, Esc closes and returns focus. Items show their shortcut as Kbd keys; checkbox items, radio items and submenus (`MenubarSub`) are included, and the item that opened a submenu stays highlighted while the submenu is open. The open menu wears the roof line. Plain HTML is a row of buttons with `popover` menus and no script; its docs list what it leaves out.
- New: Resizable (`Resizable`, `ResizablePanel`, `vui-resizable`): panes side by side or stacked with a handle between each two. The handle is a focusable separator that reports the size: drag it with a mouse or a finger, move it with the arrow keys, Home and End; each pane has a minimum and a maximum and can fold away (Enter folds and brings it back). Sizes follow the reading direction on right-to-left pages. No dependency; plain HTML works with a short script from the docs.
- New: Lịch bloc (`LichBloc`, `vui-lich-bloc`), one sheet of the tear-off wall calendar: the solar day large (cinnabar on Sundays and holidays, with the holiday's name), the lunar day, whether its month has 30 days, 29 or is a leap month, the can chi names of the day, the month and the year, and the solar term on the day one begins. The whole sheet is one image whose name reads all of it; optional buttons turn to the day before or after and announce the new day. The lunar library gains `dayName`, `lunarMonthCanChi`, `lunarMonthDays` and `solarTermOn` (the 24 solar terms, reckoned in UTC+7). No lucky hours or good and bad days: they cannot be computed or checked.
- Fixed (docs): under a short code example the hidden "show all code" button was drawn as an empty bar that took focus without a name; it now stays hidden.
- New: Address select (`AddressSelect`, `vui-address`): an address in Vietnam on the two-level map in force since 1 July 2025, a province or city and then its ward, commune or special zone. The 34 provinces and 3,321 wards ship with their official codes (National Statistics Office list, file of 23 October 2025); the wards of a province load only when it is chosen, from one small file each, or from your own API through `loadWards`. Typing without marks, initials ("hcm", "hn") and the names of merged provinces ("binh duong") find the place; changing the province clears the ward, and a failed load shows a retry button. A form gets the codes and the official names. Plain HTML is two selects and a short script; `vn-address` works on its own.
- Fixed: the list of a Combobox now carries the field's label as its accessible name (`aria-labelledby`); an accessibility audit run while the list was mounted reported a listbox without a name.
- New: three starter projects in `examples/` (Vite + React, Next.js, plain HTML) showing the same sign-up form; copy one with a single command or open it in StackBlitz from the new [Starter projects](https://vui.homielab.com/en/examples/) page.
- Changed: the Sơn Mài (dark) theme for VS Code and Zed has an editor as dark as the sidebar, so code stands out more. The current line is lit instead of sunk, floating widgets have a stronger outline, and in Zed the open tab is lit. Both themes now have more contrast: every syntax colour reaches 7:1 on the editor and on the current line (comments 5.5:1), line numbers and git-ignored files reach 4.5:1, the selection is easier to see, and in Sơn Mài the borders between editor, sidebar, panel and tab groups are stronger. Each kind of code has its own colour (properties violet, regular expressions brick, comments and punctuation a cool grey), and Sơn Mài sits on a darker, nearly neutral black instead of red-brown, in Neovim, Helix and tmux too. Terminal themes are unchanged.
- Fixed: a Select whose chosen option is longer than its field no longer grows past the field (seen on phones); the text is cut with an ellipsis.

## 0.5.0 - 2026-12-21

- New: Hoa giáp (`HoaGiap`, `HoaGiapPicker`, `vui-hoa-giap`): the sixty-year cycle of can chi year names, Giáp Tý to Quý Hợi, as a table of six columns. Use it as a picture, or as a year picker where each year shows its name and number: in plain HTML it is a group of radios that works with the arrow keys and a form without a script; in React, Left and Right also jump ten years, Page Up and Page Down sixty, and two buttons show the cycle before and after.
- Changed: VietQR transfer content is limited to 25 characters after the marks are removed, down from 50: that is the length the EMVCo merchant-presented QR specification (v1.1, Table 3.7, ID "08") gives the field, and a banking app may refuse or cut a longer one. The limit is exported as `VIETQR_MEMO_MAX`; `vietQRPayload` throws a `RangeError` beyond it.
- Docs: every VietQR example (docs, skill reference, tests) now uses the public relief account of the Vietnam Fatherland Front (VietinBank `970415`, `CT1111`, BAN VAN DONG CUU TRO TRUNG UONG) instead of a made-up account number, with a line under each scannable code saying whose account it is: a transfer sent by mistake goes to the relief fund, not to a stranger.
- New: Lunar date converter block (`LunarConverter`, `@vui/lunar-converter`): a solar date and a lunar date (day, month, year, leap month) that follow each other both ways. A lunar date that doesn't exist, such as a leap month the year lacks or the 30th of a 29-day month, gets an error that says why and how to fix it, and no solar date is guessed for it. `solarOfLunar` and `leapMonthOf` come with it.
- New: Zodiac (`ZodiacIcon`, `LunarYear`, `vui-zodiac`, `vui-lunar-year`): Vietnam's twelve con giáp (with the buffalo, the cat and the goat) as one-colour glyphs that take the text's colour and size, each with an accessible name, and a lunar year written in a line of text as "Canh Ngọ (1990)" inside a `<time>`, with the glyph if you want it. The year turns at Tết: pass a date and a January birthday gets the year before. The shapes ship in `patterns.css`.
- New: Death anniversary card block (`AnniversaryCard`, `@vui/anniversary-card`): choose the lunar day someone died on and see the solar day and weekday of the next ngày giỗ and the one after, with a countdown. It says so when the death was in a leap month, when the month has only 29 days that year (the 30th is kept on the 29th), or when the year has the month twice.
- New: Age card block (`AgeCard`, `@vui/age-card`): enter a solar birthday and read its lunar date, can chi year, zodiac animal and tuổi mụ; a birthday before Tết (20/1/1990 is Kỷ Tỵ, not Canh Ngọ) comes with the reason and that year's Tết date, and screen readers hear the result when the date changes. Docs page: Lunar calendar blocks, with the plain HTML a server fills in.
- New: VietQR (`VietQR`, `vui-vietqr`): a bank transfer as a VietQR code (the NAPAS standard banking apps in Vietnam scan), made in the browser from the bank BIN, account number, amount and message, with no service called and no dependency. The same details sit in rows under the code and in its text alternative, for people who cannot scan. `vietQRPayload` and `qrCode` in `vietqr-lib` work on their own; `qrCode` draws any text as a QR code.
- New: two more Spinner shapes, `data-variant="den-keo-quan"` (the Mid-Autumn revolving lantern, a row of figures filing across its paper wall) and `"chong-chong"` (the four-vane paper pinwheel); React `variant`. With reduced motion the figures stand still and the shape fades in and out.
- New: Kbd in the woodblock style, `data-variant="moc-ban"` or React `variant='moc-ban'`: the key cut like one character of a Nguyễn dynasty printing block, a pale raised glyph on inked wood, the same in the light and dark theme.
- New: ID input (`PhoneInput`, `CccdInput`, `vui-id`): a Vietnamese phone number (`0…` or `+84…`) or a 12-digit citizen ID, grouped as you type (0912 345 678, 001 090 012 345) and read back under the field: mobile or landline, or the province, sex and birth year the ID carries. A wrong number is flagged only after leaving the field, with the message in `aria-describedby`. `parsePhoneVN`, `formatPhoneVN`, `parseCCCD` and `formatCCCD` in `vn-id` check and group numbers on their own.
- New: Theme toggle in the bronze drum style, `variant='trong-dong'`: by day the fourteen-ray sun of the Ngọc Lũ drum, and a press for dark draws in its rays and grows it into a full moon with a halo. It is a pressed / not pressed button named "Giao diện tối"; with reduced motion the drawing changes at once.
- New: Currency input (`CurrencyInput`, `vui-currency`): type an amount of đồng, it groups as 1.000.000 ₫ as you type and writes the amount in words under the field, as on a bank form ("Một triệu đồng"), read by screen readers with the field. `docSoTienVND` in `vnd` reads any amount in words (linh or lẻ, mốt, lăm, tư, nghìn, triệu, tỷ).
- New: Steps as rice terraces, `data-variant="bac-thang"` or React `variant='bac-thang'`: each step stands on a plot one level higher than the last, bare earth until reached, flooded while you are on it, planted with rows of rice when done.
- Fix: the roof line (`--vui-mai-roof`: chosen tab, Navbar, dialog) is one even stroke; its middle was thinner than its curled tips and showed a step at each join.
- Chat bubble has no tail: the curled eave tip is gone, the bottom is one straight line with square corners. Dock: the roof line over the current item is gone; its icon stands on a pale cinnabar ground instead.
- New: lunar functions for ages and death anniversaries: the zodiac animal as Vietnam counts it (buffalo, cat, pig), the lunar year of a birthday (it turns at Tết, not on 1 January), tuổi mụ, and the next ngày giỗ, kept in the ordinary month after a leap-month death and on the 29th when the month is short.
- New: Calendar marks Vietnam's holidays with `holidays`: the number in red with a small corner flag, the name read with the date and listed under the grid, solar ones (1/1, 30/4, 1/5, 2/9…) and lunar ones on their day each year (Tết, Giỗ Tổ Hùng Vương, Trung thu, Giao thừa…). Pass your own days instead, such as a family's death anniversaries. `holidays(year)` in `lunar` gives the list.
- New: Merit card (`MeritCard`, `vui-merit`), the kindergarten *phiếu bé ngoan*: title, a flower (smiling rainbow flower, daisy, sunflowers or lotus), the child's name in script and a line of praise, gold or pink, always light paper, scales with its width and prints in colour. Its docs page fills one in as you type and prints it.
- New: Tree view as a family chart (phả đồ), `data-variant="pha-do"` or React `variant='pha-do'`: the ancestor on top, each generation a row lower, joined by lines like the drawn tree of a gia phả; same keyboard and screen reader support as the list.
- New: two Spinner shapes from Vietnamese objects, `data-variant="trong-dong"` (the fourteen-ray star of the Ngọc Lũ bronze drum, the light moving round it ray by ray) and `"hoa-thi"` (the four-petal window flower, turning a quarter at a time); React `variant`. The ring stays the default.
- Docs: long code under an example starts folded, with a button to show all of it.
- Zed theme is a Zed extension: install **Vietnam UI Theme** from Zed's extensions. The theme file moved to `themes/zed/themes/vietnam-ui.json`.

## 0.4.0 - 2026-12-21

- Vietnam UI is public and on npm: `npm install @homielab/vui`, and React components come from `https://vui.homielab.com/r/`, no GitHub token needed.
- Docs: pages load faster on phones: smaller copies of the origin photos for narrow screens, and photos, share pictures and the registry are cached.
- Docs: two guides, Traditional Vietnamese colours (nine hues with hex and OKLCH to copy, and the object each comes from) and UI for Vietnamese text (stacked marks, line height, fonts, Unicode, truncation); every component page ends with three related components.
- New: chart colours: eight series colours `--vui-color-chart-1`…`8`, a sequential scale `chart-seq-1`…`5` and a diverging scale `chart-div-1`…`5`, drawn from the nine hues in both themes; each reaches 3:1 on every background and neighbours stay apart with red-green colour blindness. In Tailwind (`fill-chart-1`…), `tokens.js` and the skill. Docs page: Chart colours, with column, line and donut charts in plain SVG, each with a data table, and how to use the colours in Recharts and Chart.js.
- Docs: a Customise page to pick the primary and accent among the nine hues, the roof corners and the base text size, see the sample screen change in both themes, read AA warnings, and copy the CSS (and the Tailwind `globals.css`) that overrides the tokens.
- Fix: a long name in `Navbar` shrinks and ends in "…" instead of running under the buttons in a narrow bar; the end buttons keep their size. With a logo, wrap the name in a `<span>`.
- New: four motifs from real objects: `trong-dong` (the star and rings of a Đông Sơn drum face), `trong-dong-dai` (its ring of Lạc birds as a band), `gach-bong` (cement floor tiles) and `tho-cam` (woven brocade diamonds), in `patterns.css`, `dist/patterns/` and the React `Motif`; the Motifs page shows each beside a photo of the object.
- Docs: origin stories with real photos (source and licence credited) on the Calendar, Countdown, Rating, Chat bubble, Progress, Stat and Timeline pages, each saying what is stylised; the Origins page gains "From object to component" linking to them.
- Docs: live React examples next to their source on the Dialog (with Alert dialog), Toast, Combobox and Date picker pages; follow the theme switch at the top of the page. Only these pages load React.
- New: load only the components a page uses: `tokens.css`, `base.css` and one file per component (`@homielab/vui/components/button.css`…), each bringing the shared parts it needs and looking exactly as in `vui.css`. The installation page lists the size of each file.
- New: tokens for native apps and Figma, built with the CSS in both themes: SwiftUI (`dist/swift/VuiTokens.swift`, colours follow light / dark), Android `values` + `values-night` colours and dimens, a Jetpack Compose file, `@homielab/vui/tokens.js` with TypeScript types for React Native, and two Figma variable files (one per mode). Docs page: Native apps and Figma.
- New: `Aura` rings one block in gold leaf, `Hover 3D` tilts a card towards the pointer with no script, and `TextRotate` turns one word of a sentence like a trotting-horse lantern; all three keep still with reduced motion.
- New: `Command`, a command palette: ⌘K / Ctrl+K opens a dialog to search grouped commands, typing without Vietnamese marks still finds them ("ha noi" finds "Hà Nội"), with shortcuts, empty and loading states. Plain HTML is a native `<dialog>` with a short script in the docs.
- New: `ContextMenu` opens the actions for one thing on the thing itself (right click, long press, the menu key), with Dropdown menu's items; `PreviewCard` shows a glance at what a link leads to; `ScrollArea` scrolls with thin bars in the theme's colours and still by keyboard; `Collapsible` opens one region under its button (`<details>` in plain HTML).
- New: `Tree` view for nested items such as a family tree or folders: open and close branches, select one or several (controlled or not), and the full keyboard of the WAI-ARIA tree pattern, typing without Vietnamese marks included. Plain HTML is nested `<details>`, or a short script in the docs for the full keyboard.
- New: `Table` sorts by column (you sort the data, it shows the order), selects rows with checkboxes and a mixed select-all, keeps its header and first column in view while scrolling, and has empty and loading rows.
- New: three app screens to copy, as plain HTML or React blocks: a `Dashboard` overview, an `AppShell` whose side menu folds to icons and becomes a drawer on phones, and a `DataTable` with search (without Vietnamese marks too), a filter, sorting by given name, row selection and pages. Docs page: App screens.
- New: the middle of a landing page, to copy as plain HTML or React blocks: `Features` (points with an icon or a numbered seal), `Pricing` (plans, one picked out, and a comparison table screen readers read cell by cell), `Testimonials` (quotes in `<figure>` / `<blockquote>` with an avatar) and `Cta` (a band on a motif); `Landing` puts them together with Navbar, Hero and Footer. Docs page: Landing page.

## 0.3.0 - 2026-12-20

- Fixed: a `DatePicker` with your own `error` let the form go with a wrongly typed date; it now stops the form as it does without `error`.
- Fixed: `Switch` without an `id` and with a `hint` or `error` now has an id on its input, matching the note's. The FAB's actions keep clear of the side safe area in browsers without anchor positioning, and the FAB sits a full gap above the Dock's border. The React `Hero` block names its section by its title (`aria-labelledby`), as the HTML one does.
- New: `Megamenu` takes `triggerProps` for its button; `Timeline` takes `labels={{ done }}` for all items at once, as Steps does.
- Docs: the OTP sample script keeps the characters `pattern` allows (no longer digits only); the plain-HTML tabs script uses up / down for vertical tabs; the props tables print a union of function types in brackets, without repeated members.

- **Breaking:** Button's kind, size and icon-only shape are attributes on `.vui-btn`, no longer classes; the old classes are gone, with no alias. In React, `<Button variant size>` is unchanged; `buttonClass()` is now `buttonProps()`, spread on the link: `<Link {...buttonProps({ variant: 'quiet' })}>`.

  | Before | Now |
  | --- | --- |
  | `vui-btn vui-btn-primary` (`-secondary`, `-quiet`, `-accent`, `-danger`) | `vui-btn` + `data-variant="primary"` (`secondary`, `quiet`, `accent`, `danger`) |
  | `vui-btn-sm`, `vui-btn-lg` | `data-size="sm"`, `data-size="lg"` |
  | `vui-btn-icon` | `data-icon` |
  | `className={buttonClass({ … })}` | `{...buttonProps({ … })}` |

- **Breaking:** Tag, Seal and the inlay Divider follow: tone, size and variant are attributes, the old classes are gone. The React components are unchanged.

  | Before | Now |
  | --- | --- |
  | `vui-tag vui-tag-success` (any tone) | `vui-tag` + `data-tone="success"` |
  | `vui-seal vui-seal-sm`, `vui-seal-lg` | `vui-seal` + `data-size="sm"`, `data-size="lg"` |
  | `vui-divider-inlay` | `vui-divider` + `data-variant="inlay"` |

- **Breaking:** React names that differed from one component to the next are now the same everywhere. New: `RadioGroup` and `Rating` also take `onChange` (the radio's native event), as Slider does.

  | Before | Now |
  | --- | --- |
  | `linkAs={Link}` on `Breadcrumb`, `Pagination` | `render={(props) => <Link {...props} />}` (or an element), like `render` elsewhere |
  | `DrawerFooter`, `.vui-drawer-foot` | `DrawerActions`, `.vui-drawer-actions` |
  | `PopoverText` | `PopoverDescription`, or a plain `<p className='vui-popover-text'>` |
  | Steps: `status='error'`, `data-status="error"`, `labels.error` | `status='danger'`, `data-status="danger"`, `labels.danger` |

- Docs site: the Open Graph pictures are palette PNGs, about a third of their old size (21 MB down to 6.5 MB for all pages).
- Combobox and Number field: size `lg` (`data-size="lg"`, React `size='lg'`), 48px tall with 17px text, like Input and Select.
- Nav menu, collapsed: an item without an icon shows the first letter of its label instead of an empty square, and the React items carry their label as `title`.
- OTP in plain HTML: the examples no longer set `maxlength`, which cut a pasted `123 456` to `123 45`; a three-line script in the docs keeps the digits and the length. Hover gallery: no duplicate-key warning when the same picture is listed twice. Docs: the Countdown page says the new number comes down, as the animation does.
- Docs: every component page ends its React section with a props table for each part it exports (prop, type, default, description), generated from the component's types so it can't fall behind the code. Props passed on to the element or to Base UI are named, not listed. The tables are also in `/llms-full.txt`.
- New blocks: Hero (`@vui/hero`: a title, a line of text, one primary and one secondary button and the lotus; a motif behind the words or your own picture as options) and Footer (`@vui/footer`: the name with its seal, columns of links in one named `<nav>`, the copyright line). Both also as plain HTML on the Screens page, built from existing components and tokens only.
- New components: Megamenu (a wide panel of links in columns opened from a Navbar item; a disclosure, not a menu), Dock (the bar of 3 to 5 places at the bottom of a phone screen, sticky and clear of the safe area) and FAB (a floating button for the main action, alone or opening a speed dial of labelled actions). Megamenu and the speed dial use the native `popover` attribute: they work in plain HTML without a script, Esc closes them and gives focus back to the button.
- Tabs: a disabled `TabsTrigger` now looks disabled (Base UI marks it with `aria-disabled`, which the styles missed); `orientation='vertical'` / `data-orientation="vertical"` has a look, the roof line on the edge next to the panel. Breadcrumb links are 24px tall to press.
- Timeline: a passed event says so to screen readers (`statusText`, default "đã qua"), `time` without `dateTime` is a `<span>`, and a horizontal timeline stands up when narrower than 32rem. Steps: `labels` on `Steps` sets the hidden status words once, `current` keeps `aria-current="step"` on a step with an error.
- List: `chevron` prop; a `disabled` link row loses its `href` and clicks and carries `aria-disabled`; a current plain row has `aria-current="page"` like the others (was `"true"`).
- **Changed:** `AccordionItem` wraps its title in an `<h3>` by default; set `headingLevel` for another level or `headingLevel={false}` for none.
- Calendar: a `value`, `min` or `max` with a time of day (`new Date()`) now marks the right day, and a range its first day. The grid follows a controlled `value` to its month; new `month` (controlled, with `onMonthChange`), `weekStartsOn` and `labels` (every button name and lunar phrase can be replaced). Month and year buttons keep focus at `min` / `max`, their arrows flip right to left, and "today" moves on at midnight. Date picker passes `calendarLabels` on.
- Forms: `<Input>` and `<Select>` inside a `<Join>` now join into one block (a `.vui-field` in `.vui-join`; its label stays for screen readers). Files dropped on a File input follow `accept` and `multiple`. Slider takes `hint` and `error`, and Slider and the Textarea count follow a form reset. Switch takes `hint` and `error`. A Radio group or Rating with an error also marks its radios and flowers; `required` shows the `*` mark on Checkbox, Radio group, Rating and OTP input. A disabled Select has the dashed border of a disabled Input. Checkbox and radio show `:user-invalid`.
- New component: Date picker (a date typed by hand, day first as `dd/mm/yyyy`, or picked from a Calendar in a popover; one day or a range, min and max, a clear button, the lunar calendar as an option). The form gets `yyyy-mm-dd`; a date that can't be read is marked invalid with a message. Without JavaScript, `<input type="date" class="vui-input">` is the plain HTML way.
- Development: behaviour tests for the interactive React components (`bun run test:ui`, part of `bun run test`); Changesets is gone, this file is written by hand.
- Fix: `prefers-contrast: more` now also works when the system is dark and the page sets no `data-theme` (muted text and hairlines kept their normal dark values there).
- New components: Mask (`.vui-mask` cuts a picture or a block to eave corners, or with `data-shape` to `hoa-thi`, `ngoi`, `circle` or `square`; works on an `<img>`, a wrapper or an Avatar) and Mockup (`.vui-mockup` with `data-variant` `code`, `browser`, `window` or `phone`: code lines take a prefix that is not copied and a highlight, and the code scrolls sideways by keyboard).
- Docs: a Conventions page (classes, `data-*` variants, states, tones, focus, React props, the layout of a component page), also in the AI skill as `references/conventions.md`. The install table of the React page is generated from the registry, so it lists every component.
- Focus: with forced colours every focus ring is the system's `Highlight` (`--vui-color-focus` becomes `Highlight`; Button, Switch, Slider, Toggle, menu items and the toaster no longer fall back to another colour). List rows use the same inset as menus and tabs; Rating keeps an outline when shadows are dropped.
- Menu items and Nav menu items are 40px tall (`--vui-size-control-md`) instead of 36px.
- Avatar group: `size` on `AvatarGroup` (`data-size` on `.vui-avatar-group`) sizes the whole row, the "+N" tile included. Initials of names that start with an emoji or a letter outside the BMP are no longer cut in half.
- Badge: a `neutral` badge on an anchor keeps its border; `anchorClassName` for the wrapper.
- Fieldset: `hint` and `error` for the whole group, linked with `aria-describedby`.
- Card: the motif band is hidden from screen readers. Seal takes a number as children. Link and Join type `className` as a string.
- Every React component exports its props type (`DialogTitleProps`, `TabsListProps`, `KbdProps`…).
- Registry: `@vui/dialog`, `@vui/drawer`, `@vui/navbar` and `@vui/toast` no longer pull in `@vui/button`; they only use its classes, which come with the CSS.
- Alert dialog: `AlertDialog*` in `@vui/dialog` (Base UI AlertDialog) and a plain HTML pattern with `role="alertdialog"`, for confirming what cannot be undone. A click outside does not close it and focus starts on the safe answer.
- Popover: `PopoverDescription` (linked with `aria-describedby`); `PopoverContent` takes `collisionPadding` and `sticky`.
- Toast: swipes towards the end of the line of the page (`<html dir>`) unless `dir` is set; `Toaster` takes `className`. Its tone colours no longer need the Alert styles, and popovers fade out without the Dialog styles (shared rules moved to one place).
- Dropdown menu: a disabled item no longer lights up on hover; `DropdownMenuLabel` names its group when inside one.
- Progress: tones `info`, `accent` and `danger`. Skeleton: the wrapper of several lines has the class `vui-skeleton-lines`.
- React popovers, menus, lists and tooltips take their layer from the class `vui-positioner` instead of an inline style.
- Forced colours: Toast, Kbd and Table keep their outlines; a disabled menu item is grey text.
- Zed theme: Men Ngọc and Sơn Mài as one theme family in `themes/zed/vietnam-ui.json`, generated from the tokens like the VS Code and terminal themes (interface, syntax, terminal colours and collaborator colours). Copy it to `~/.config/zed/themes/` to use it.
- New navigation components: Navbar (a top bar whose links fold into a Drawer on narrow screens), Nav menu (a sidebar of links with titled groups, sub-lists that open and close, and an icon-only rail) and Link (`.vui-link`, with a `render` prop for your router).
- New components: Join (buttons, inputs and selects side by side as one block, only the two ends keep the eave corners), Toggle group (a joined row of toggle buttons: one choice as radios sharing a name, or several with `aria-pressed`; React on Base UI ToggleGroup) and Steps (where a task of several steps has got to: done, current, not yet, error).
- New form components: OTP (a one-time code drawn as boxes over one real input, so paste and SMS autofill work), File input (the native file input with its button drawn like Button, and an optional drop zone) and Rating (a score from 1 to 5 as radios drawn as hoa thị flowers, no script; plus a read-only display).
- New component: Calendar (a month grid to pick a day or a range, weeks from Monday, APG date grid keys), with an optional Vietnamese lunar calendar: the lunar day under each day, the 1st and the full moon marked, lunar months and can chi year under the title. The lunar functions (`toLunar`, `fromLunar`, `lunarYearName`) install on their own as `@vui/lunar`, reckoned for UTC+7.
- New data components: Stat (a figure with its label, a trend told in words with an arrow, and a group with dividers that wraps on narrow screens), List (rows with an avatar or icon, title and subtitle, a value or button; a whole row can be a link or a button) and Timeline (events in order, vertical or horizontal, on one side or alternating, passed and current marks).
- New feedback components: Status (a state in words with a small coloured tile, hollow when neutral), Indicator (puts a Badge, Status or Tag on any corner or edge of another element without covering its click area), Radial progress (a `progressbar` ring that fills, the value in the middle, size and thickness as CSS variables) and Countdown (days to seconds on calendar sheets, `role="timer"` so screen readers don't read every second, plus a `useCountdown` hook).
- New components: Chat bubble (a message with avatar, name, time and delivery state; its tail is the curled eave tip of the roof), Stack (lays cards, photos or avatars one over the next, the first on top, reading order kept) and Swap (one button with two faces, such as menu and close or sound on and off, as a pressed button or a checkbox).
- New components for pictures: Carousel (a row that scrolls sideways and snaps, with previous / next buttons and dots; it never moves by itself), Diff (two pictures or blocks compared with a bar to drag, which is a real range input) and Hover gallery (one frame whose picture follows the pointer, with a radio for each picture so a tap or the arrow keys work too, no script).
- New form components: Combobox (type to narrow a list and choose one, or several shown as Tags; typing "ha noi" finds "Hà Nội", with "nothing found" and loading states; plain HTML styles `<input list>` with a `<datalist>`) and Number field (a number with decrease and increase buttons, min / max / step; the React one writes numbers the vi-VN way, `1.250,5`).
- Large size for controls, for touch screens, sign-in pages and heroes: `data-size="lg"` on a button, input, textarea or select (48px tall, 17px text), on a checkbox or radio (24px) and on a switch (52 × 28px); in React `size='lg'`. `sm` and `md` are unchanged. `Input` and `Select` no longer take the native `size` attribute, which now names this size.
- Docs site: every page now has a share picture (Open Graph, 1200 × 630) with its title and description beside the lotus, so a link pasted into a chat or a social network shows a preview; and a `robots.txt` that points to the sitemap.
- New token `--vui-layer-raised` (1): lifts the focused or hovered control above its neighbours in a Join.
- Links in running text are always underlined and turn lotus pink once visited, so they stand apart from the words around them by more than colour.
- Alerts no longer have a roof line above the top edge (it read as a broken border), nor the `margin-top: 6px` that made room for it.
- VS Code themes: find matches are a faint gold fill with a gold border, and Sơn Mài selection is lighter, so code stays readable on them (it fell to 1.7:1 on a Sơn Mài find match). The line of the current match is tinted gold instead of VS Code's default yellow, and inlay hints are muted ink instead of red chips. In Men Ngọc, properties are a lighter chàm than functions, and numbers a darker vàng that stays apart from keywords with red-green colour blindness.

## 0.2.0 - 2026-12-19

### Breaking

- The bronze drum is gone. `Drum` / `.vui-drum` / `@vui/drum` / `dist/drum.svg` became `Lotus` / `.vui-lotus` / `@vui/lotus` / `dist/lotus.svg` (plus `lotus-icon.svg` and a `simple` prop for small sizes). `vui-drum-turn` became `vui-lotus-bloom`, `vui-drum-son` became `vui-lotus-son`, and the `duration.drum` token became `duration.bloom`.
- The `trong-dong` motif became `hoa-thi` (the four-petal flower of carved window grilles).
- Switch is now a native checkbox: `<label class="vui-switch-label"><input class="vui-switch" type="checkbox" role="switch"> …</label>`. The `<button role="switch" aria-checked>` markup and `.vui-switch-knob` are gone; in a form it sends `name=on` only while it is on. In React, `className` now goes on the input and `fieldClassName` on the label.
- A loading `Button` is no longer `disabled`: it stays focusable with `aria-disabled="true"`, shows a spinner and ignores clicks.
- Cards no longer clip what overflows them, so focus rings at the edge stay whole.
- Checkbox and radio hints moved out of the label: `<div class="vui-check-item"><label class="vui-check">…</label><div class="vui-check-hint" id="…">…</div></div>`, linked with `aria-describedby`. A `.vui-check-hint` left inside a label still shows, but is read as part of the name.
- The select chevron is drawn by a wrapper: `<div class="vui-select-wrap"><select class="vui-select">`. A bare `.vui-select` now keeps the browser's own arrow.
- React `Checkbox`: `className` now goes on the input and `fieldClassName` on the outermost element, like the other form controls.
- The React `Motif` sets its strength with `data-strength` instead of an inline opacity.
- Overlays stack by the new `--vui-layer-*` tokens instead of fixed numbers: dialog and drawer 100 (was 50), popover and menu 200 (had none), tooltip 300 (was 60), toast 400 (was 100). Raise your own fixed layers above them if they must cover an overlay.
- Drawer: the default side is `end` (right in left-to-right, left in right-to-left); `data-side="start"` and `"end"` join `left`, `right` and `bottom`. The grab handle on the bottom sheet is gone (it could not be dragged).
- The plain-HTML dropdown menu is a group of buttons in a native `popover` (`role="group"`), no longer `role="menu"` without its keyboard pattern.
- The plain-HTML tooltip needs a wrapper: `<span class="vui-tooltip-anchor"><button aria-labelledby="t">…</button><span class="vui-tooltip" role="tooltip" id="t">…</span></span>`.
- Pagination: on the first and last page, Previous / Next are `<span class="vui-page" data-step data-disabled aria-hidden="true">` (no longer `aria-disabled` on a span); the arrows sit in `<span class="vui-page-arrow" aria-hidden="true">`. React `Pagination` renders nothing when `total` is below 1.
- `linkAs` on `Breadcrumb` and `Pagination` is rendered as a component (`linkAs={Link}`), not called as a function; a function that uses hooks now works.
- React `Table` and `Avatar` are client components (`Table` watches whether it overflows, `Avatar` falls back to initials when the photo fails).
- Alerts carry no live role unless they appear while the page is open: React `Alert` sets `role="alert"` / `role="status"` only with `live`. Titles start with hidden tone words (`<span class="vui-sr-only">Lỗi: </span>`), since the icon has none.
- Badge markup: `<span class="vui-badge"><span aria-hidden="true">3</span><span class="vui-sr-only">3 lời mời mới</span></span>` instead of `role="img"` with `aria-label`.
- React `Progress`: `className`, `ref` and other props go on the `<progress>`; the wrapper takes `wrapProps`. `tone="primary"` no longer writes `data-tone`.
- React `Spinner` is a client component: it fills in its words after mounting so screen readers read them.
- The plain-HTML toast example sits in a `role="status"` region; without React, that region must be on the page before toasts are inserted.
- A seal's text is no longer hidden from screen readers by default: `Seal` hides it only with `decorative`, and `label` names it (`role="img"`).
- `ThemeToggle` merges `className` with its button classes instead of replacing them, has Vietnamese default names, and no longer repeats its name in `title`.
- React `Divider` passes its props to the `<hr>` (or the inlay `<div>`); the `variant='inlay'` props are typed as a `<div>`'s.
- Tailwind: `rounded-md`, `rounded-lg`, `leading-tight`, `leading-normal` and `leading-relaxed` now take Vietnam UI's values (8 and 16px; 1.2, 1.6 and 1.7) instead of Tailwind's, so utilities and components share one scale.
- New default shape, Mái đình (no class or token renamed): buttons, inputs, selects, textareas, tags, badges, checkboxes, switches and slider thumbs have eave corners (large top-left and bottom-right); buttons have a beam along the bottom edge that goes when pressed, inputs and selects a 2px bottom edge; a disabled input has a dashed border. The chosen radio shows a hoa thị on its own surface instead of a dot on a cinnabar fill; a switch that is on turns its knob into a hoa thị. Cards, dialogs and drawers have large eave corners (drawers on their free edge); popovers, menus, tooltips and toasts smaller ones. A card band ends in a row of fish-scale tiles and is 84px tall (was 72px). Alerts and dialogs are crowned by a roof line with curled tips: alerts get `margin-top: 6px` for it, dialogs 14px more top padding. The chosen tab sits on a roof line instead of a straight rule, and an empty state has a short one above its title. Progress bars are 14px tall (was 8px) with a row of roof tiles on the filled part and eave corners. Tables, page links, avatars (no longer round), kbd keys, skeletons and breadcrumb focus rings have eave corners; the gold rules of an inlay divider curl up at their outer ends. Spinners stay a ring and seals a square stamp. Forced colours drop the roof lines and tiles, and a card band is 72px there.
- React overlays and tabs (`dialog`, `drawer`, `popover`, `tooltip`, `dropdown-menu`, `tabs`, `toast`) are built on Base UI (`@base-ui/react`) instead of the `@radix-ui/*` packages, the primitives shadcn/ui now uses by default. Component names and `vui-*` classes stay; what changed:
  - `asChild` is gone: pass your element through `render` (`<DialogTrigger render={<Button>Xoá</Button>} />`). Content parts take Base UI's props (for example `initialFocus` / `finalFocus` instead of `onOpenAutoFocus` / `onCloseAutoFocus`; no `forceMount`).
  - `DialogContent` / `DrawerContent` no longer need `aria-describedby={undefined}` when there is no description.
  - `PopoverAnchor` is gone: pass `anchor` (an element or a ref) to `PopoverContent`.
  - `DropdownMenuItem` runs `onClick` instead of `onSelect`. Checkbox and radio items keep the menu open (`closeOnClick` to close it). `DropdownMenuLabel` is a plain `<div class="vui-menu-label">`.
  - `TooltipProvider` is optional and takes `delay` / `closeDelay` instead of `delayDuration` / `skipDelayDuration`. A tooltip's default delay is 600 ms (was 700).
  - `Toaster`: `toastLabel` is gone; `label` is the whole region name (default "Vùng thông báo (F6)", no `{hotkey}`); the hotkey is F6 instead of F8; new `limit` (default 3) hides older toasts until one closes.
  - `TabsList` still activates a tab on arrow keys (`activateOnFocus`, default `true`).
  - CSS state selectors follow Base UI: `[data-open]` / `[data-closed]` / `[data-starting-style]` / `[data-ending-style]` instead of `[data-state]`; the toast swipe uses `--toast-swipe-movement-x` instead of `--radix-toast-swipe-move-x`. Popover, menu and tooltip popups sit in a positioner `<div>` that carries the layer z-index.

### Added

- React components need React 19 or later, follow the Rules of React and work with React Compiler; the registry is linted with `eslint-plugin-react-hooks` (`bun run lint`, part of `bun run check`).
- Blocks: three ready-made screens, `@vui/sign-in`, `@vui/account-settings` and `@vui/member-list` (`registry:block`), built only from existing components and tokens. The Screens page shows each as plain HTML in both themes with the React install command; the AI skill has them in `references/blocks.md`.
- Mái đình tokens (theme-independent, `primitive.json` › `mai`): `--vui-mai-radius-xs` / `-sm` / `-md` / `-lg`, the masks `--vui-mai-hoathi`, `--vui-mai-tip-l`, `--vui-mai-tip-r`, `--vui-mai-roof` and `--vui-mai-scale`. Principles page: a section on the shape language.
- Tailwind: utilities for every token group Tailwind has a namespace for: `text-display-xl` … `text-label` (with line height), `font-regular` … `font-bold`, `rounded-sm` / `-md` / `-lg` / `-pill`, `shadow-sm` / `-md`, `h-control-sm` / `-md` / `-lg`. The Tailwind page lists the tokens without a namespace (space, duration, layer) and how to use them. Tested with Tailwind CSS 4.3.
- 25 components, each with CSS, a React version in the `@vui` registry and docs in Vietnamese and English:
  - Forms: Checkbox, RadioGroup, Select, Textarea, Slider, Fieldset.
  - Feedback: Alert, Toast, Progress, Spinner, Skeleton, EmptyState, Badge.
  - Overlays: Dialog, Drawer, Popover, Tooltip, DropdownMenu (native `<dialog>` and `popover` in plain HTML, Radix in React).
  - Navigation and data: Tabs, Accordion, Breadcrumb, Pagination, Table, Avatar, Kbd.
- The docs site serves `/llms.txt` (every English page with its summary) and `/llms-full.txt` (all English pages as Markdown, code included) for AI assistants, per llmstxt.org.
- `components.css`: tokens and components without the base element styles, for sites that already style `body`, links and headings.
- `.vui-sr-only` for text read only by screen readers.
- `accent.hover` token (`--vui-color-accent-hover`, Tailwind `bg-accent-hover`): the accent button now changes on hover.
- Inputs have read-only, disabled and browser-validation (`:user-invalid`) styles.
- `Checkbox` has an `error`; `RadioGroup` has `hint`, `error` and `aria-required`, and passes other props to its `<fieldset>`; `Slider` takes native `<input>` props and a `ref`; `Textarea` counts characters without being controlled.
- Docs examples can carry a short script: the plain-HTML slider and character count now work as shown.
- Layer tokens `--vui-layer-overlay` / `popover` / `tooltip` / `toast` (`primitive.json` › `layer`).
- `PopoverAnchor`, `PopoverTitle` and `PopoverText`; `PopoverContent` is named by its title unless it gets `aria-label`.
- `DropdownMenuRadioGroup` / `DropdownMenuRadioItem`, a real `DropdownMenuGroup`, and `keyshortcuts` on items (defaults to `shortcut`).
- `Tooltip` takes `className`, `ref`, `delayDuration` and the other content props; `DialogActions` and `DrawerFooter` take any `<div>` props.
- `Lotus` takes `label` (or `aria-label`): a named lotus is `role="img"` and stays in high-contrast mode. `Seal`, `Divider` and `ThemeToggle` take their element's props and `ref`.
- A Theme toggle docs page, with a plain-HTML button and script; a plain-HTML example for the lotus.
- `Alert` takes `live` and `toneLabel`; `Badge` takes `showZero`; `Toaster` takes `dir` (toasts swipe towards the end); `Spinner`, `Skeleton`, `EmptyState` and `Badge` take their element's props and `ref`.
- `Tabs` carries `vui-tabs`; `AccordionItem` takes `headingLevel` (a heading inside `<summary>`); `Breadcrumb`, `Pagination`, `Avatar` and `AvatarGroup` take their element's props and `ref`; `Table` takes `label` (when there is no caption) and `wrapProps`; `Avatar` takes `loading`.
- Plain-HTML tabs and table come with a short script in the docs: arrow keys, Home and End switch tabs; the table frame becomes focusable only while it scrolls.
- A test that component CSS stacks by layer tokens, never a loose `z-index` number.
- Contrast tests for body text on soft tints, alert icons and avatar initials on every hue; a test that component CSS holds no loose hex colour.

### Fixed

- React `Button` with `aria-disabled` (not only `loading`) ignores clicks and does not submit its form; it stays focusable.
- React `Pagination`: Previous and Next links carry `data-step`, so the arrow stays beside the word (it fell onto a second line); `linkAs` components receive it.
- Table: a `.vui-sr-only` label inside the table (an actions column header) no longer widens the page on phones; the scroll frame now holds it.
- Table: the scroll frame starts with `tabindex="0"` (the HTML example, and React `Table` until it has measured), so it is never a scroll region keyboard users cannot reach; the script drops it while the table fits.
- The docs site reads the package from the repo's `dist/`, so `bun run build` shows up in `site:dev` and `site:build` without reinstalling the site.
- Buttons no longer wrap their label onto two lines.
- Buttons, tags, inputs and switches grow with larger text instead of clipping it, follow the writing direction (right-to-left too), and keep their shape, error mark and off state in forced colours (Windows high contrast).
- Every button variant shows a pressed state; links styled as buttons can be turned off.
- Input errors are read out by screen readers when they appear, and `aria-describedby` / `aria-invalid` passed to `Input` are kept.
- The plain-HTML switch works without a script.
- `Checkbox` keeps `indeterminate` when the caller passes a `ref`; checkbox and radio hints are read as descriptions, not as part of the name; a checkbox error shows a message with a warning mark.
- `Select`, `Checkbox` and `RadioGroup` keep the caller's `aria-describedby` / `aria-invalid`. The select chevron follows the theme, the writing direction and forced colours; the placeholder is no longer in the list.
- The character count is read with the textarea instead of after every key, and warns only near the limit.
- The slider shows its focus ring in forced colours, fills from the right in right-to-left, has the same 20px thumb in every browser, and `Slider` no longer divides by zero when `max` equals `min`.
- Selects and checkboxes grow with larger text; the fieldset legend no longer floats.
- `Select` and `RadioGroup` work in server components.
- Native `<dialog>`, drawer and `popover` animate out as well as in, and the page behind a modal dialog or drawer no longer scrolls. Drawers slide out instead of only fading.
- Popovers, menus and tooltips opened inside a dialog or drawer show above it.
- Menu items show a focus ring (also in forced colours), icons and shortcuts are hidden from screen readers, and the menu, dialog, drawer and popover follow the writing direction.
- The plain-HTML tooltip shows on hover and keyboard focus, hides on Esc, and names its button with the same words.
- Tabs, accordion, breadcrumb, pagination, table, avatar and kbd follow the writing direction (logical properties); tabs and pagination grow with larger text instead of a fixed height.
- The tab bar shows a thin scrollbar instead of none, so more tabs are discoverable.
- Breadcrumb separators are no longer read out; links are underlined and have their own focus ring (also in `components.css`).
- Pagination links carry `rel="prev"` / `rel="next"` and their arrows are no longer read; `page` is kept within 1…`total`.
- The table frame is always named (caption, else `label`), is a Tab stop only while it overflows, and shows a focus ring; numbers align to the end in right-to-left; row headers (`th scope="row"`) read like cells.
- `AvatarGroup` no longer crashes with a single child; avatar photos have `width` / `height` and load lazily; initials scale with the circle instead of fixed pixel sizes.
- Alert, toast, progress, spinner, skeleton, empty state and badge follow the writing direction (logical properties); the toast region sits at the end corner and centres on phones without a physical offset.
- The toast region shows a focus ring when F8 moves focus to it, instead of none.
- `Toaster` names its region in Vietnamese (`label`, it was Radix's English default) and each announced toast (`toastLabel`).
- `toast()` never shares toasts between server requests, and closing a toast twice no longer starts two timers.
- With reduced motion, the progress bar without a value stops sweeping (it was only slower) and fills faintly instead.
- `Skeleton` sets the height of every line, not only single blocks; the empty-state art is hidden from screen readers; `Alert` uses `<p>` for plain-text content, like the HTML.
- `.vui-spinner-wrap` has styles (it was used by React without any).
- Divider, seal and lotus follow the writing direction (logical properties); seal type sizes come from tokens.
- `patterns.css` declares the layer order, so loading it before `vui.css` no longer puts base styles above components.
- The standalone `lotus.svg` takes its fallback colours from the tokens instead of fixed hex values.
- A lotus inside a light panel on a dark page now takes the light colour (it follows the nearest theme, not the page).

## 0.1.0 - 2026-12-17

First version.

- Tokens in W3C DTCG 2025.10: nine primitive hues with Vietnamese names (`ngoc`, `then`, `son`, `vang`, `lua`, `cham`, `sen`, `gach`, `bich`), each with 11 steps, and semantic tokens for Men ngọc (light) and Sơn mài (dark). High-contrast mode raises muted text and hairlines.
- `vui.css`: tokens, base and components (button, tag, input, switch, card, seal, divider, lotus) in `@layer vui.*`, with forced-colours and reduced-motion support.
- `tailwind.css` for Tailwind CSS v4, with every primitive hue and a `dark:` variant on `data-theme`.
- Seven motifs as CSS masks and SVG; a lotus seen from above (three rings of petals, stamens, seed pod) as the bold element, with a simple version for icons.
- React components as a shadcn registry.
- VS Code themes and six terminal themes generated from the tokens.
- Documentation site in Vietnamese and English (Astro Starlight).
- AI skill (`skills/vui`).
- Tests: contrast for every colour pair (WCAG 2.2 AA), red-green colour blindness separation of primary and danger, editor and terminal contrast, and axe checks on the docs in both themes.
