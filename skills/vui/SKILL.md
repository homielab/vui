---
name: vui
description: Design and build interfaces with Vietnam UI (vui), the HomieLab design system from Vietnamese celadon, lacquer and the lotus. Use whenever a project imports @homielab/vui, uses vui-* classes or --vui-* tokens, or the user asks for a Vietnam UI / VUI look, the Men ngọc or Sơn mài theme, the lotus or seal.
---

# Vietnam UI (vui)

Vietnam UI is a design system from Vietnamese nature, culture, architecture and symbols. Code name and slug: `vui`. Display name: **Vietnam UI**. Two themes from one set of tokens: **Men ngọc** (light, celadon) and **Sơn mài** (dark, black lacquer).

Read this file before designing or writing UI with it. For exact token values read `references/tokens.md`; for component markup read the pages of the components you need (below); for whole screens (sign in, account settings, a list, paying by bank transfer, a delivery address, an invoice) start from `references/blocks.md`; for an admin app, console or back office read `references/admin.md`; for the naming rules every component follows (classes, `data-*` variants, states, tones, focus, React props) read `references/conventions.md`.

## Look things up, do not guess

The package carries its own docs, for the installed version and offline. Without the package in the project yet, the same commands work through `npx` or `bunx`:

| Need | Command | MCP tool |
| --- | --- | --- |
| Which component fits | `npx @homielab/vui list`, `search date range` | `list_components`, `search_docs` |
| Markup, React usage and props of one | `npx @homielab/vui docs button dialog` | `get_docs` |
| A colour, space or radius | `npx @homielab/vui tokens danger` | `get_tokens` |
| An icon | `npx @homielab/vui icons delete` | `find_icons` |
| Is what I wrote right? | `npx @homielab/vui check src` | `check_code` |

No shell and no MCP server? Read `https://vui.homielab.com/en/components/<name>.md`; all pages: https://vui.homielab.com/llms.txt. `references/components.md` has every component in one file: search in it, do not read it whole.

## Apply it to an existing project

1. Look first: `package.json`, the main CSS file, Tailwind and its version, `components.json`, the UI components and themes already there.
2. Pick one way in, then set it up as in section 1:
   - React 19 with Tailwind v4, or a new React app: components from `@homielab/vui-react`, or from the `@vui` registry to edit their source.
   - An app already on shadcn/ui: `shadcn.css` recolours it at once; then swap in `@vui` components where their shape matters.
   - An admin app, new or on shadcn/ui: `@homielab/vui-admin` brings the frame, sign-in and tables (`references/admin.md`).
   - Vue, Svelte, Astro, plain HTML, older React: the CSS and the `vui-*` classes (https://vui.homielab.com/en/frameworks.md).
   - Native apps: the tokens (https://vui.homielab.com/en/native.md).
3. Add the fonts and the theme script, so both themes work before any screen changes.
4. Go screen by screen, shared parts first (layout, navigation, buttons, inputs): raw colours become semantic tokens (section 2), hand-made controls become Vietnam UI components.
5. Change the look only: keep features, routes, data, text and its language, unless asked.
6. Add the signature last (section 4), run the project's own build, lint and tests, then go through section 8.

## 1. Set up

Check what the project already has before adding anything.

- Package: `@homielab/vui` (`npm install @homielab/vui`).
- CSS: `@homielab/vui/vui.css` (tokens + base + components) and `@homielab/vui/patterns.css` (motifs). On a site with its own base styles (Starlight, Docusaurus, an existing app) use `@homielab/vui/components.css` instead: no element styles for body, links or headings.
- UI theme: `vui.css` carries the default, Mái đình (cinnabar on celadon). For Đầm sen (lotus-leaf green, flat buttons, leaf corners) import `@homielab/vui/core.css` and `@homielab/vui/themes/dam-sen.css` in place of `vui.css`, or the theme file in place of `tokens.css`; with shadcn/ui also `@homielab/vui/themes/dam-sen/shadcn.css`. Load one theme. Ask the user which one only if they mention themes; otherwise keep the default. Class and token names are the same in both, so never write a colour name into the code.
- Tailwind v4: in the main CSS file, in this order. The first line keeps Tailwind utilities above Vietnam UI:

  ```css
  @layer theme, base, vui, components, utilities;
  @import 'tailwindcss';
  @import '@homielab/vui/vui.css';
  @import '@homielab/vui/patterns.css';
  @import '@homielab/vui/tailwind.css';
  ```

- React 19: the same components come two ways and render the same `vui-*` markup. Keep the way the project already uses; otherwise take npm, unless the source has to be changed.
  - npm: `npm install @homielab/vui-react` at the version of `@homielab/vui`, then `import { Button } from '@homielab/vui-react'`. Where an example imports `@/components/ui/<name>`, use `@homielab/vui-react/<name>`; for `@/lib/locale` and `@/lib/vui`, `@homielab/vui-react/locale` and `/vui`; for the other `@/lib/<name>`, `@homielab/vui/<name>`.
  - Registry `@vui` (`npx shadcn add @vui/button`): copies the source into the project; ready-made screens come only this way. The project needs a `components.json` (`npx shadcn init` makes one) with the registry in it before the first `add`:

  ```json
  { "registries": { "@vui": { "url": "https://vui.homielab.com/r/{name}.json" } } }
  ```

  Their built-in words are Vietnamese; for an English app wrap it in `<VuiProvider locale='en'>` (from `@homielab/vui-react`, or `@/lib/locale` with the registry).
- Admin app: `npm install @homielab/vui-admin @homielab/vui-react @homielab/vui`, or copy the starter with `bunx degit homielab/vui/examples/admin my-app`; see `references/admin.md`.
- Existing shadcn/ui app: import `@homielab/vui/tokens.css` and `@homielab/vui/shadcn.css` in `app/globals.css` in place of shadcn's `:root` / `.dark` colour blocks (keep `@theme inline`); `.dark` switches to Sơn mài and OS dark alone is ignored.
- Components, by job; pick the plainest that fits:
  - Basics: Button, CopyButton (says that it copied; no toast needed), Icon (more than 500 interface icons named as in Lucide, `SearchIcon`, `Trash2Icon` from `@vui/icon`, or from the package `@homielab/vui-icons` in an app without vui; use them instead of another icon set), Swap (one button, two faces, `aria-pressed`; the name never changes), Tag (words), Badge (counts/dots), Card, Hover3D (a card that tilts toward the pointer with a gold glint; flat on touch and reduced motion), Stack (things laid one over the next, first on top), ScrollArea (thin token scrollbars, focusable only when overflowing), Resizable (panes with a draggable and keyboard-movable handle), Divider, Avatar (initial of the *given* name, the last word), Kbd, TextRotate (cycles words, pauses on focus/hover or with a stop button), Mockup (a browser, window, phone or code frame around real content; the bar is `aria-hidden`), ThemeToggle (switches light and dark; bronze-drum variant included).
  - Forms (validation, server actions, React Hook Form, TanStack Form: `docs forms`): Input, InputGroup (a unit, an icon or a button inside the frame), PasswordInput (show button, rules ticked as met), SearchInput (clear button, `onSearch` when typing pauses), TagsInput (words of one's own; from a known list use Combobox `multiple`), TimePicker (24 hours, reads `8h30`, `830`, `8:30 tối`), ColorPicker (a colour people give to their own things), RangeSlider (a span between two ends), NumberField (a number nudged by buttons or ↑ ↓; not for phone numbers or codes), CurrencyInput (an amount of đồng: `1.000.000 ₫` and the amount in words under it, read by screen readers; `docSoTienVND` from `vnd.ts`), PhoneInput / CccdInput (ID input: a phone number `0912 345 678` or `+84…`, a 12-digit CCCD in threes; grouped as typed, checked when left, read back under the field; `parsePhoneVN` / `parseCCCD` from `vn-id.ts`), Textarea, Select (native), Combobox (a long list you type to narrow; plain HTML is `<input list>` + `<datalist>`, React ignores Vietnamese marks), TreeSelect (things inside other things: departments, categories), TransferList (two lists, more than ten items), MentionInput (@ in a text; `mentionsIn` on sending), AddressSelect (two-level Vietnamese address: 34 provinces and 3,321 wards with official codes; searches without marks or by merged province names), Checkbox (saved with the form), RadioGroup (2 to 6 options), Switch (applies at once), Slider, Fieldset, Join (controls side by side as one block), ToggleGroup (segmented one choice as radios, or several with `aria-pressed`), OTP (one input drawn as boxes), File input (native, optional drop zone), Rating (radios as hoa thị; read-only `role="img"`), Calendar (month grid, optional lunar calendar; lunar dates only from `lunar.ts`), DatePicker (a typed `dd/mm/yyyy` date plus a Calendar in a popover, sends `yyyy-mm-dd`; plain HTML is `<input type="date" class="vui-input">`).
  - Feedback: Alert (stays), Toast (comes and goes, after an action), Progress (known amount), RadialProgress (a ring with the value inside, never turns), Meter (how full something is, with its level in words; not Progress), Spinner (under 2 s), Skeleton (known shape), Status (a state in words with a tile; not Badge), Indicator (fixes a Badge/Status/Tag on a corner or edge), Countdown (`role="timer"`, never `aria-live`), EmptyState.
  - Overlays: Dialog (decide now; to confirm what cannot be undone, `role="alertdialog"` / React `AlertDialog*` from `@vui/dialog`: no close on outside click, focus on the safe answer), Drawer (side or bottom sheet), Popover, Tooltip (a few words, never essential), DropdownMenu (actions), ContextMenu (actions on right-click or Shift+F10), Command (keyboard command palette with Vietnamese mark-free search), PreviewCard (hover/focus preview card for a link), Lightbox / ImageGallery (pictures over the whole window), Tour (shows a new person around, five steps at most, only when asked or once).
  - Navigation and data: Navbar (top bar; folds its links into a Drawer when narrow), Megamenu (multi-column menu panel opened from a Navbar button), NavMenu (sidebar of links, `aria-current="page"`, never `role="menu"`), Sidebar (the panel beside the page: head, NavMenu, foot; folds to a rail), Menubar (application menu bar: File, Edit, View with shortcuts and submenus), Dock (compact bottom navigation bar on mobile), FAB (floating action button, at most one), Link (`.vui-link`, always underlined), Tabs, Accordion (native details), Collapsible (one region that opens and closes under a button), Steps (progress only, `aria-current="step"`), Breadcrumb, Pagination, Table (in a focusable scrolling frame), DescriptionList (the facts of one thing), Toolbar (three or more small buttons on one thing, one Tab stop), QrCode (any text; for a bank transfer VietQR), Tree (nested list with keyboard arrow navigation and type-ahead), AnimatedNumber (a number that has just changed; never a count-up on load), Stat (`dl`; trend in words, colour only repeats it), BarChart / LineChart / DonutChart (one SVG on the chart tokens, no library; name, summary and data table built in), ScatterChart (two numbers for each thing), RadarChart (three to eight measures on one scale), Heatmap (one quantity over two things), Sparkline (a line the size of a word), EventCalendar (events by month or week, lunar dates), VietQR (a bank transfer QR code made in the browser, `vietQRPayload` + `qrCode` from `vietqr.ts`; always with the details in words under it), List (`ul`/`ol` rows; a whole row is one link or button), Timeline (`ol`, vertical or horizontal, `aria-current` for now), ChatBubble (a message; `data-side="end"` for your own, delivery state in words), Carousel (scroll-snap row, never on a timer; slides named "n of total"), Diff (two layers and a real range input), HoverGallery (one frame, pictures as radios; no script).
  - Signature: Seal, MeritCard (commemorative merit board card with seal and motif), LichBloc (tear-off wall calendar sheet with solar/lunar date, can chi and solar term), LiXi (the red envelope of Tết: a wish, a lotus or seal, optional amount and giver), CauDoi (two parallel lines on red paper, one word under another, read as two sentences), Lotus, Zodiac (the twelve con giáp as one-colour glyphs, `.vui-zodiac[data-animal]`; `LunarYear` writes "Canh Ngọ (1990)" in a `<time>`), Hoa giáp (the sixty-year can chi cycle as six columns: `.vui-hoa-giap` picture, `HoaGiapPicker` year picker on native radios), Aura (soft ambient halo behind a signature element), Motif, Mask (cuts a picture to eave corners, hoa thị, a row of tiles, circle or square), VnIcon (line icons from Vietnamese life: `<VnIcon name='non-la' />` or `@homielab/vui/icons/non-la.svg`; use them for Vietnamese things a general icon set lacks), VnFlag (the red flag with a yellow star to official 2:3 proportions, fixed colours).
- Vietnamese text helpers: `@homielab/vui/vi` (`@/lib/vi` from the registry; no React, no dependency). Use them instead of writing your own: `boDau` / `khongDau` / `timKhongDau(haystack, query)` for search without marks (đ included, NFC or NFD), `tenGoi`, `soSanhTen(a, b)` (sort by the given name, Vietnamese alphabet) and `chuDau(name, 1 | 2)` for names, `dinhDangNgay(date, 'so' | 'chu' | 'day-du' | 'gio')` ("21/12/2026", "Thứ Hai, 21 tháng 12"), `cachDay(date, now?)` ("5 phút trước", "hôm qua"), `dinhDangSo` ("1.234.567,5") and `tien` ("1.234.567 ₫").
- Overlays and tabs use native HTML (`<dialog>`, `popover`, `<details>`) in plain markup and Base UI in React, with the same classes.
- Fonts are not bundled, and nothing breaks without them (the system's fonts take over); add them with the project's package manager, or ask first when you may not install. Use Vietnam UI Sans (UI): `import '@homielab/vietnam-ui-sans/index.css'`, Vietnam UI Serif (headings): `import '@homielab/vietnam-ui-serif/display.css'`, and Vietnam UI Mono (code, optional): `import '@homielab/vietnam-ui-mono/index.css'`. Projects that already load Be Vietnam Pro, Alegreya or JetBrains Mono keep working: they are next in the font stacks. Set `--vui-font-family-sans` / `--vui-font-family-display` if the font variable names differ.
- Theme: `<html data-theme="light|dark">`. Add the no-flash init script in `<head>` (`THEME_INIT_SCRIPT` from `@vui/vui-lib`, storage key `vui-theme`) and `suppressHydrationWarning` on `<html>` in React frameworks. A region can carry its own `data-theme` (it paints its own background and text); Tailwind `dark:` skips a light region inside a dark one. Print is always light.

## 2. Use tokens, never raw colours

- Colours: semantic tokens only. CSS `var(--vui-color-bg-canvas)`; Tailwind `bg-canvas`, `bg-raised`, `bg-sunken` (page-level areas only), `bg-fill` (fills inside cards: chips, grouped rows, hover), `text-ink`, `text-ink-muted`, `border-line`, `border-line-strong`, `bg-primary`, `text-on-primary`, `hover:bg-primary-hover`, `bg-primary-soft`, `bg-accent`, `hover:bg-accent-hover`, `text-accent`, `text-success`, `text-info`, `text-highlight`, `text-danger` (+ `-soft`), `ring-focus`, `text-gold`, `text-snow`, `bg-scrim/40`.
- Primitive hues (`son-600`, `ngoc-100`…) only for illustration or when no semantic role fits; never for text, surfaces or states.
- No hex values in classes, `style`, or SVG attributes: they do not switch theme. In SVG drawn by code (d3), set colours with `.style('fill', 'var(--vui-…)')`, not `.attr`: SVG attributes do not resolve `var()`.
- Space: `--vui-space-1…8` (4px grid; Tailwind `p-(--vui-space-5)`, not `p-5`). Radius: `sm` 4, `md` 8 (controls), `lg` 16 (cards), `pill`, `seal` 3 (Tailwind `rounded-md`… use these, not `rounded-xl`). Control heights: `--vui-size-control-sm/md/lg` (32/40/48; Tailwind `h-control-md`). Type in Tailwind: `text-display-xl`, `text-display`, `text-title`, `text-heading`, `text-body-lg`, `text-body`, `text-small`, `text-label` (size with line height), `font-regular…bold`, `leading-tight/normal/relaxed`, `shadow-sm/md`. Duration and layers: `duration-(--vui-duration-fast)`, `z-(--vui-layer-popover)`.
- Never use `#fff` or `#000`; text on photos and coloured avatars uses `snow`, modal backdrops `scrim`.

## 3. Meaning of colour

| Role | Token | Use |
| --- | --- | --- |
| primary (đỏ son, cinnabar) | `primary-*` | the main action and brand; **one filled primary button per screen**; links |
| accent (vàng, gold) | `accent-*` | premium, precious, warnings |
| success (lúa, rice) | `success-*` | done, on, synced |
| info (chàm, indigo) | `info-*` | information; also `focus` |
| highlight (sen, lotus) | `highlight-*` | occasions (Tết, anniversaries); carries no state |
| danger (gạch, fired brick) | `danger-*` | errors and delete; deliberately not the brand red |
| gold (vàng thếp) | `gold` | inlay rules and the lotus only; never text or control borders on light |

State is never colour alone: pair it with words or an icon.

## 4. The signature: one bold element per screen

- **Lotus** (`Lotus`, `.vui-lotus`): a lotus seen from above. Large (500px+), bleeding off an edge, on landing or welcome screens only. Cinnabar in light, gold leaf in dark (automatic). Set `--vui-lotus-ground` to the background it sits on (default canvas). Secondary screens: a ~12% watermark at most. Phones (<640px): ~120% of the viewport width, anchored below the top bar; no control (language select, theme toggle, buttons) sits on it, or it gets its own raised, bordered surface. Under 200px use `simple` (`dist/lotus-icon.svg`). Never cropped into pieces or stretched.
- **Seal** (`Seal`, `.vui-seal`): the cinnabar seal (con triện). Small, repeated: logo, generation numbers, one key item. One or two short lines.
- **Gold inlay rules** (`.vui-divider` with `data-variant="inlay"`): frame section headings.
- **Eave corners** (`--vui-mai-radius-lg`): on the one large block of an area (a card, a dialog) and, built in, on the primary button. Small and utility parts have even corners (`--vui-radius-*`). Dialogs carry two rows of roof tiles by themselves; add none to menus, popovers or warnings.
- **Motifs** (`.vui-motif-*`): one per screen (plus `hoi-van` as a border at most), `pattern-quiet` 0.10 behind text, `pattern-bold` 0.35 as pure decoration, never behind paragraphs, tables or inputs. Pick by meaning: `mai-ngoi` home/family, `hoa-thi` covers/Tết, `song-nuoc` journeys, `hoa-sen` greetings/wellbeing, `may` welcome/empty, `hoi-van` borders, `tre` goals/habits, `trong-dong` about/history/holidays (`trong-dong-dai` as a band), `gach-bong` homes/food/cafés, `tho-cam` handmade/upland travel.

Everything else stays quiet: plain surfaces, generous space, one primary action.

## 5. Avoid

- a cream background with serif headline and clay-red accent (the light theme is celadon on purpose);
- blurred colour blobs, gradient washes, red-and-gold flag gradients, detailed dragons or phoenixes;
- rows of identical cards with the same shadow;
- an all-caps label above every heading; emoji as decoration;
- more than one lotus or one filled primary button per screen.

## 6. Vietnamese text and voice

- Vietnamese UI text ≥ 13px (`text-small`); 12px `text-label` only for counts and marks without diacritics. Body line height ≥ 1.5, headings ≥ 1.3; never clip text near a line with `overflow: hidden` (stacked marks Ặ, Ễ, Ở).
- No all-caps sentences; no negative letter spacing on body text.
- Inputs: never block `compositionstart`/`compositionend` (Telex, VNI).
- Copy: friendly, polite, short; address the user as “bạn”. Buttons start with a verb (“Lưu thay đổi”). Errors say what is wrong and how to fix it (“Năm sinh gồm 4 chữ số, ví dụ 1990.”). Proverbs only on welcome, empty and greeting screens.
- Page and section headings (h1, h2, 20px and up) use the display font (`font-display`); card headings (h3 and below) and UI text the sans.

## 7. Accessibility

- Text 4.5:1, control borders and focus 3:1: the tokens already pass in both themes; keep them in their roles (e.g. `text-muted` is fine on any bg, `gold` is not text).
- Keep the focus ring (`--vui-color-focus`); set `--vui-focus-gap` to the surface a control sits on when it is not the canvas.
- Icon-only buttons need `aria-label`; inputs need a visible `<label>`; errors use `aria-invalid` + `aria-describedby` (the CSS adds a warning mark).
- Touch targets ≥ 44px including padding.
- Timing and curves come from tokens: `--vui-duration-fast|normal|slow`, `--vui-ease-out` (in), `--vui-ease-in` (out), `--vui-ease-in-out` (moving). For your own content load `@homielab/vui/motion.css`: `vui-enter`, `vui-stagger` (on the parent), and on landing pages only `vui-reveal`, with `data-from="bottom|top|start|end|scale"`; no animation library, no endless loops, no particles or typewriter text (`docs motion`).
- Motion only answers user actions, except the lotus opening once on load; respect `prefers-reduced-motion` (the CSS does for VUI parts).

## 8. Before handing over

1. `npx @homielab/vui check <files>` reports nothing: no wrong class, token, variant or import, no raw colours. No primitive hues for text, surfaces or states.
2. Look at every screen in both themes (`data-theme="light"` and `"dark"`).
3. One bold element and at most one filled primary button per screen.
4. Vietnamese text with marks renders without clipping.
5. Keyboard: every control reachable, focus visible.
