# Vietnam UI components

Each component is CSS classes in `@homielab/vui/vui.css`; the React versions (`@homielab/vui-react`, or `npx shadcn add @vui/<name>` to copy the source) render the same markup. Use React in a React 19 project; otherwise use the markup. The examples import from the registry's copies: with the package, `@/components/ui/<name>` is `@homielab/vui-react/<name>`.

Shapes follow Mái đình (the communal-house roof), built into the classes: eave corners (large top-left and bottom-right) on large blocks (`--vui-mai-radius-lg`: cards, dialogs, drawers, calendar sheets), the primary button and the FAB (`--vui-mai-radius-md`), even corners (`--vui-radius-xs|sm|md`) on everything else, a beam under buttons and a thicker bottom edge on inputs and selects, a hoa thị for the chosen radio and a switch that is on (checkboxes keep the tick); the chosen tab has a straight cinnabar rule, card bands end in fish-scale tiles, dialogs have two rows of them along the top (alert dialogs and the command palette stay plain), and progress bars fill with a row of roof tiles. Don't override `border-radius` on components with a plain value: it removes the signature. For your own elements: `var(--vui-mai-radius-lg)` on the one large block of an area, `var(--vui-radius-md)` or `-sm` on the rest; eave corners everywhere stop being an accent.

## Button

```html
<button class="vui-btn" data-variant="primary" type="button">Lưu thay đổi</button>
<button class="vui-btn" data-variant="secondary" type="button">Xem trước</button>
<button class="vui-btn" data-variant="quiet" type="button">Bỏ qua</button>
<button class="vui-btn" data-variant="accent" type="button">Nâng cấp</button>
<button class="vui-btn" data-variant="danger" data-size="sm" type="button">Xoá thành viên</button>
<button class="vui-btn" data-variant="secondary" data-icon type="button" aria-label="Thêm">…svg…</button>
```

```tsx
<Button>Lưu thay đổi</Button>
<Button variant='danger' size='sm'>Xoá</Button>
<Button variant='secondary' icon={<Plus />} aria-label='Thêm' />
<Button loading>Đang lưu</Button>
<Link href='/x' {...buttonProps({ variant: 'quiet' })}>Xem</Link>
```

Variants: `primary` (once per screen), `secondary`, `quiet`, `accent`, `danger` (outlined, behind a confirmation). Sizes `md` 40px, `sm` 32px (`data-size="sm"`), `lg` 48px (`data-size="lg"`; touch screens, sign-in pages, a hero); `data-icon` makes it square. Busy: `aria-busy="true" aria-disabled="true"` with `<span class="vui-spinner" data-size="sm" aria-hidden="true"></span>` inside (not `disabled`: the button keeps focus; ignore its clicks; React `loading` does both, and a React `Button` with `aria-disabled` ignores clicks too). A link that is off: no `href`, `role="link" aria-disabled="true"`.

## Tag

```html
<span class="vui-tag" data-tone="success">Đã đồng bộ</span>
```

Tones: none (neutral), `primary`, `accent`, `success`, `info`, `highlight`, `danger`. React: `<Tag tone='success'>`.

## Input

```html
<div class="vui-field">
  <label class="vui-label" for="ten">Họ và tên <span class="vui-required" aria-hidden="true">*</span></label>
  <input class="vui-input" id="ten" type="text" name="ten" autocomplete="name" required aria-describedby="ten-hint" />
  <div class="vui-hint" id="ten-hint">Tên hiển thị trong cây gia phả.</div>
</div>

<div class="vui-field" data-invalid>
  <label class="vui-label" for="nam">Năm sinh</label>
  <input class="vui-input" id="nam" type="text" name="nam" inputmode="numeric" aria-invalid="true" aria-describedby="nam-hint" />
  <div class="vui-hint" id="nam-hint">Năm sinh gồm 4 chữ số, ví dụ 1990.</div>
</div>
```

`textarea.vui-input` for long text. Large controls for touch screens and sign-in pages: `data-size="lg"` on the control itself (`.vui-input`, `.vui-select`: 48px, 17px text; `.vui-checkbox`, `.vui-radio`: 24px; `.vui-switch`: 52 × 28px), React `size='lg'` (so the native `size` attribute of Input and Select is not accepted). Always set `type` and, for the user's own details, `autocomplete`. An error inserted by script gets `role="alert"`. React: `<Input label='Năm sinh' required error='…' />` (`className` goes on the input, `fieldClassName` on the wrapper).

## Switch

```html
<label class="vui-switch-label"><input class="vui-switch" type="checkbox" role="switch" checked /> Tự động cập nhật</label>
```

For settings that apply at once. A native checkbox: the state is `checked`, Space toggles it, a form gets `name=on` only while it is on. React: `<Switch label='…' defaultChecked name='auto' onCheckedChange={…} />` (`className` on the input, `fieldClassName` on the outermost element; `hint` and `error` as on Checkbox).

## Card

```html
<article class="vui-card">
  <div class="vui-card-band" data-tone="info"><div class="vui-motif vui-motif-song-nuoc" aria-hidden="true"></div></div>
  <div class="vui-card-body">
    <h3 class="vui-card-title">Sông nước</h3>
    <p class="vui-card-text">…</p>
  </div>
</article>
```

Band optional; `data-tone`: none (primary), `accent`, `success`, `info`, `highlight`. One motif across a list; the motif needs `patterns.css` (without it the band stays plain). The band ends in a row of fish-scale tiles edged in its tone (84px tall). React: `<Card title='…' motif='song-nuoc' tone='info' headingLevel={2}>`.

## Seal

```html
<span class="vui-seal" role="img" aria-label="Đời thứ 3"><span>3</span></span>
<span class="vui-seal" data-size="lg"><span><span>Gia</span><span>Phả</span></span></span>
```

Sizes `data-size="sm"` 32, default 44, `data-size="lg"` 64. Its text is read like any text; a number alone gets `role="img" aria-label="Đời thứ 3"`; when text beside it says the same, `aria-hidden="true"`. React: `<Seal size='lg'>{['Gia', 'Phả']}</Seal>`, `<Seal label='Đời thứ 3'>3</Seal>`, `<Seal decorative>2</Seal>`. Shape: it stays a square stamp (con triện), slightly tilted; like the lotus it is an accent, not a frame.

## Merit card

Phiếu bé ngoan: the kindergarten merit card (title, flower, the child's name in script, a line of praise). Always light paper; type scales with its width (cqi); prints in colour.

```html
<article class="vui-merit" data-tone="sen" aria-label="Phiếu Bé Ngoan: Vũ Minh Ngọc">
  <div class="vui-merit-sheet">
    <p class="vui-merit-title">Phiếu Bé Ngoan</p>
    <svg class="vui-merit-flower" viewBox="0 0 100 110" aria-hidden="true" focusable="false"><!-- a flower from merit-flowers.ts --></svg>
    <p class="vui-merit-name">Vũ Minh Ngọc</p>
    <p class="vui-merit-note">Chúc mừng bé ngoan nhất tuần 6</p>
  </div>
</article>
```

Flowers: `be-ngoan` (smiling rainbow flower), `cuc`, `huong-duong`, `sen`. Tone: gold (default) or `data-tone="sen"`; own colours via `--vui-merit-tone` (3:1 on the paper), `--vui-merit-frame`, `--vui-merit-ray`. Fonts are not bundled: load Oswald 700, Great Vibes 400 and Nunito 700 (Fontsource, Vietnamese + Latin subsets) or override `--vui-merit-font-title` / `-name` / `-note`. React: `<MeritCard name='Vũ Minh Ngọc' note='Chúc mừng bé ngoan nhất tuần 6' flower='sen' tone='sen' />`.

## Lì xì and câu đối

The red envelope of Tết and the pair of lines hung at the door. Red paper and gold in both themes; sizes follow the width (cqi).

```html
<article class="vui-li-xi" aria-label="Bao lì xì: Chúc mừng năm mới">
  <div class="vui-li-xi-paper">
    <div class="vui-li-xi-mark"><span class="vui-seal" data-size="lg" aria-hidden="true"><span><span>Tết</span></span></span></div>
    <p class="vui-li-xi-greeting">Chúc mừng năm mới</p>
    <p class="vui-li-xi-amount">100.000 ₫</p>
    <p class="vui-li-xi-from">Bà ngoại</p>
  </div>
</article>
<div class="vui-cau-doi" role="group" aria-label="Câu đối Tết">
  <p class="vui-cau-doi-top">Cung chúc tân xuân</p>
  <p class="vui-cau-doi-line">Thịt mỡ, dưa hành, câu đối đỏ</p>
  <p class="vui-cau-doi-line">Cây nêu, tràng pháo, bánh chưng xanh</p>
</div>
```

React: `<LiXi greeting='Hay ăn chóng lớn' amount={100000} from='Bà ngoại' mark='seal' seal={['Đinh', 'Mùi']} />` (`mark='lotus'` by default), `<CauDoi lines={[first, second]} top='Cung chúc tân xuân' rightFirst />`.

- Never split a line of a câu đối into one element per word: it stays one sentence in one `<p>`, and the CSS sets one word per row.
- The two lines have the same number of words, matching word for word; the first ends on a sharp tone (sắc, hỏi, ngã, nặng), the second on a level one (ngang, huyền).
- For greetings and occasions. A payment or a price does not belong on an envelope.

## Lịch bloc

One sheet of the tear-off wall calendar: a day with its lunar date. Sizes follow the sheet's width (cqi, at most 15rem); both themes.

```html
<div class="vui-lich-bloc" data-red>
  <div class="vui-lich-bloc-sheet" role="img" aria-label="Thứ Ba, 17 tháng 2, 2026, Tết Nguyên đán, mùng 1 tháng Giêng (đủ) năm Bính Ngọ, Ngày Nhâm Tuất, Tháng Canh Dần">
    <div class="vui-lich-bloc-head"><span>Tháng 2</span><span>2026</span></div>
    <div class="vui-lich-bloc-day">17</div>
    <div class="vui-lich-bloc-weekday">Thứ Ba</div>
    <div class="vui-lich-bloc-holiday">Tết Nguyên đán</div>
    <div class="vui-lich-bloc-lunar">
      <div class="vui-lich-bloc-lunar-day"><span class="vui-lich-bloc-lunar-number">1</span><span class="vui-lich-bloc-lunar-month">Tháng Giêng (đủ)</span></div>
      <ul class="vui-lich-bloc-canchi"><li>Ngày Nhâm Tuất</li><li>Tháng Canh Dần</li><li>Năm Bính Ngọ</li></ul>
    </div>
    <!-- only on the day a solar term begins: <div class="vui-lich-bloc-term">Tiết Vũ thủy</div> -->
  </div>
</div>
```

React (`npx shadcn add @vui/lich-bloc`): `<LichBloc date={new Date(2026, 1, 17)} />`, `<LichBloc defaultDate={day} navigation onDateChange={setDay} />`; `holidays` (`true` by default = Vietnam's, or `{ date, name }[]`, or `false`), `locale` (`'vi'`, else English words), `labels`.

- Never type the lunar day, can chi or solar term by hand: compute them with `lunar.ts` (`toLunar`, `dayName`, `lunarMonthCanChi`, `lunarMonthDays`, `lunarYearName`, `solarTermOn`), or render `LichBloc` to markup.
- The sheet is one image: its `aria-label` holds the solar date, the holiday, the lunar date, the can chi names and the solar term. The words inside are not read again.
- `data-red` (Sunday or holiday) prints the day in cinnabar; the weekday line and the holiday's name carry the meaning, not the colour.
- A leap month says "nhuận" and takes the can chi of the month it repeats. `(đủ)` = 30 days, `(thiếu)` = 29.
- No lucky hours (giờ hoàng đạo), no good or bad days: do not add them, they cannot be checked.
- `navigation` adds previous / today / next buttons in `.vui-lich-bloc-nav`; the new day is announced, and nothing moves with reduced motion.

## Divider

```html
<hr class="vui-divider" />
<div class="vui-divider" data-variant="inlay">
  <span class="vui-seal" aria-hidden="true"><span>1</span></span>
  <h2>Đời thứ 1</h2>
</div>
```

`<hr>` is announced as a separator: for decoration only, use a border. React: `<Divider />`, `<Divider variant='inlay'><Seal decorative>1</Seal><h2>Đời thứ 1</h2></Divider>`. The gold inlay rules curl up at their outer ends (đầu đao), like half a roof line on each side; forced colours show plain hairlines.

## Lotus

React: `<Lotus animate className='absolute -right-48 top-1/2 w-[640px] -translate-y-1/2' />`, `<Lotus simple className='size-12' />` for icons, `label='…'` when it is a logo. Plain: inline `dist/lotus.svg` (or `lotus-icon.svg`) with class `vui-lotus` and `aria-hidden="true"` (as a logo: `role="img" aria-label="…"`, kept in high contrast) (add `vui-lotus-bloom` to animate once, `vui-lotus-son` to stay cinnabar in dark); it reads `--vui-lotus-ink` and `--vui-lotus-ground`. As `<img>` it is cinnabar on men ngọc.

## Vietnam flag

```html
<svg class="vui-vn-flag" viewBox="0 0 30 20" role="img" aria-label="Cờ Việt Nam"><rect width="30" height="20" fill="#da251d"/><path d="M15 4L16.347 8.146H20.706L17.18 10.708L18.527 14.854L15 12.292L11.473 14.854L12.82 10.708L9.294 8.146H13.653Z" fill="#ff0"/></svg>
```

The flag as the 2013 Constitution (Art. 13) and TCVN 2242:1977 draw it: 2:3, five-pointed yellow star centred, tips 1/5 of the length from the centre, one tip up. Colours `#da251d` / `#ff0` are fixed, not tokens, in both themes and in high contrast; never reshape it (no Mái đình corners, tilt, border or gradient), never put it on cinnabar. Default 1.5em wide; resize with `inline-size`. Beside text that names the language or `+84`: `aria-hidden="true"`. React: `<VnFlag size={48} />` (`label` default 'Cờ Việt Nam'), `<Button variant='secondary'><VnFlag decorative /> Tiếng Việt</Button>`. Use it for a language picker or a country code, never as a decorative red-and-gold theme.

## Interface icons

```html
<!-- the content of @homielab/vui/icons/ui/search.svg, inline, plus the class -->
<svg class="vui-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="…"/></svg>
```

`a-arrow-down`, `a-arrow-up`, `a-large-small`, `activity`, `alarm-clock`, `align-center`, `align-justify`, `align-left`, `align-right`, `anchor`, `aperture`, `app-window`, `apple`, `archive-restore`, `archive`, `arrow-down-az`, `arrow-down-left`, `arrow-down-right`, `arrow-down-up`, `arrow-down-wide-narrow`, `arrow-down`, `arrow-left-right`, `arrow-left`, `arrow-right`, `arrow-up-down`, `arrow-up-left`, `arrow-up-narrow-wide`, `arrow-up-right`, `arrow-up`, `at-sign`, `award`, `baby`, `backpack`, `badge-check`, `ban`, `bandage`, `banknote`, `barcode`, `battery-charging`, `battery-low`, `battery`, `bed`, `beer`, `bell-off`, `bell-plus`, `bell-ring`, `bell`, `bike`, `binary`, `bird`, `bitcoin`, `bluetooth`, `bold`, `book-open-text`, `book-open`, `book-plus`, `book`, `bookmark-check`, `bookmark-plus`, `bookmark`, `bot`, `braces`, `brain-circuit`, `brain`, `briefcase`, `bug`, `building-2`, `bus`, `cake`, `calculator`, `calendar-check`, `calendar-clock`, `calendar-days`, `calendar-heart`, `calendar-minus`, `calendar-plus`, `calendar-range`, `calendar-sync`, `calendar-x`, `calendar`, `camera-off`, `camera`, `captions`, `car-front`, `car`, `carrot`, `cat`, `chart-area`, `chart-bar`, `chart-column`, `chart-line`, `chart-no-axes-column`, `chart-pie`, `check-check`, `check`, `chevron-down`, `chevron-left`, `chevron-right`, `chevron-up`, `chevrons-down-up`, `chevrons-down`, `chevrons-left`, `chevrons-right`, `chevrons-up-down`, `chevrons-up`, `circle-alert`, `circle-arrow-down`, `circle-arrow-left`, `circle-arrow-right`, `circle-arrow-up`, `circle-check`, `circle-dollar-sign`, `circle-dot`, `circle-minus`, `circle-pause`, `circle-play`, `circle-plus`, `circle-question-mark`, `circle-slash`, `circle-stop`, `circle-user`, `circle-x`, `circle`, `clapperboard`, `clipboard-check`, `clipboard-copy`, `clipboard-list`, `clipboard-paste`, `clipboard-pen`, `clipboard`, `clock`, `cloud-alert`, `cloud-check`, `cloud-download`, `cloud-drizzle`, `cloud-fog`, `cloud-lightning`, `cloud-moon-rain`, `cloud-moon`, `cloud-off`, `cloud-rain`, `cloud-snow`, `cloud-sun-rain`, `cloud-sun`, `cloud-upload`, `cloud`, `code`, `coffee`, `coins`, `columns-2`, `columns-3`, `combine`, `command`, `compass`, `contact`, `cookie`, `copy-check`, `copy-plus`, `copy`, `copyright`, `corner-down-left`, `cpu`, `credit-card`, `crop`, `crown`, `database-backup`, `database`, `dices`, `dna`, `dog`, `door-open`, `download`, `droplet`, `dumbbell`, `egg`, `ellipsis-vertical`, `ellipsis`, `eraser`, `external-link`, `eye-off`, `eye`, `factory`, `fast-forward`, `file-archive`, `file-audio`, `file-check`, `file-code`, `file-down`, `file-image`, `file-input`, `file-json`, `file-lock`, `file-pen-line`, `file-plus`, `file-question`, `file-spreadsheet`, `file-text`, `file-up`, `file-x`, `file`, `files`, `film`, `fingerprint`, `fish`, `flag-off`, `flag`, `flame`, `flask-conical`, `flower`, `folder-down`, `folder-git-2`, `folder-input`, `folder-kanban`, `folder-open`, `folder-plus`, `folder-tree`, `folder-up`, `folder`, `footprints`, `fuel`, `funnel`, `gamepad-2`, `gauge`, `gift`, `git-branch`, `git-commit`, `git-merge`, `git-pull-request`, `glasses`, `globe`, `graduation-cap`, `grip-vertical`, `hammer`, `hand-coins`, `hand-heart`, `hand`, `handshake`, `hard-drive-download`, `hard-drive-upload`, `hard-drive`, `hash`, `heading`, `headphones`, `headset`, `heart-handshake`, `heart-pulse`, `heart`, `highlighter`, `history`, `hospital`, `hourglass`, `house`, `ice-cream-cone`, `id-card`, `image-off`, `image-plus`, `image-up`, `image`, `images`, `import`, `inbox`, `indent-decrease`, `indent-increase`, `infinity`, `info`, `italic`, `key-round`, `key`, `keyboard`, `landmark`, `languages`, `laptop`, `layers`, `layout-dashboard`, `layout-grid`, `layout-template`, `leaf`, `library-big`, `library`, `lightbulb`, `link-2`, `link`, `list-checks`, `list-music`, `list-ordered`, `list-plus`, `list-todo`, `list-tree`, `list-video`, `list`, `loader-circle`, `locate-fixed`, `lock-open`, `lock`, `log-in`, `log-out`, `luggage`, `mail-check`, `mail-open`, `mail`, `map-pin-minus`, `map-pin-off`, `map-pin-plus`, `map-pin`, `map-pinned`, `map`, `maximize-2`, `medal`, `megaphone`, `menu`, `message-circle-heart`, `message-circle`, `message-square-plus`, `message-square-quote`, `message-square-text`, `message-square-warning`, `message-square`, `messages-square`, `mic-off`, `mic`, `microscope`, `minimize-2`, `minus`, `monitor-pause`, `monitor-smartphone`, `monitor-x`, `monitor`, `moon-star`, `moon`, `mountain`, `mouse-pointer-click`, `mouse`, `move`, `music`, `navigation`, `network`, `newspaper`, `notebook-pen`, `octagon-x`, `package-open`, `package-plus`, `package-x`, `package`, `paintbrush`, `palette`, `panel-left`, `panel-right`, `paperclip`, `party-popper`, `pause`, `paw-print`, `pen-line`, `pencil`, `percent`, `phone-incoming`, `phone-outgoing`, `phone`, `piggy-bank`, `pill-bottle`, `pill`, `pin-off`, `pin`, `pipette`, `pizza`, `plane`, `play`, `plug`, `plus`, `podcast`, `power`, `presentation`, `printer`, `puzzle`, `qr-code`, `quote`, `rabbit`, `radio`, `receipt`, `redo`, `refresh-cw`, `repeat-1`, `repeat`, `reply`, `rewind`, `rocket`, `rotate-ccw`, `rotate-cw`, `route`, `rows-3`, `rss`, `ruler`, `save`, `scale`, `scaling`, `scan-line`, `scan-qr-code`, `scan-search`, `scan`, `school`, `scissors`, `scroll-text`, `search-x`, `search`, `send`, `server-cog`, `server`, `settings-2`, `settings`, `shapes`, `share-2`, `share`, `shield-alert`, `shield-ban`, `shield-check`, `shield-x`, `shield`, `ship`, `shirt`, `shopping-bag`, `shopping-basket`, `shopping-cart`, `shuffle`, `sigma`, `signal`, `siren`, `skip-back`, `skip-forward`, `sliders-horizontal`, `smartphone`, `smile`, `snowflake`, `sofa`, `sparkles`, `speech`, `sprout`, `square-check`, `square-code`, `square-plus`, `square-split-horizontal`, `square-terminal`, `square`, `star`, `stethoscope`, `sticky-note`, `store`, `strikethrough`, `sun`, `sunrise`, `sunset`, `syringe`, `table-2`, `tablet`, `tag`, `tags`, `target`, `terminal`, `test-tube`, `thermometer`, `thumbs-down`, `thumbs-up`, `ticket-percent`, `ticket`, `timer`, `toggle-left`, `toggle-right`, `train-front`, `trash-2`, `tree-palm`, `tree-pine`, `trending-down`, `trending-up`, `triangle-alert`, `trophy`, `truck`, `turtle`, `tv`, `type`, `umbrella`, `underline`, `undo-2`, `undo`, `unplug`, `upload`, `user-check`, `user-cog`, `user-minus`, `user-plus`, `user-x`, `user`, `users`, `utensils`, `video-off`, `video`, `volume-1`, `volume-2`, `volume-x`, `wallet`, `wand-sparkles`, `watch`, `waves`, `webcam`, `webhook`, `wifi-off`, `wifi`, `wind`, `wine`, `workflow`, `wrench`, `x`, `zap`, `zoom-in`, `zoom-out`.

Use these instead of another icon set. Names follow Lucide. `currentColor`, 1.25em by default, stroke 1.5 (1.75 at 16px). Beside words: `aria-hidden="true"`; in an icon-only button the `aria-label` goes on the button. React: one component per icon, `import { SearchIcon, Trash2Icon } from '@/components/ui/icons'`, `<SearchIcon size={16} />`, `label` → `role="img"`; `createIcon(name, d)` from `@/components/ui/icon` for one of your own; install `@vui/icon`. Without the rest of vui, or to replace `lucide-react`: `bun add @homielab/vui-icons`, same names with and without `Icon` (`import { Search, Trash2 } from '@homielab/vui-icons'`), 24px by default, no CSS. It has the Vietnamese life icons too: `NonLa`, `BatPho`, `ChuaMotCot`.

## Vietnamese life icons

```html
<!-- the content of @homielab/vui/icons/non-la.svg, inline, plus the class -->
<svg class="vui-vn-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="…"/></svg>
```

`am-tra`, `banh-chung`, `banh-mi`, `bat-pho`, `ca-phe-phin`, `cau-tre`, `chua-mot-cot`, `co-viet-nam`, `cong-lang`, `den-long`, `den-ong-sao`, `ganh-hang-rong`, `ghe`, `gieng-lang`, `hoa-dao`, `hoa-mai`, `li-xi`, `mai-dinh`, `mam-ngu-qua`, `non-la`, `phao-giay`, `quat-giay`, `ruong-bac-thang`, `xe-may`, `xich-lo`.

One stroke width, `currentColor`, no colours of their own; 1.25em by default, never under 16px. Inline the SVG so it follows the text colour (in an `<img>` it stays black, also in the dark theme). Beside words that say the same it is decoration (`aria-hidden="true"`); on its own: `role="img"` and `aria-label`. React: `<VnIcon name='bat-pho' />` (`size={24}`, `label='Phở'` → `role="img"`), `VN_ICONS` lists the names, `VnIconName` types them; install `@vui/vn-icon`. For arrows, menus and other interface actions use the interface icons above.

## Zodiac

The twelve con giáp as one-colour glyphs, and a lunar year in a line of text. Vietnam's twelve: Sửu is the buffalo, Mão the cat (not the rabbit), Mùi the goat.

```html
<span class="vui-zodiac" data-animal="meo" role="img" aria-label="Mão (Mèo)"></span>
<time class="vui-lunar-year" datetime="1990"><span class="vui-zodiac" data-animal="ngua" aria-hidden="true"></span>Canh Ngọ (1990)</time>
```

React: `<ZodiacIcon year={2026} />` (or `animal='meo'`; `size='sm' | 'lg'`, `label`, `decorative`), `<LunarYear year={1990} icon />`, `<LunarYear date={{ year: 1990, month: 1, day: 20 }} />` → "Kỷ Tỵ (1989)". Both read `lunar.ts` (`zodiac`, `lunarYearName`, `lunarYearOf`); install `@vui/zodiac`.

- `data-animal`: `chuot`, `trau`, `ho`, `meo`, `rong`, `ran`, `ngua`, `de`, `khi`, `ga`, `cho`, `lon` (Tý to Hợi).
- The shapes are in `@homielab/vui/patterns.css` (with the motifs), not in `vui.css`; without it a glyph paints nothing.
- The glyph is a mask filled with `currentColor`: it takes the text's colour and size (1.25em; `data-size="sm"` 1em, `"lg"` 3rem). One colour only, and not under 16px.
- Beside words that name the animal it is decoration (`aria-hidden="true"`); alone it needs `role="img"` and `aria-label`.
- A lunar year turns at Tết, not on 1 January: get it with `lunarYearOf(date)`, never from the solar year of a birthday. `datetime` holds the year's number.


## Hoa giáp

The sixty-year cycle of can chi year names (lục thập hoa giáp) as six columns of ten, read down each column: a picture, or a year picker. One name returns every 60 years (Mậu Dần: 1938, 1998), so a picker always shows the number too.

```html
<ol class="vui-hoa-giap">
  <li class="vui-hoa-giap-year"><span>Giáp</span> <span>Tý</span></li> … <li class="vui-hoa-giap-year" aria-current="true"><span>Bính</span> <span>Ngọ</span></li> …
</ol>

<fieldset class="vui-fieldset">
  <legend class="vui-legend" id="nam-ten">Năm sinh</legend>
  <div class="vui-hoa-giap-header">
    <button class="vui-btn" data-variant="quiet" data-size="sm" data-icon type="submit" name="hoi" value="1924" aria-label="60 năm trước"><span aria-hidden="true">‹</span></button>
    <div class="vui-hoa-giap-range" id="nam-hoi">1984 – 2043</div>
    <button class="vui-btn" data-variant="quiet" data-size="sm" data-icon type="submit" name="hoi" value="2044" aria-label="60 năm sau"><span aria-hidden="true">›</span></button>
  </div>
  <div class="vui-hoa-giap" role="radiogroup" aria-labelledby="nam-ten nam-hoi">
    <label class="vui-hoa-giap-year"><input type="radio" name="nam" value="1984"><span>Giáp</span> <span>Tý</span> <small>1984</small></label> …
  </div>
</fieldset>
```

React: `<HoaGiapPicker legend='Năm sinh' name='nam' value={year} onValueChange={setYear} min={1900} max={2100} today={2026} />` (`defaultValue`, `required`, `hint`, `error`, `labels`), `<HoaGiap current={2026} />` (names only), `<HoaGiap year={1990} current={1990} icons />` (the cycle 1984 – 2043, numbered, with zodiac glyphs). `hoaGiapStart(1990)` → 1984; `hoaGiapYears(year)` → the sixty years. Install `@vui/hoa-giap`.

- Always exactly 60 cells, starting at a Giáp Tý year (year ≡ 4 mod 60: 1924, 1984, 2044), in year order; the grid flows down the columns by itself.
- Plain HTML: native radios give arrow keys and form submission with no script; the two header buttons submit for another cycle. React adds Left / Right (ten years), Page Up / Down (sixty), Home / End, and Up / Down across cycles.
- Years are lunar years (they turn at Tết): from a date use `lunarYearOf(date)`.
- The animal over a name: `<span class="vui-hoa-giap-icon"><span class="vui-zodiac" data-animal="chuot" aria-hidden="true"></span></span>` first in the cell (needs `patterns.css`).
- A year outside the allowed span: `disabled` on its radio. This year: `aria-current="true"` on the cell.

## Motif

```html
<div class="vui-motif vui-motif-hoa-thi" data-strength="quiet" aria-hidden="true"
     style="color: var(--vui-color-gold)"></div>
```

React: `<Motif name='hoa-sen' strength='quiet' className='absolute inset-0 text-highlight' />`. Names: `mai-ngoi`, `hoa-thi`, `song-nuoc`, `hoa-sen`, `may`, `hoi-van`, `tre`, `trong-dong`, `trong-dong-dai`, `gach-bong`, `tho-cam`. Needs `@homielab/vui/patterns.css` (not in `vui.css`); without it the area stays plain, silently. `data-strength`: `quiet` (0.10) behind text, `bold` (0.35).

## Theme toggle

React: `<ThemeToggle />` (Vietnamese names by default; `toDarkLabel` / `toLightLabel` to change them; `variant='trong-dong'` draws the fourteen-ray sun of the Ngọc Lũ drum that grows into a full moon with a halo when dark: then the button is a toggle with `aria-pressed` (pressed = dark) and one fixed name, `label`, default "Giao diện tối"; plain HTML: `<svg class="vui-theme-toggle-sky">` with `.vui-theme-toggle-rays`, `-disc`, `-halo`, moved by the button's `aria-pressed`, still under reduced motion; `className` is merged, `<button>` props and `ref` pass through). The name says what a press does; no `title` repeating it. Plain HTML: a `class="vui-btn" data-variant="secondary" data-size="sm" data-icon` button with `aria-label`, whose script toggles `<html data-theme>`, saves `localStorage['vui-theme']` and updates the label (docs › Theme toggle). Helpers from `vui-lib`: `THEME_INIT_SCRIPT`, `getTheme()`, `setTheme('light' | 'dark' | 'system')`, `followSystemTheme()`, `buttonProps()`, `cx()`.

## Checkbox

A yes/no choice, saved with the form.

```html
<label class="vui-check"><input class="vui-checkbox" type="checkbox" checked> <span>Remind me of memorial days</span></label>
<div class="vui-check-item">
  <label class="vui-check"><input class="vui-checkbox" type="checkbox" aria-describedby="lunar-hint"> <span>Show lunar years</span></label>
  <div class="vui-check-hint" id="lunar-hint">Next to the solar year in the family tree.</div>
</div>
<div class="vui-check-item" data-invalid>
  <label class="vui-check"><input class="vui-checkbox" type="checkbox" required aria-invalid="true" aria-describedby="agree-error"> <span>I have read the family rules</span></label>
  <div class="vui-hint" id="agree-error">Tick this box to send your request to join.</div>
</div>
<label class="vui-check"><input class="vui-checkbox" type="checkbox" disabled> <span>Sync with Google Calendar (coming soon)</span></label>
```

- Use it when the choice takes effect on Save. If it applies at once, use Switch.
- The label is words, clickable, and says what happens when checked. Avoid negatives ("Don't send…").
- `indeterminate` is for a "select all" box when only some are selected.
- A second line or an error goes outside the `<label>`, in `.vui-check-item`, linked with `aria-describedby`. Errors: `data-invalid` on the item, `aria-invalid="true"` on the box, `role="alert"` when a script inserts the message.
- React: `className` and `ref` go to the `<input>`, `fieldClassName` to the outermost element; `error` replaces `hint`.

React (`npx shadcn add @vui/checkbox`):

```tsx
import { Checkbox } from '@/components/ui/checkbox'

<Checkbox label='Show lunar years' hint='Next to the solar year.' name='lunar' />
<Checkbox label='Select all' indeterminate checked={false} onChange={toggleAll} />
```

## Radio group

One choice out of a few, under one question.

```html
<fieldset class="vui-fieldset" role="radiogroup" aria-labelledby="cal-legend">
  <legend class="vui-legend" id="cal-legend">Show dates in</legend>
  <label class="vui-check"><input class="vui-radio" type="radio" name="cal" value="solar" checked> <span>Solar calendar</span></label>
  <label class="vui-check"><input class="vui-radio" type="radio" name="cal" value="lunar"> <span>Lunar calendar</span></label>
  <label class="vui-check"><input class="vui-radio" type="radio" name="cal" value="both"> <span>Both</span></label>
</fieldset>
```

- Two to about six options, all visible at once. More than that, use Select.
- Always a `fieldset` with a `legend` asking the question.
- Preselect the most sensible option unless the choice needs thought.
- A hint or error for the group: a `.vui-hint` at the end of the `fieldset`, linked with `aria-describedby` on the `fieldset` (errors: `data-invalid` + `aria-invalid="true"`). Required: `required` on each radio, `aria-required="true"` on the `fieldset`.
- React: `hint`, `error`, `required`; `value` + `onValueChange` or `defaultValue`; `onChange` gets the native event of the radio that was picked; other props go to the `<fieldset>`.

React (`npx shadcn add @vui/radio-group`):

```tsx
import { RadioGroup } from '@/components/ui/radio-group'

<RadioGroup
  legend='Show dates in'
  name='calendar'
  defaultValue='solar'
  options={[
    { value: 'solar', label: 'Solar calendar' },
    { value: 'lunar', label: 'Lunar calendar' },
    { value: 'both', label: 'Both' }
  ]}
/>
```

## Select

Pick one from a long list, with the browser's own select.

```html
<div class="vui-field" style="width:100%;max-width:280px">
  <label class="vui-label" for="prov">Home province</label>
  <div class="vui-select-wrap">
    <select class="vui-select" id="prov">
      <option value="" disabled hidden>Choose a province</option>
      <option selected>Phú Thọ</option>
      <option>Hà Nội</option>
      <option>Huế</option>
    </select>
  </div>
</div>
<div class="vui-field" data-invalid style="width:100%;max-width:280px">
  <label class="vui-label" for="gen">Generation</label>
  <div class="vui-select-wrap"><select class="vui-select" id="gen" aria-invalid="true" aria-describedby="gen-hint"><option value="" disabled hidden selected>Choose a generation</option><option>1st</option><option>2nd</option></select></div>
  <div class="vui-hint" id="gen-hint">Pick a generation to place the person in the tree.</div>
</div>
```

- A native `<select>`: phones open the system picker; keyboards and screen readers work out of the box.
- Wrap it in `.vui-select-wrap` for a chevron in the theme's colour; without the wrap the select keeps the browser's arrow.
- The first line is a prompt (`placeholder`): `disabled hidden`.
- Fewer than about six options: use a Radio group so all are visible.

React (`npx shadcn add @vui/select`):

```tsx
import { Select } from '@/components/ui/select'

<Select label='Home province' placeholder='Choose a province' name='province' required>
  <option>Phú Thọ</option>
  <option>Hà Nội</option>
</Select>
```

## Textarea

A multi-line box: notes, a biography, a message.

```html
<div class="vui-field" style="width:100%">
  <label class="vui-label" for="bio">Biography</label>
  <textarea class="vui-input" id="bio" maxlength="500" aria-describedby="bio-hint bio-count">He opened the first school in the village.</textarea>
  <div class="vui-field-foot"><div class="vui-hint" id="bio-hint">A few lines about their life.</div><span class="vui-field-count" id="bio-count">42 / 500</span></div>
  <span class="vui-sr-only" role="status"></span>
</div>
```

- At least 96px tall; people can resize it vertically.
- With a character limit, show the count (`showCount` with `maxLength`) rather than cutting text silently. When your form checks the length itself, `maxCount={500}` counts without stopping the typing. `Input` takes the same props.
- Hints and errors work like Input.
- Plain HTML: a script updates `.vui-field-count` on `input` and writes "12 characters left" into the `role="status"` element only near the limit (never on every key). The React `Textarea` does both, controlled or not; `remainingLabel` overrides the Vietnamese default.

React (`npx shadcn add @vui/textarea`):

```tsx
import { Textarea } from '@/components/ui/textarea'

<Textarea label='Biography' name='bio' maxLength={500} showCount />
```

## Slider

A value along a range, when the feel matters more than the exact number.

```html
<div class="vui-field" style="width:100%;max-width:320px">
  <div class="vui-slider-head"><label class="vui-label" for="size">Text size</label><output class="vui-slider-value" for="size">110%</output></div>
  <input class="vui-slider" id="size" type="range" min="80" max="150" value="110" style="--vui-slider-fill:43%">
</div>
```

- Always show the current value next to the label (`<output>`).
- When the exact number matters (age, birth year), use Input.
- `--vui-slider-fill` (0%–100%) paints the filled part in Chrome and Safari; in plain HTML a script sets it and the `<output>` on `input`: `slider.style.setProperty('--vui-slider-fill', ((value - min) / (max - min)) * 100 + '%')`. The React component does it, passes native `<input>` props through, takes `hint` / `error` like Input and goes back to `defaultValue` on a form reset.

React (`npx shadcn add @vui/slider`):

```tsx
import { Slider } from '@/components/ui/slider'

<Slider label='Text size' min={80} max={150} defaultValue={110} format={(v) => `${v}%`} />
```

## Fieldset

Groups related fields under one heading.

```html
<fieldset class="vui-fieldset">
  <legend class="vui-legend">Remind me before a memorial day</legend>
  <label class="vui-check"><input class="vui-checkbox" type="checkbox" checked> <span>1 week</span></label>
  <label class="vui-check"><input class="vui-checkbox" type="checkbox" checked> <span>1 day</span></label>
  <label class="vui-check"><input class="vui-checkbox" type="checkbox"> <span>That morning</span></label>
</fieldset>
```

- Checkboxes that answer one question, or a part of a long form (Personal details, Contact).
- Screen readers read the `legend` before each field in the group: keep it short.

React (`npx shadcn add @vui/fieldset`):

```tsx
import { Checkbox } from '@/components/ui/checkbox'
import { Fieldset } from '@/components/ui/fieldset'

<Fieldset legend='Remind me before a memorial day'>
  <Checkbox label='1 week' name='remind' value='7' defaultChecked />
  <Checkbox label='1 day' name='remind' value='1' defaultChecked />
</Fieldset>
```

- `hint` is a note for the whole group; `error` replaces it (danger colour, warning mark, `role='alert'`); both are linked with `aria-describedby`. Plain HTML: `data-invalid` on the `<fieldset>`, a `.vui-hint` as its last child, `aria-describedby` pointing at it.
- Validation messages: React `Input`, `Textarea`, `Select`, `NumberField`, `Checkbox` and `RadioGroup` replace the browser's bubble with an in-field Vietnamese message (English under `lang="en"`, overridden by `error`) using `thongBaoLoi` from `@vui/vi`.

## Join

Buttons, inputs and selects side by side as one block: only the two ends keep their round corners, neighbours share one border.

```html
<div class="vui-join" role="group" aria-label="Search the family tree">
  <input class="vui-input" type="search" aria-label="Name to find">
  <div class="vui-select-wrap"><select class="vui-select" aria-label="Branch"><option>Every branch</option><option>Eldest branch</option></select></div>
  <button class="vui-btn" data-variant="primary" type="button">Search</button>
</div>
```

- Put VUI controls straight inside (`.vui-btn`, `.vui-input`, `.vui-select-wrap`); their classes stay. Inputs and selects take the room left.
- `data-orientation="vertical"` stacks them. The focused or hovered control sits on top (`--vui-layer-raised`), so its ring is never covered.
- Buttons that belong together: `role="group"` + `aria-label`. One primary button per block.

React (`npx shadcn add @vui/join`):

```tsx
import { Join } from '@/components/ui/join'

<Join role='group' aria-label='Search the family tree'>
  <Input label='Name to find' type='search' />
  <Button>Search</Button>
</Join>
```

- `orientation`: `'horizontal'` (default) or `'vertical'`; `render` swaps the `<div>`.

## Toggle group

A joined row of on / off buttons: one choice (a segmented filter) or several. Two to five short choices; more → RadioGroup or Select; switching panels → Tabs.

```html
<!-- One choice: radios sharing a name, so arrow keys move and pick, and the form sends the value -->
<div class="vui-join vui-toggle-group" role="radiogroup" aria-label="Filter by generation">
  <label class="vui-toggle"><input type="radio" name="gen" value="all" checked> All</label>
  <label class="vui-toggle"><input type="radio" name="gen" value="gen-1-3"> Gen 1–3</label>
</div>
<!-- Several: buttons with aria-pressed; a click flips it -->
<div class="vui-join vui-toggle-group" role="group" aria-label="Show on the family tree">
  <button class="vui-toggle" type="button" aria-pressed="true">Death anniversary</button>
  <button class="vui-toggle" type="button" aria-pressed="false">Year of birth</button>
</div>
```

- The pressed item is cinnabar (`primary-on` on `primary-default`). `data-size="sm"` for 32px items, `data-orientation="vertical"` to stack.
- The radio covers its label, see-through: clicks, touch, screen readers and arrow keys reach the real radio. Don't change a button's words when it flips.

React (`npx shadcn add @vui/toggle-group`), on Base UI ToggleGroup (aria-pressed; arrows move, Space / Enter press):

```tsx
import { Toggle, ToggleGroup } from '@/components/ui/toggle-group'

<ToggleGroup aria-label='Filter by generation' defaultValue={['all']}>
  <Toggle value='all'>All</Toggle>
  <Toggle value='gen-1-3'>Gen 1–3</Toggle>
</ToggleGroup>
<ToggleGroup multiple aria-label='Show on the family tree' value={shown} onValueChange={setShown}>…</ToggleGroup>
```

- `value` / `defaultValue` are arrays. `size`: `'md'` | `'sm'`; `orientation`. Need form submission and arrows that pick → the HTML radio version.

## OTP

A one-time code of 4 to 8 characters, drawn as a row of boxes. One real input, so paste, SMS autofill and screen readers all see one field.

```html
<div class="vui-field">
  <label class="vui-label" for="code">Verification code</label>
  <div class="vui-otp">
    <input class="vui-otp-input" id="code" type="text" inputmode="numeric" autocomplete="one-time-code" pattern="[0-9]{6}" aria-describedby="code-hint">
    <span class="vui-otp-cells" aria-hidden="true"><span></span><span></span><span></span><span></span><span></span><span></span></span>
  </div>
  <div class="vui-hint" id="code-hint">The 6 digits just sent to your phone.</div>
</div>
```

- As many `<span>`s in `.vui-otp-cells` as characters in the code (`pattern`). No `maxlength`: it cuts a pasted `123 456`; on `input`, keep the characters `pattern` allows and the length with a line of script (digits: `input.value = input.value.replace(/[^0-9]/g, '').slice(0, 6)`; the docs page has one that reads `pattern`). Letters too → drop `inputmode`, change `pattern`.
- Errors: `data-invalid` on `.vui-field` or `aria-invalid="true"`. `data-size="sm"` for small boxes. Never one input per character.

React (`npx shadcn add @vui/otp`):

```tsx
import { OtpInput } from '@/components/ui/otp'

<OtpInput label='Verification code' hint='The 6 digits just sent to your phone.' onComplete={verify} />
```

- `length` (default 6), `mode`: `'numeric'` | `'alphanumeric'`, `size`, `error`, `onComplete(code)`; spaces and dashes in a pasted code are removed.

## File input

The native file input with its button drawn like a secondary Button, and an optional drop zone around it.

```html
<div class="vui-field">
  <label class="vui-label" for="records">Family records</label>
  <div class="vui-dropzone">
    <p class="vui-dropzone-text">Drag photos and scans here, or</p>
    <input class="vui-file" type="file" id="records" multiple accept="image/*,application/pdf" aria-describedby="records-hint">
  </div>
  <div class="vui-hint" id="records-hint">Images or PDF, up to 20 MB each.</div>
</div>
```

- `.vui-file` alone is enough; `data-size="sm"`, `disabled`, `aria-invalid="true"` work as on Input. Say the accepted types and size in the hint.
- The drop zone wraps the real input. Dropping anywhere on it needs a short script: on `dragover` set `data-dragging` (and `preventDefault`), on `drop` copy `dataTransfer.files` to `input.files` and dispatch `change`.

React (`npx shadcn add @vui/file-input`):

```tsx
import { FileInput } from '@/components/ui/file-input'

<FileInput label='Family records' multiple dropzone='Drag photos and scans here, or' onChange={upload} />
```

- `dropzone` (its words) turns the drop zone on and wires the script above. `size`, `hint`, `error`; other props go to the `<input>`.

## Rating

A score from 1 to 5 as radios drawn as hoa thị flowers (not stars), and a read-only display.

```html
<fieldset class="vui-fieldset">
  <legend class="vui-legend">How was the feast?</legend>
  <div class="vui-rating">
    <label class="vui-rating-item"><input type="radio" name="feast" value="1"><span class="vui-sr-only">1 of 5</span></label>
    <!-- … 2 to 5 -->
  </div>
</fieldset>
<span class="vui-rating" data-size="sm" role="img" aria-label="Rated 3 out of 5">
  <span class="vui-rating-item" data-on></span><span class="vui-rating-item" data-on></span><span class="vui-rating-item" data-on></span><span class="vui-rating-item"></span><span class="vui-rating-item"></span>
</span>
```

- Real radios: arrow keys pick, the form sends the number, no script. Every item has hidden words for its score.
- Counted flowers are solid gold, the rest outlined: shape, not only colour. Read-only: `role="img"` + `aria-label` in words, `data-on` on counted items.

React (`npx shadcn add @vui/rating`):

```tsx
import { Rating, RatingDisplay } from '@/components/ui/rating'

<Rating legend='How was the feast?' name='feast' defaultValue={4} itemLabel={(v, max) => `${v} of ${max}`} />
<RatingDisplay value={3} size='sm' label='Rated 3 out of 5' />
```

- `max`, `value` / `defaultValue` / `onValueChange` (numbers), `onChange` (the native event of the radio that was picked), `required`, `size`, `hint`, `error`. Default spoken words are Vietnamese, English under `VuiProvider`; pass `itemLabel` / `label` for other languages.

## Calendar

A month grid to pick a day or a range (APG date grid), weeks from Monday, with an optional Vietnamese lunar calendar (solar day large, lunar day small beneath, the 1st and 15th marked).

```html
<div class="vui-calendar" data-lunar>
  <div class="vui-calendar-header">
    <div class="vui-calendar-title" id="tet-title">February 2026<span class="vui-calendar-subtitle">Lunar month 12 Ất Tỵ – month 1 Bính Ngọ</span></div>
  </div>
  <table class="vui-calendar-grid" role="grid" aria-labelledby="tet-title">
    <thead><tr><th scope="col" abbr="Monday">Mon</th><!-- … to Sunday --></tr></thead>
    <tbody>
      <tr><td></td><!-- … --><td aria-selected="true"><button class="vui-calendar-day" type="button" tabindex="0" aria-label="Tuesday, February 17, 2026, lunar day 1, month 1" data-lunar-day="1">17<span class="vui-calendar-lunar" aria-hidden="true">1/1</span></button></td><!-- … --></tr>
    </tbody>
  </table>
</div>
```

- One day button has `tabindex="0"`, the rest `-1`; arrows, Home / End move it (a short script in plain HTML). The label says the full date and the lunar date.
- `aria-selected` on the cell; ranges add `data-range="start|middle|end"` and `aria-multiselectable` on the table; today `aria-current="date"`; unpickable `aria-disabled="true"` (still focusable).
- Plain HTML renders one month per page; switching months in place, ranges, min / max → React. Never compute lunar dates by hand: use `lunar.ts` (UTC+7; Vietnam's Tết differs from China's in some years).

React (`npx shadcn add @vui/calendar`, brings `@vui/lunar`):

```tsx
import { Calendar } from '@/components/ui/calendar'

<Calendar lunar value={day} onValueChange={setDay} />
<Calendar mode='range' locale='en' value={range} onValueChange={setRange} min={new Date()} />
```

- `mode` `'single'` | `'range'` (`{ start, end }`), `locale` `'vi'` | `'en'`, `lunar`, `min`, `max`, `isDateDisabled`, `defaultMonth` or controlled `month` + `onMonthChange`, `weekStartsOn` (1 = Monday, the default), `labels` (every button name and lunar phrase, one by one; `locale='en'` gives the English set). Dates are compared by day, so `value={new Date()}` marks today. PageUp / PageDown change month, with Shift the year.
- `holidays`: `true` marks Vietnam's holidays (solar 1/1, 30/4, 1/5, 2/9…, lunar Tết, Giỗ Tổ Hùng Vương, Trung thu…, Giao thừa), or your own `{ date, name }[]` (death anniversaries). A marked button has `data-holiday`, its names in the `aria-label` after the date, and the month's list follows the table as `<ul class="vui-calendar-holidays" aria-label="…"><li><span class="vui-calendar-holiday-date">26/4</span> Giỗ Tổ Hùng Vương</li></ul>`.
- `@/lib/lunar`: `toLunar({ year, month, day })` → `{ year, month, day, leap }`, `fromLunar` (`null` for a day that does not exist, such as the 30th of a 29-day month), `lunarYearName(2026)` → "Bính Ngọ", `lunarMonthName`, `holidays(year)` → `{ id, date, name, en, lunar, dayOff }[]` (never hard-code a lunar holiday's solar date: it moves every year); `zodiac(lunarYear)` → `{ chi, animal, en }` (Vietnamese animals: Sửu Trâu, Mão Mèo, Hợi Lợn), `lunarYearOf(date)` (turns at Tết: someone born 20/1/1990 is 1989, Kỷ Tỵ), `tuoiMu(birth, today)`, `nextAnniversary(deathLunarDate, from)` (death anniversary: leap month → ordinary month, 30th of a 29-day month → 29th). No fortune telling (mệnh, nạp âm).

## Date picker

A date typed by hand (day first: `dd/mm/yyyy`) or picked from a Calendar in a popover; the form gets `yyyy-mm-dd`. Without a script, use the browser's own field in the Input frame:

```html
<div class="vui-field">
  <label class="vui-label" for="birth">Date of birth</label>
  <input class="vui-input" type="date" id="birth" name="birth" min="1900-01-01">
</div>
```

With a script or React, the frame holds the typed date and the button that opens the calendar:

```html
<div class="vui-field">
  <label class="vui-label" for="meeting">Clan meeting</label>
  <div class="vui-date-picker">
    <input class="vui-date-picker-input" id="meeting" inputmode="numeric" autocomplete="off" placeholder="dd/mm/yyyy" aria-describedby="meeting-hint">
    <button class="vui-date-picker-clear" type="button" aria-label="Clear the date"><!-- × icon --></button>
    <button class="vui-date-picker-trigger" type="button" aria-label="Open the calendar" popovertarget="meeting-popup">
      <span class="vui-date-picker-icon" aria-hidden="true"></span>
    </button>
  </div>
  <input type="hidden" name="meeting" value="2026-02-17">
  <div class="vui-hint" id="meeting-hint">Type dd/mm/yyyy or open the calendar.</div>
</div>
<div class="vui-popover vui-date-picker-popup" id="meeting-popup" popover aria-label="Choose a date">
  <div class="vui-calendar"><!-- see Calendar --></div>
</div>
```

- The native field shows the browser's date order and calendar (no theme, no lunar calendar, no range); the frame needs a script to join the input, the hidden input and the calendar → use React for real forms.
- A date that can't be read or is outside min / max: `aria-invalid="true"` on the input, `data-invalid` on `.vui-field`, a message in `.vui-hint` with `role="alert"`. Never correct the date silently.
- Opening the calendar focuses the chosen day (else today); Esc and picking a day close it and return focus to the input.
- A range: two `.vui-date-picker-input` with `<span class="vui-date-picker-separator">–</span>` between, the frame `role="group"` + `aria-labelledby`, each input an `aria-label`.
- No time of day; put a `type="time"` field next to it.

React (`npx shadcn add @vui/date-picker`, brings `@vui/calendar` and `@vui/popover`):

```tsx
import { DatePicker } from '@/components/ui/date-picker'

<DatePicker label='Clan meeting' name='meeting' lunar value={day} onValueChange={setDay} />
<DatePicker mode='range' label='Home visit' startName='from' endName='to' min={new Date()} />
```

- `locale` `'vi'` (default, `dd/mm/yyyy`) or another (`'en'`: `mm/dd/yyyy`, English words). Also reads `17/2/2026`, `17-02-2026`, `17022026`, a pasted `2026-02-17`; the value is taken on blur or Enter.
- `value` / `defaultValue` / `onValueChange(Date | null)`; `mode='range'` uses `{ start, end }`. `name` (or `startName` / `endName`) sends `yyyy-mm-dd`. A wrong date sets `aria-invalid`, shows a message and blocks the form.
- `min`, `max`, `isDateDisabled`, `lunar`, `required`, `disabled`, `readOnly`, `placeholder`; `label`, `hint`, `error`; `labels={{ open, clear, calendar, start, end, invalid, tooEarly, tooLate, unavailable, startMissing }}`; `className` on the input, `fieldClassName` on the wrapper.
- Exported helpers: `parseDate(text, locale)`, `formatDate(date, locale)`, `toISODate(date)`, `datePattern(locale)`.

## Number field

A number input with a decrease and an increase button in one frame. For numbers people nudge (a quantity); phone numbers, years and codes take Input with `inputmode="numeric"`.

```html
<div class="vui-field">
  <label class="vui-label" for="tables">Tables</label>
  <div class="vui-number">
    <button class="vui-number-step" type="button" tabindex="-1" aria-label="One table fewer" hidden><!-- minus svg --></button>
    <input class="vui-number-input" id="tables" type="number" name="tables" min="1" max="40" value="12">
    <button class="vui-number-step" type="button" tabindex="-1" aria-label="One more table" hidden><!-- plus svg --></button>
  </div>
</div>
```

- The buttons start `hidden`; a short script un-hides them, calls `input.stepDown()` / `stepUp()` (then dispatches `input`) and disables each at `min` / `max`. While they show, the browser's own arrows are hidden. No script → the plain browser number input.
- Buttons are `tabindex="-1"` with an `aria-label`; ↑ ↓ on the input do the same. Error: `aria-invalid="true"` on the input, `data-invalid` on `.vui-field`.
- Thousands separators (`1.250.000`) → React.

React (`npx shadcn add @vui/number-field`, on Base UI NumberField):

```tsx
import { NumberField } from '@/components/ui/number-field'

<NumberField label='Tables' name='tables' defaultValue={12} min={1} max={40} />
<NumberField label='Gift' defaultValue={1250000} step={50000} format={{ style: 'currency', currency: 'VND' }} />
```

- `locale` defaults to `'vi-VN'` (`1.250,5`); `format` takes `Intl.NumberFormat` options. `min`, `max`, `step`, `largeStep`; holding a button repeats.
- `size='lg'` (HTML: `data-size="lg"` on `.vui-number`): 48px tall, 17px text, 48px buttons. `label`, `hint`, `error`; `value` / `defaultValue` / `onValueChange(number | null)`; `labels={{ decrement, increment }}` (Vietnamese by default, English under `VuiProvider`); `className` on the input, `fieldClassName` on the wrapper.

## Currency input

An amount of Vietnamese đồng: digits grouped with dots as you type (`1.000.000 ₫`) and, under the field, the same amount in words on a dotted line, as a bank form asks for the amount "bằng số" and "bằng chữ". For money people type (a transfer, a payment, a donation); an amount people nudge up and down takes Number field.

```html
<div class="vui-field">
  <label class="vui-label" for="amount">Amount</label>
  <div class="vui-currency">
    <input class="vui-currency-input" id="amount" inputmode="numeric" autocomplete="transaction-amount"
      value="1.000.000" aria-describedby="amount-words">
    <span class="vui-currency-unit" aria-hidden="true">₫</span>
  </div>
  <div class="vui-currency-words" id="amount-words">Một triệu đồng</div>
</div>
```

- The words are the input's description (`aria-describedby`): screen readers read them after the amount. `₫` is `aria-hidden`, so without words put the currency in the label.
- A script groups the digits, keeps the caret after the same digit, and writes the words with `docSoTienVND` from `vnd.ts` (`npx shadcn add @vui/vnd`). Send the plain number to the server (a hidden input), not the dotted text.
- `data-size="lg"` on `.vui-currency`; error: `aria-invalid="true"` on the input, `data-invalid` on `.vui-field`.
- `vnd.ts`: `docSoTienVND(n, { linh: 'lẻ' })` → "Một trăm lẻ năm đồng" (default "linh"; mốt, lăm, tư, nghìn / triệu / tỷ, a group after another read in full: 1005 → "Một nghìn không trăm linh năm đồng"); a number up to `Number.MAX_SAFE_INTEGER` or any bigint; negative or fractional throws `RangeError`. `formatVND(n)` → `1.000.000 ₫`, `parseVND(text)` → whole đồng or null: `1.000.000,50 ₫` → 1000001, `-5.000` → -5000, `1,5 triệu` / `1tr5` → 1500000, `500k`, `2 tỷ`.

React (`npx shadcn add @vui/currency-input`):

```tsx
import { CurrencyInput } from '@/components/ui/currency-input'

<CurrencyInput label='Số tiền' name='amount' defaultValue={1000000} hint='Tối đa 500.000.000 ₫ mỗi lần' />
```

- `value` / `defaultValue` / `onValueChange(number | null)` in whole đồng; `max` (default 15 digits: extra digits are not taken); `name` sends the plain number; `words` changes the words (`(n) => ReactNode`) or hides them (`false`); `unit` (default `₫`); `size`, `label`, `hint`, `error`, `fieldClassName`.

## ID input

A Vietnamese phone number or a citizen ID (căn cước công dân, CCCD) number: grouped with spaces as you type, checked when the field is left, and what the number says read back in small type under the field (a slip shows at once). Nothing is sent anywhere. A code from an SMS takes OTP; an amount of money takes Currency input.

```html
<div class="vui-field">
  <label class="vui-label" for="phone">Số điện thoại</label>
  <div class="vui-id">
    <span class="vui-id-plate" aria-hidden="true"><svg viewBox="0 0 24 24">…handset…</svg></span>
    <input class="vui-id-input" id="phone" type="tel" inputmode="tel" autocomplete="tel"
      value="0912 345 678" aria-describedby="phone-readback">
  </div>
  <div class="vui-id-readback" id="phone-readback">Di động · +84 912 345 678</div>
</div>
```

- Phone: `type="tel" inputmode="tel" autocomplete="tel"`. CCCD: `type="text" inputmode="numeric" autocomplete="off"`, the plate holds an ID card icon.
- The read-back is the input's description (`aria-describedby`) and stays empty (hidden) until the number is whole and valid. Error only after the field is left: `aria-invalid="true"` on the input, `data-invalid` on `.vui-field`, the message in `.vui-hint` (also in `aria-describedby`).
- Send the plain number to the server (a hidden input): `0912345678`, `001090012345`.
- `data-size="lg"` on `.vui-id`.
- `vn-id.ts` (`npx shadcn add @vui/vn-id`): `parsePhoneVN(text)` → `{ national: '0912345678', international: '+84912345678', kind: 'mobile' | 'landline' }` or null; it takes `0…`, `+84…`, `+84 (0)…`, `0084…`, `84…`, with spaces, dots, dashes, brackets; mobile = 10 digits from 03 / 05 / 07 / 08 / 09, landline = 11 from 02. `formatPhoneVN(text)` → `0912 345 678`, `024 3825 1234`, `0236 382 1234`, `+84 912 345 678` (also half typed). `parseCCCD(text)` → `{ digits, provinceCode, province, sex: 'nam' | 'nữ', birthYear }` or null: 12 digits, a province code in use (the 63 codes, the province as it was before the 2025 merger), sex-and-century digit 0–3, birth year not in the future. `formatCCCD(text)` → `001 090 012 345`.

React (`npx shadcn add @vui/id-input`):

```tsx
import { CccdInput, PhoneInput } from '@/components/ui/id-input'

<PhoneInput label='Số điện thoại' name='phone' required />
<CccdInput label='Số căn cước công dân' name='cccd' readback={false} />
```

`value` / `defaultValue` (text), `onValueChange(text, number | null)`, `name` (hidden input with the plain number), `readback` (function or false), `invalidMessage`, `hint`, `error` (replaces the built-in check), `size`.

## Combobox

Type to narrow a long list, then choose from it. Under about seven options use Select or RadioGroup.

```html
<div class="vui-field">
  <label class="vui-label" for="province">Home province</label>
  <div class="vui-combobox">
    <input class="vui-combobox-input" id="province" name="province" list="provinces" autocomplete="off">
    <span class="vui-combobox-icon" aria-hidden="true"></span>
  </div>
  <datalist id="provinces"><option value="Hà Nội"></option><option value="Đà Nẵng"></option></datalist>
</div>
```

- Plain HTML is the browser's `<datalist>`: the browser draws the list (not themed), matching keeps Vietnamese marks ("ha noi" does not find "Hà Nội"), free text is allowed, no multiple / loading / empty state. A real form → React.
- Error: `aria-invalid="true"` on the input, `data-invalid` on `.vui-field`.

React (`npx shadcn add @vui/combobox`, on Base UI Combobox, APG combobox keys):

```tsx
import { Combobox } from '@/components/ui/combobox'

const provinces = [{ value: 'HN', label: 'Hà Nội' }, { value: 'DN', label: 'Đà Nẵng' }]

<Combobox label='Home province' name='province' items={provinces} />
<Combobox label='Where the family lives' items={provinces} multiple />
<Combobox label='Province' items={results} loading={isLoading} onInputValueChange={search} error={error} />
```

- `items`: `{ value, label, disabled? }[]`; `value` / `defaultValue` / `onValueChange` take an item or `null` (an array with `multiple`, shown as Tags with remove buttons). The form gets the item's `value`.
- Matching ignores case and Vietnamese marks (`foldVietnamese`, exported; the same as `khongDau` of `vi.ts`); `filter={(item, query) => boolean}` replaces it. `loading` shows "Đang tải…" in the panel.
- `size='lg'` (HTML: `data-size="lg"` on `.vui-combobox`): 48px tall, 17px text. `label`, `hint`, `error`; `labels={{ empty, loading, clear, open, remove }}` (Vietnamese by default, English under `VuiProvider`); `className` on the input, `fieldClassName` on the wrapper.

## Address select

An address in Vietnam as it is since 1 July 2025, two levels: one of 34 provinces and cities, then one of its wards (phường), communes (xã) or special zones (đặc khu), 3,321 in all. There are no districts any more: never build a three-field province → district → ward form. House number and street are a separate Input after it.

```html
<fieldset class="vui-fieldset vui-address">
  <legend class="vui-legend">Địa chỉ nhận hàng</legend>
  <div class="vui-address-fields">
    <div class="vui-field">
      <label class="vui-label" for="province">Tỉnh, thành phố</label>
      <div class="vui-select-wrap"><select class="vui-select" id="province" name="province">
        <option value="">Chọn tỉnh, thành phố</option><option value="01">Hà Nội</option><option value="79">Hồ Chí Minh</option>
      </select></div>
    </div>
    <div class="vui-field">
      <label class="vui-label" for="ward">Phường, xã, đặc khu</label>
      <div class="vui-select-wrap"><select class="vui-select" id="ward" name="ward" disabled aria-describedby="ward-note">
        <option value="">Chọn phường, xã, đặc khu</option>
      </select></div>
      <div class="vui-hint" id="ward-note" aria-live="polite">Chọn tỉnh, thành phố trước.</div>
    </div>
  </div>
</fieldset>
```

- Plain HTML needs a short script: on `change` of the province, empty the ward select, fetch that province's wards (static JSON `[[code, name], …]`, one file per province; the docs page has the script and the 35 JSON files to copy), fill and enable it. A failed load: `data-invalid` on the ward's `.vui-field`, `aria-invalid="true"`, the message and a retry button (`<span class="vui-address-failed">… <button class="vui-btn" data-variant="secondary" data-size="sm">Thử lại</button></span>`) in its `.vui-hint`.
- Values are the official codes (province 2 digits `01`, ward 5 digits `00004`); store the names with them. The server checks that the ward belongs to the province.
- An error of the whole address: `data-invalid` on the fieldset and one `.vui-hint` at its end (Fieldset convention).

React (`npx shadcn add @vui/address-select`; two Combobox fields, the data comes with it):

```tsx
import { AddressSelect } from '@/components/ui/address-select'

<AddressSelect legend='Địa chỉ thường trú' name='address' required />
<AddressSelect legend='Địa chỉ nhận hàng' value={address} onValueChange={setAddress} loadWards={fromMyApi} />
```

- `value` / `defaultValue` `{ province: string | null, ward: string | null }` (codes); `onValueChange(value, { province, ward })` also gives the chosen objects. `name='address'` sends `address.province`, `address.ward` (codes), `address.provinceName`, `address.wardName` ("Thành phố Hà Nội", "Phường Ba Đình").
- Search ignores marks and takes initials and merged provinces' names: "hcm", "hn", "binh duong", "sai gon". Changing the province clears the ward.
- Wards load when a province is chosen: by default a dynamic import of one small file per province; `loadWards={(provinceCode) => Promise<Ward[]>}` (`{ code, name, kind: 'phuong' | 'xa' | 'dac-khu' }`) fetches from your API. If it throws, the ward field shows an error with a retry button.
- `provinces` limits the list; `required`, `disabled`, `size='lg'`, `hint`, `error` (whole address), `provinceError`, `wardError`; `labels={{ province, ward, provincePlaceholder, wardPlaceholder, provinceFirst, loading, empty, loadError, retry, clear, open }}` (Vietnamese by default, English under `VuiProvider`).
- `vn-address.ts` (`npx shadcn add @vui/vn-address`) alone: `PROVINCES` (`{ code, name, kind: 'thanh-pho' | 'tinh', formerly? }`), `provinceFullName(p)`, `loadWards(code)`, `matchesPlace(name, query, also?)`, `sortByName`. Source: National Statistics Office list, file of 23 October 2025.

## Alert

A message that stays on the page: information, success, warning, error.

```html
<div class="vui-alert"><p class="vui-alert-title"><span class="vui-sr-only">Info: </span>An update is available</p><p class="vui-alert-text">The Vạn family tree has 3 new members in the 6th generation.</p></div>
<div class="vui-alert" data-tone="success"><p class="vui-alert-title"><span class="vui-sr-only">Success: </span>Changes saved</p></div>
<div class="vui-alert" data-tone="accent"><p class="vui-alert-title"><span class="vui-sr-only">Warning: </span>Photo storage almost full</p><p class="vui-alert-text">120 MB left. Upgrade to keep unlimited photos.</p><div class="vui-alert-actions"><button class="vui-btn" data-variant="accent" data-size="sm" type="button">Upgrade</button></div></div>
<div class="vui-alert" data-tone="danger"><p class="vui-alert-title"><span class="vui-sr-only">Error: </span>Couldn't save</p><p class="vui-alert-text">You're offline. Your changes are kept on this device and will save when you're back online.</p></div>
```

- Four tones, each with its own icon: never colour alone. The icon has no words, so the title starts with hidden `vui-sr-only` text ("Error: ", "Warning: "…); React adds it, change it with `toneLabel`.
- Only an alert that appears while the page is open (after saving, on an error) takes a role: `danger` uses `role="alert"` so screen readers announce it at once, the others `role="status"` (React: `live`). An alert that is there when the page loads gets no role: it would not be read, only add noise.
- The title says what happened; the next line says what to do. Errors don't apologise and are never vague.
- For a message that comes and goes, use Toast.
- Shape: even corners (`--vui-radius-md`).

React (`npx shadcn add @vui/alert`):

```tsx
import { Alert } from '@/components/ui/alert'

<Alert tone='danger' live title="Couldn't save">
  You're offline. Your changes are kept on this device and will save when you're back online.
</Alert>
```

## Toast

A short message after an action, that shows and then hides itself.

```html
<div role="status" style="display:grid;gap:8px;width:100%;max-width:360px"><div class="vui-toast" data-tone="success"><div class="vui-toast-title">Vạn Thị Lan added</div><div class="vui-toast-text">5th generation, child of Vạn Văn Minh.</div><button class="vui-btn vui-toast-action" data-variant="secondary" data-size="sm" type="button">Undo</button><button class="vui-btn vui-toast-close" data-variant="quiet" data-size="sm" data-icon type="button" aria-label="Close"><svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg></button></div>
<div class="vui-toast" data-tone="info"><div class="vui-toast-title">Syncing photos</div><button class="vui-btn vui-toast-close" data-variant="quiet" data-size="sm" data-icon type="button" aria-label="Close"><svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg></button></div></div>
```

- Feedback on what the person just did: saved, deleted, sent. Anything that must stay on screen is an Alert.
- Hides after 5 seconds; 10 with an action (Undo). Pauses on hover and focus.
- At most one action. There is always a close button.
- Bottom end corner on wide screens (bottom-right, bottom-left in right-to-left pages), bottom-centre on phones. Swipe towards the end to dismiss (React follows `<html dir>` by itself; `dir` on `Toaster` overrides it).
- Without React: the `<div class="vui-toaster" role="status">` region must be on the page from the start; insert each `.vui-toast` into it. A toast inserted together with its region is not read.
- Shape: even corners (`--vui-radius-md`); the tone is on the starting edge.

React (`npx shadcn add @vui/toast`):

```tsx
import { Toaster, toast } from '@/components/ui/toast'

// Once, near the root:
<Toaster closeLabel='Close' label='Notifications (F6)' />

// Anywhere:
toast({
  tone: 'success',
  title: 'Vạn Thị Lan added',
  description: '5th generation, child of Vạn Văn Minh.',
  action: { label: 'Undo', altText: 'Remove the person just added', onClick: undo }
})
```

## Progress

How far along a task is: an upload, an import, the steps of a form.

```html
<div style="width:100%"><div class="vui-progress-head"><label for="up">Uploading photos</label><span class="vui-progress-value">12 / 40 photos</span></div><progress class="vui-progress" id="up" value="12" max="40" aria-valuetext="12 / 40 photos"></progress></div>
<div style="width:100%"><div class="vui-progress-head"><label for="imp">Reading the GEDCOM file</label></div><progress class="vui-progress" id="imp"></progress></div>
```

- If the total is known, give a value; if not, leave out `value` and the bar shows activity.
- Show a number people understand (12 / 40 photos), not only a percentage, and put the same words in `aria-valuetext` so screen readers say them too (React does).
- With reduced motion, a bar without a value does not sweep; the whole track fills faintly.
- `data-tone` (React `tone`): `success`, `info`, `accent` (warning), `danger`; default cinnabar.
- Under about 2 seconds, no progress bar is needed.
- Shape: a row of roof tiles: fish-scale tile lines on the filled part, small corners (`--vui-radius-sm`); 14px tall.

React (`npx shadcn add @vui/progress`):

```tsx
import { Progress } from '@/components/ui/progress'

<Progress label='Uploading photos' value={12} max={40} format={(v, m) => `${v} / ${m} photos`} />
<Progress label='Reading the GEDCOM file' />
```

## Radial progress

How far along something is, as a ring that fills with the value in the middle: stat cards, small tiles, dashboards.

```html
<div class="vui-radial-progress" role="progressbar" aria-label="Copying the family register" aria-valuenow="70" aria-valuemin="0" aria-valuemax="100" style="--vui-value: 70">70%</div>
<div class="vui-radial-progress" data-size="lg" data-tone="success" role="progressbar" aria-label="Restoration fund" aria-valuenow="10" aria-valuemin="0" aria-valuemax="10" aria-valuetext="10 of 10 branches" style="--vui-value: 100">10/10</div>
```

- `role="progressbar"` with a name and `aria-valuenow` / `-valuemin` / `-valuemax`; `aria-valuetext` when the number is not a percentage. Change `--vui-value` (0–100) and `aria-valuenow` together.
- The value is always written in the middle, so progress is not in colour alone.
- Sizes: `data-size="sm"` 40px, default 64px, `lg` 96px, or `--vui-radial-size` / `--vui-radial-thickness`. `data-tone="success"` once done.
- It does not turn: unknown waits use Spinner; a bar in a form or list uses Progress.
- Shape: the rings of a nón lá seen from above: the fill ring plus a thin inner ring.

React (`npx shadcn add @vui/radial-progress`):

```tsx
import { RadialProgress } from '@/components/ui/radial-progress'

<RadialProgress value={70} label='Copying the family register' />
<RadialProgress value={7} max={10} label='Restoration fund' valueText='7 of 10 branches'>7/10</RadialProgress>
```

## Spinner

Loading, ready in a moment.

```html
<span class="vui-spinner-wrap" role="status"><span class="vui-spinner" data-size="sm" aria-hidden="true"></span><span class="vui-sr-only">Loading</span></span>
<span class="vui-spinner-wrap" role="status"><span class="vui-spinner" aria-hidden="true"></span><span class="vui-sr-only">Loading</span></span>
<span class="vui-spinner-wrap" role="status"><span class="vui-spinner" data-size="lg" aria-hidden="true"></span><span class="vui-sr-only">Loading</span></span>
<button class="vui-btn" data-variant="secondary" type="button" aria-busy="true" aria-disabled="true"><span class="vui-spinner" data-size="sm" aria-hidden="true"></span> Saving</button>
<span class="vui-spinner-wrap" role="status"><span class="vui-spinner" data-variant="trong-dong" aria-hidden="true"></span><span class="vui-sr-only">Loading</span></span>
<span class="vui-spinner-wrap" role="status"><span class="vui-spinner" data-variant="hoa-thi" aria-hidden="true"></span><span class="vui-sr-only">Loading</span></span>
<span class="vui-spinner-wrap" role="status"><span class="vui-spinner" data-variant="den-keo-quan" aria-hidden="true"></span><span class="vui-sr-only">Loading</span></span>
<span class="vui-spinner-wrap" role="status"><span class="vui-spinner" data-variant="chong-chong" aria-hidden="true"></span><span class="vui-sr-only">Loading</span></span>
```

- Always with words for screen readers (`vui-sr-only`) inside `<span class="vui-spinner-wrap" role="status">`.
- A `role="status"` region is read when its text changes: put the region in place first, then fill in the words, rather than inserting both at once (React `Spinner` does this).
- Waits over about 2 seconds: use Skeleton (when the content's shape is known) or Progress (when the amount is).
- With reduced motion nothing turns or moves (the lantern's figures stand still); the shape fades in and out.
- Shape: ring by default. `data-variant="trong-dong"` (the Ngọc Lũ drum's 14-ray star, still, the light moving ray by ray), `"hoa-thi"` (four-petal flower turning a quarter per beat), `"den-keo-quan"` (the Mid-Autumn revolving lantern, still, figures filing across its wall) or `"chong-chong"` (four-vane paper pinwheel) for screens with a Vietnamese feel, one kind per screen; at `sm` prefer the ring, `hoa-thi` or `chong-chong`. Never a lopsided shape: it wobbles as it turns.

React (`npx shadcn add @vui/spinner`):

```tsx
import { Spinner } from '@/components/ui/spinner'

<Spinner label='Loading' />
<Spinner size='lg' label='Loading the family tree' />
<Spinner variant='hoa-thi' label='Loading' />
```

## Skeleton

The shape of content on its way.

```html
<div aria-busy="true" style="display:flex;gap:12px;align-items:center;width:100%;max-width:320px">
  <span class="vui-sr-only">Loading profile</span>
  <span class="vui-skeleton" data-shape="circle" style="width:44px" aria-hidden="true"></span>
  <span style="flex:1" aria-hidden="true"><span class="vui-skeleton" data-shape="text" style="width:70%"></span><span class="vui-skeleton" data-shape="text" style="width:45%"></span></span>
</div>
<span class="vui-skeleton" style="width:100%;max-width:320px;height:120px;border-radius:var(--vui-mai-radius-lg)" aria-hidden="true"></span>
```

- Draw roughly the real content's shape so the page doesn't jump when data arrives.
- Hidden from screen readers (`aria-hidden`); the loading region gets `aria-busy="true"` and a `vui-sr-only` line saying what is loading.
- A slow sheen; off with reduced motion.
- Shape: even corners (`--vui-radius-sm`, text lines `-xs`), so placeholders look like the components that replace them; `data-shape="circle"` stays round.

React (`npx shadcn add @vui/skeleton`):

```tsx
import { Skeleton } from '@/components/ui/skeleton'

<div aria-busy='true' className='flex items-center gap-3'>
  <Skeleton shape='circle' width={44} />
  <Skeleton shape='text' lines={2} width='70%' />
</div>
```

## Status

The state of something in words with a small coloured tile: open, paused, failing.

```html
<span class="vui-status" data-tone="success"><span class="vui-status-dot" aria-hidden="true"></span>House open</span>
<span class="vui-status"><span class="vui-status-dot" aria-hidden="true"></span>Not scheduled</span>
<span class="vui-status" data-tone="danger"><span class="vui-status-dot" aria-hidden="true"></span><span class="vui-sr-only">Disconnected</span></span>
```

- Always words; to show only the tile, put them in `vui-sr-only`. The colour only repeats them; neutral is a hollow tile.
- `data-tone`: none (neutral), `info`, `success`, `accent` (warning), `danger`; `data-size="lg"` for body-size text.
- Not Badge: Badge's `data-dot` flags something new and counts; Status gives a state. It is not read out when it changes: for urgent changes add a Toast.

React (`npx shadcn add @vui/status`):

```tsx
import { Status } from '@/components/ui/status'

<Status tone='success'>House open</Status>
<Status tone='danger' hideLabel>Disconnected</Status>
```

## SegmentBar

One bar in parts by state: how much is done, under way, waiting. The list under it says the same in words and numbers.

```html
<div class="vui-segment-bar">
  <div class="vui-segment-bar-label" id="repairs">Repairs</div>
  <div class="vui-segment-bar-track" aria-hidden="true">
    <span class="vui-segment-bar-part" data-tone="success" style="flex-grow: 12"></span>
    <span class="vui-segment-bar-part" style="flex-grow: 6"></span>
  </div>
  <ul class="vui-segment-bar-legend" aria-labelledby="repairs"><li data-tone="success">Done <strong>12</strong></li><li>Not started <strong>6</strong></li></ul>
</div>
```

- `data-tone` as in Status, plus `primary`, the same on the part and its line. Five parts at most, in the order of the process.
- The numbers are already beside it? Put `vui-sr-only` on the list instead of leaving it out (React `hideLegend`).
- One job on its way to 100% → Progress.

React (`npx shadcn add @vui/segment-bar`):

```tsx
import { SegmentBar } from '@/components/ui/segment-bar'

<SegmentBar label='Repairs' segments={[{ name: 'Done', value: 12, tone: 'success' }, { name: 'Not started', value: 6 }]} />
```

## Indicator

Puts a Badge, Status or Tag on a corner or edge of another element.

```html
<span class="vui-indicator">
  <button class="vui-btn" data-variant="secondary" type="button">Family news<span class="vui-sr-only">, 3 new</span></button>
  <span class="vui-indicator-item vui-badge" aria-hidden="true">3</span>
</span>
<span class="vui-indicator">
  <span class="vui-avatar" data-hue="son" role="img" aria-label="Nguyễn Văn An">A</span>
  <span class="vui-indicator-item vui-status" data-placement="bottom-end" data-tone="success"><span class="vui-status-dot" aria-hidden="true"></span><span class="vui-sr-only">Online</span></span>
</span>
```

- The main element first, the item after (reading order). `data-placement`: `top-start`, `top`, `top-end` (default), `middle-start`, `middle-end`, `bottom-start`, `bottom`, `bottom-end`; `start`/`end` follow the writing direction.
- The item ignores the pointer, so it never covers the click area. On a button or link, put the item's words inside the button and give the item `aria-hidden="true"`.
- Its ring is `--vui-focus-gap`; set it to the surface colour on a Card.
- Just a Badge at the top end corner: Badge's `vui-badge-anchor` is enough.

React (`npx shadcn add @vui/indicator`):

```tsx
import { Indicator } from '@/components/ui/indicator'

<Indicator item={<Badge aria-hidden='true'>3</Badge>}>
  <Button>Family news<span className='vui-sr-only'>, 3 new</span></Button>
</Indicator>
<Indicator placement='bottom-end' item={<Status tone='success' hideLabel>Online</Status>}>
  <Avatar name='Nguyễn Văn An' />
</Indicator>
```

## Countdown

Days, hours, minutes and seconds left until a moment: Lunar New Year's Eve, a sale opening, a deadline.

```html
<div class="vui-countdown" role="timer" aria-label="Còn tới Giao thừa" data-to="2027-02-06T00:00:00+07:00">
  <span class="vui-countdown-unit"><span class="vui-countdown-value">49</span><span class="vui-countdown-label">ngày</span></span>
  <span class="vui-countdown-unit"><span class="vui-countdown-value">05</span><span class="vui-countdown-label">giờ</span></span>
  <span class="vui-countdown-unit"><span class="vui-countdown-value">12</span><span class="vui-countdown-label">phút</span></span>
  <span class="vui-countdown-unit"><span class="vui-countdown-value">30</span><span class="vui-countdown-label">giây</span></span>
</div>
```

- `role="timer"` with a name saying what it counts to. It is not read out on each change (implicit `aria-live="off"`); never add `aria-live`. Announce moments that matter (time is up) with a Toast.
- A script updates the numbers on each whole second; replace the value element with a new copy to replay the sheet turn (no motion with reduced motion). Digits are `tabular-nums`.
- The first unit holds everything larger (no days → hours can pass 24); later units have two digits.
- `data-variant="inline"` for running text, without sheets.
- Shape: lịch bloc sheets (the tear-off calendar counted down to Tết): a cinnabar binding on top.

React (`npx shadcn add @vui/countdown`):

```tsx
import { Countdown, useCountdown } from '@/components/ui/countdown'

<Countdown to={new Date('2027-02-06T00:00:00+07:00')} label='Còn tới Giao thừa' onDone={() => toast('Chúc mừng năm mới')} />
const { days, hours, minutes, seconds, done } = useCountdown(deadline)
```

## Empty state

Nothing here yet, and how to start.

```html
<div class="vui-empty">
  <div class="vui-empty-art" aria-hidden="true"><img src="/lotus-icon.svg" alt="" width="72" height="72"></div>
  <h3 class="vui-empty-title">Your family tree is empty</h3>
  <p class="vui-empty-text">"A tree has roots, a river has a source." Start with the earliest ancestor you know.</p>
  <div class="vui-empty-actions"><button class="vui-btn" data-variant="primary" type="button">Add the first person</button><button class="vui-btn" data-variant="quiet" type="button">Import a file</button></div>
</div>
```

- Say why it is empty and the first thing to do. One primary button, at most one more.
- A small lotus (the simple version) is the default art; swap in a motif that suits the content. It is decoration only: `.vui-empty-art` has `aria-hidden="true"`.
- Proverbs belong here (empty and welcome screens), not in error messages.

React (`npx shadcn add @vui/empty-state`):

```tsx
import { Button } from '@/components/ui/button'
import { EmptyState } from '@/components/ui/empty-state'

<EmptyState
  title='Your family tree is empty'
  description='"A tree has roots, a river has a source." Start with the earliest ancestor you know.'
  actions={<Button>Add the first person</Button>}
/>
```

## Badge

A count or a small dot on something else: an icon, a tab, an avatar.

```html
<span class="vui-badge"><span aria-hidden="true">3</span><span class="vui-sr-only">3 new invitations</span></span>
<span class="vui-badge" data-tone="neutral"><span aria-hidden="true">128</span><span class="vui-sr-only">128 members</span></span>
<span class="vui-badge-anchor"><button class="vui-btn" data-variant="secondary" data-icon type="button" aria-label="Notifications"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg></button><span class="vui-badge"><span aria-hidden="true">12</span><span class="vui-sr-only">12 new notifications</span></span></span>
<span class="vui-badge-anchor"><button class="vui-btn" data-variant="secondary" data-icon type="button" aria-label="Messages"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg></button><span class="vui-badge" data-dot><span class="vui-sr-only">New messages</span></span></span>
```

- Counts things that need attention (notifications, invitations). For words, use Tag.
- Always a label for screen readers in `vui-sr-only`: "12 new notifications", not just "12"; the visible number is `aria-hidden`.
- Over 99 reads "99+". At zero, hide it rather than showing 0 (React: `showZero` when 0 means something).
- `neutral` for plain counts that don't ask for attention.

React (`npx shadcn add @vui/badge`):

```tsx
import { Badge } from '@/components/ui/badge'

<Badge count={12} label='12 new notifications'>
  <Button variant='secondary' icon={<Bell />} aria-label='Notifications' />
</Badge>
<Badge dot label='New messages'><Button … /></Badge>
<Badge count={23} max={9} label='23 new invitations' />
<Badge count={128} tone='neutral' label='128 members' />
```

- With `children`, `className` goes to the badge and `anchorClassName` to the wrapper.

## Dialog

A box in the middle of the screen that blocks the rest until the person answers.

```html
<div class="vui-dialog" role="dialog" aria-labelledby="dlg-t" aria-describedby="dlg-d" style="width:100%">
  <h2 class="vui-dialog-title" id="dlg-t">Remove Vạn Văn Minh from the tree?</h2>
  <p class="vui-dialog-text" id="dlg-d">His 2 children and 5 grandchildren move up a generation. You can restore him for 30 days.</p>
  <div class="vui-dialog-actions"><button class="vui-btn" data-variant="secondary" type="button">Keep</button><button class="vui-btn" data-variant="danger" type="button">Remove person</button></div>
  <button class="vui-btn vui-dialog-close" data-variant="quiet" data-size="sm" data-icon type="button" aria-label="Close"><svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg></button>
</div>
```

```html
<button class="vui-btn" data-variant="secondary" type="button" onclick="this.nextElementSibling.showModal()">Open dialog</button>
<dialog class="vui-dialog" closedby="any" aria-labelledby="dlg-live" aria-describedby="dlg-live-d">
  <h2 class="vui-dialog-title" id="dlg-live">Rename the family</h2>
  <p class="vui-dialog-text" id="dlg-live-d">The new name shows at the top of the tree and on every print.</p>
  <form method="dialog" class="vui-dialog-actions"><button class="vui-btn" data-variant="secondary">Cancel</button><button class="vui-btn" data-variant="primary">Save name</button></form>
  <form method="dialog"><button class="vui-btn vui-dialog-close" data-variant="quiet" data-size="sm" data-icon aria-label="Close"><svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg></button></form>
</dialog>
```

- Only when a decision is needed now (confirm a delete, a few short fields). Long or unhurried content: a page or a Drawer.
- The title is a question or the task. Buttons say what they do ("Remove person"), never "OK".
- The main action is last, on the right; on phones the buttons stack with the main one on top.
- Focus moves in on open and back to the trigger on close. Esc and the close button always work.
- A native `<dialog>` with `showModal()`: its name comes from `aria-labelledby` (the title), its description from `aria-describedby`; `closedby="any"` also closes it on a click on the backdrop (where a browser lacks it, Esc and the close button remain). The page behind does not scroll while it is open; it fades in and out.
- Built from `role="dialog"` instead of `<dialog>`: add `aria-modal="true"`, keep focus inside and lock the page's scroll with a script. The static example above has no `aria-modal` because it sits in the middle of a docs page.
- What cannot be undone (deleting for good): `<dialog class="vui-dialog" role="alertdialog" aria-labelledby aria-describedby>` without `closedby` and without the corner button; the safe button comes first with `autofocus`. React: `AlertDialog`, `AlertDialogTrigger`, `AlertDialogContent`, `AlertDialogTitle`, `AlertDialogDescription`, `AlertDialogActions`, `AlertDialogClose` from the same file.
- The close button comes last in the DOM: first focus lands on the content and the answer buttons; the corner button is a shortcut.
- The React version (Base UI Dialog) uses the same classes. Popovers, menus and tooltips opened inside always sit above it (the `--vui-layer-*` tokens).
- Shape: large eave corners (`--vui-mai-radius-lg`) and two rows of fish-scale tiles along the top edge (24px, `--vui-dialog-tiles`; the top padding and close button make room); `role="alertdialog"` stays plain.

React (`npx shadcn add @vui/dialog`):

```tsx
import { Button } from '@/components/ui/button'
import { Dialog, DialogActions, DialogClose, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from '@/components/ui/dialog'

<Dialog>
  <DialogTrigger render={<Button variant='danger'>Remove person</Button>} />
  <DialogContent closeLabel='Close'>
    <DialogTitle>Remove Vạn Văn Minh from the tree?</DialogTitle>
    <DialogDescription>His 2 children and 5 grandchildren move up a generation.</DialogDescription>
    <DialogActions>
      <DialogClose render={<Button variant='secondary'>Keep</Button>} />
      <Button variant='danger' onClick={remove}>Remove person</Button>
    </DialogActions>
  </DialogContent>
</Dialog>
```

- Always a `DialogTitle`; `DialogDescription` is optional.
- `DialogTrigger` and `DialogClose` take your own button through `render`.
- `closeLabel` renames the close button (default "Đóng"); `null` leaves it out. `DialogActions` takes any `<div>` props.

## Drawer

A panel from an edge of the screen: filters, the details of a row, settings on a phone.

```html
<div class="vui-drawer" role="dialog" aria-labelledby="drw-t" style="width:100%;max-width:340px">
  <h2 class="vui-dialog-title" id="drw-t">Filter people</h2>
  <label class="vui-check"><input class="vui-checkbox" type="checkbox" checked> <span>Living</span></label>
  <label class="vui-check"><input class="vui-checkbox" type="checkbox"> <span>Deceased</span></label>
  <div class="vui-drawer-actions"><button class="vui-btn" data-variant="quiet" type="button">Clear filters</button><button class="vui-btn" data-variant="primary" type="button">Show 24 people</button></div>
  <button class="vui-btn vui-dialog-close" data-variant="quiet" data-size="sm" data-icon type="button" aria-label="Close"><svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg></button>
</div>
```

```html
<button class="vui-btn" data-variant="secondary" type="button" onclick="this.nextElementSibling.showModal()">Open filters</button>
<dialog class="vui-drawer" data-side="bottom" closedby="any" aria-labelledby="drw-live">
  <h2 class="vui-dialog-title" id="drw-live">Filter people</h2>
  <label class="vui-check"><input class="vui-checkbox" type="checkbox" checked> <span>Living</span></label>
  <label class="vui-check"><input class="vui-checkbox" type="checkbox"> <span>Deceased</span></label>
  <form method="dialog" class="vui-drawer-actions"><button class="vui-btn" data-variant="primary">Show 24 people</button></form>
  <form method="dialog"><button class="vui-btn vui-dialog-close" data-variant="quiet" data-size="sm" data-icon aria-label="Close"><svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg></button></form>
</dialog>
```

- `data-side`: `end` (default, the right in left-to-right text) for details and filters on wide screens; `start` at the start edge; `bottom` (a sheet) on phones. `right` and `left` keep their edge whatever the text direction.
- At most 26rem wide; long content scrolls inside.
- The confirming button (Apply, Save) sits in the footer (`.vui-drawer-actions`), always visible.
- The title and close button share Dialog's classes: `.vui-dialog-title`, `.vui-dialog-close`.
- Works like Dialog: focus stays inside, Esc closes, `closedby="any"` also closes it on a click on the backdrop, the page behind does not scroll. It slides in from its edge and back out on close.
- Shape: eave corners on the free edge (the large one at the top or bottom-right, the small one opposite), following the edge it sits on and the writing direction.

React (`npx shadcn add @vui/drawer`):

```tsx
import { Drawer, DrawerContent, DrawerActions, DrawerTitle, DrawerTrigger } from '@/components/ui/drawer'

<Drawer>
  <DrawerTrigger render={<Button variant='secondary'>Filter</Button>} />
  <DrawerContent side={isPhone ? 'bottom' : 'end'} closeLabel='Close'>
    <DrawerTitle>Filter people</DrawerTitle>
    {/* … */}
    <DrawerActions><Button>Show 24 people</Button></DrawerActions>
  </DrawerContent>
</Drawer>
```

- `side`: `end` (default), `start`, `bottom`, `right`, `left`. `DrawerDescription` is optional.
- `closeLabel` renames the close button; `null` leaves it out. `DrawerActions` takes any `<div>` props.

## Popover

A small layer next to what opened it: more information or a short form.

```html
<div class="vui-popover" role="dialog" aria-labelledby="pop-t">
  <p class="vui-popover-title" id="pop-t">What is a generation number?</p>
  <p class="vui-popover-text">Counted from the founding ancestor (generation 1). A child of generation 3 is generation 4.</p>
</div>
```

```html
<button class="vui-btn" data-variant="secondary" data-size="sm" type="button" popovertarget="pop-live"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/></svg> What is a generation?</button>
<div class="vui-popover" id="pop-live" popover role="dialog" aria-labelledby="pop-live-t"><p class="vui-popover-title" id="pop-live-t">Generation</p><p class="vui-popover-text">Counted from the founding ancestor (generation 1). A child of generation 3 is generation 4.</p></div>
```

- Does not block the page: a click outside or Esc closes it.
- Keep it short. Decisions or longer forms belong in a Dialog.
- For a short label on hover, use Tooltip.
- Give it a name for screen readers: `role="dialog"` + `aria-labelledby` pointing at its title (or `aria-label`).
- Native `popover`: the button has `popovertarget`; the browser reports open/closed and returns focus. With CSS anchor positioning it sits just below that button (the button is its anchor) and flips at the edges; without it, it shows in the centre. It fades in and out.
- The React version (Base UI) places it next to its trigger and flips at the edges; opened inside a Dialog it still sits on top.
- Shape: even corners (`--vui-radius-md`).

React (`npx shadcn add @vui/popover`):

```tsx
import { Popover, PopoverContent, PopoverDescription, PopoverTitle, PopoverTrigger } from '@/components/ui/popover'

<Popover>
  <PopoverTrigger render={<Button variant='secondary' size='sm'>What is a generation?</Button>} />
  <PopoverContent>
    <PopoverTitle>Generation</PopoverTitle>
    <PopoverDescription>Counted from the founding ancestor (generation 1).</PopoverDescription>
  </PopoverContent>
</Popover>
```

- `PopoverTitle` is the popover's name for screen readers; with no title, pass `aria-label` to `PopoverContent`.
- `anchor` on `PopoverContent` (an element or a ref) places it next to an element other than its trigger; `side`, `align`, `sideOffset` set where.

## Tooltip

A short label on hover or keyboard focus, often naming an icon button.

```html
<span class="vui-tooltip-anchor">
  <button class="vui-btn" data-variant="secondary" data-icon type="button" aria-labelledby="tip-sua"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg></button>
  <span class="vui-tooltip" role="tooltip" id="tip-sua">Edit details</span>
</span>
<span class="vui-tooltip-anchor">
  <button class="vui-btn" data-variant="secondary" type="button" aria-describedby="tip-phim">Edit</button>
  <span class="vui-tooltip" role="tooltip" id="tip-phim">Shortcut: E</span>
</span>
```

```js
// Esc hides a tooltip that is showing; it comes back on the next hover or focus
document.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape') return
  for (const anchor of document.querySelectorAll('.vui-tooltip-anchor:is(:hover, :focus-within)')) anchor.dataset.dismissed = ''
})
for (const anchor of document.querySelectorAll('.vui-tooltip-anchor')) {
  const reset = () => delete anchor.dataset.dismissed
  anchor.addEventListener('pointerleave', reset)
  anchor.addEventListener('focusout', reset)
}
```

- A few words. Nothing important and nothing clickable inside: phones cannot hover.
- A tooltip that names an icon button: the button points at it with `aria-labelledby`, so the name read out is the text on screen. With `aria-label`, use the same words as the tooltip.
- A tooltip that adds information (a shortcut): link it with `aria-describedby`.
- Plain HTML: wrap the button and its tooltip in `.vui-tooltip-anchor`; the tooltip shows above on hover and keyboard focus, and stays while the pointer is on it. The short script above hides it on Esc.
- Reverse colours (text on ink) set it apart, with the contrast of body text.
- Shape: small corners (`--vui-radius-sm`).

React (`npx shadcn add @vui/tooltip`):

```tsx
import { Tooltip, TooltipProvider } from '@/components/ui/tooltip'

<TooltipProvider delay={300}>
  <Tooltip content='Edit details'>
    <Button variant='secondary' icon={<Pencil />} aria-label='Edit details' />
  </Tooltip>
</TooltipProvider>
```

- `TooltipProvider` is optional: around a group (a toolbar), moving from one tooltip to the next shows it at once; `delay` and `closeDelay` set the timing for the group.
- `delayDuration` per tooltip (default 600 ms); `className`, `ref`, `side`, `align`… go to the tooltip itself. It shows on keyboard focus and hides on Esc.

## Dropdown menu

A list of actions behind a button.

```html
<div class="vui-menu" role="group" aria-label="Actions for this person">
  <div class="vui-menu-label">Vạn Văn Minh</div>
  <button class="vui-menu-item" type="button" aria-keyshortcuts="E"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg> Edit details<span class="vui-menu-shortcut" aria-hidden="true">E</span></button>
  <button class="vui-menu-item" type="button">Add a child</button>
  <button class="vui-menu-item" type="button">View this branch</button>
  <hr class="vui-menu-separator">
  <button class="vui-menu-item" data-tone="danger" type="button"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M19 6l-1 14H6L5 6"/></svg> Remove from tree</button>
</div>
```

```html
<button class="vui-btn" data-variant="secondary" type="button" popovertarget="menu-live">Actions</button>
<div class="vui-menu" id="menu-live" popover role="group" aria-label="Actions for this person">
  <div class="vui-menu-label">Vạn Văn Minh</div>
  <button class="vui-menu-item" type="button" aria-keyshortcuts="E"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg> Edit details<span class="vui-menu-shortcut" aria-hidden="true">E</span></button>
  <button class="vui-menu-item" type="button">Add a child</button>
  <button class="vui-menu-item" type="button">View this branch</button>
  <hr class="vui-menu-separator">
  <button class="vui-menu-item" data-tone="danger" type="button"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M19 6l-1 14H6L5 6"/></svg> Remove from tree</button>
</div>
```

- For actions; not for main navigation or picking a value (use Select).
- Destructive actions go last, after a separator, in fired brick, and open a confirming Dialog.
- Labels start with a verb: "Edit details", "Add a child".
- Plain HTML is a group of buttons in a `popover`, not `role="menu"`: Tab moves through the items, Enter picks, Esc or a click outside closes; the trigger (`popovertarget`) reports open/closed by itself. After the action, close it with `menu.hidePopover()`.
- For a menu that follows the WAI-ARIA pattern (arrow keys, typing to jump), use the React version (Base UI).
- Icons are `aria-hidden="true"`; a shortcut shows in `.vui-menu-shortcut` (`aria-hidden`) and reaches screen readers through `aria-keyshortcuts` on the item.
- Shape: even corners (`--vui-radius-md`); the highlighted item uses `-sm`.

React (`npx shadcn add @vui/dropdown-menu`):

```tsx
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'

<DropdownMenu>
  <DropdownMenuTrigger render={<Button variant='secondary'>Actions</Button>} />
  <DropdownMenuContent>
    <DropdownMenuLabel>Vạn Văn Minh</DropdownMenuLabel>
    <DropdownMenuItem icon={<Pencil />} shortcut='E' onClick={edit}>Edit details</DropdownMenuItem>
    <DropdownMenuItem onClick={addChild}>Add a child</DropdownMenuItem>
    <DropdownMenuSeparator />
    <DropdownMenuItem tone='danger' onClick={confirmRemove}>Remove from tree</DropdownMenuItem>
  </DropdownMenuContent>
</DropdownMenu>
```

- `icon` is hidden from screen readers; `shortcut` shows at the end of the item, `keyshortcuts` is the form for screen readers (`"Meta+D"`, defaults to `shortcut`).
- Also `DropdownMenuCheckboxItem`, `DropdownMenuRadioGroup` + `DropdownMenuRadioItem`, `DropdownMenuGroup`. Checkbox and radio items keep the menu open (`closeOnClick` to close it). Submenus are not included yet.

## Command

A command palette: ⌘K / Ctrl+K opens a dialog with a search field over grouped commands; typing narrows the list ignoring Vietnamese marks, Enter runs the highlighted row.

```html
<dialog class="vui-dialog vui-command" aria-label="Bảng lệnh">
  <div class="vui-command-search">
    <input class="vui-command-input" role="combobox" aria-expanded="true" aria-controls="lenh" aria-autocomplete="list" aria-label="Tìm lệnh" autocomplete="off">
  </div>
  <div class="vui-command-list" id="lenh" role="listbox" aria-label="Lệnh">
    <div role="group" aria-labelledby="nhom-1">
      <div class="vui-menu-label" id="nhom-1">Gia phả</div>
      <div class="vui-menu-item vui-command-item" role="option" id="lenh-them">Thêm người vào cây <span class="vui-menu-shortcut vui-command-shortcut"><kbd class="vui-kbd">Ctrl</kbd><kbd class="vui-kbd">N</kbd></span></div>
      <div class="vui-menu-item vui-command-item" role="option" id="lenh-hue" data-keywords="cố đô">Chi họ ở Huế</div>
    </div>
  </div>
  <p class="vui-command-empty" hidden>Không thấy lệnh nào</p>
  <div class="vui-command-hints" aria-hidden="true"><span><kbd class="vui-kbd">Enter</kbd> chạy</span> <span><kbd class="vui-kbd">Esc</kbd> đóng</span></div>
</dialog>
```

- Plain HTML needs a script (the docs page has a short one): `showModal()` from a button and from ⌘K / Ctrl+K; on input, hide options (and empty groups) whose text + `data-keywords` don't match after folding marks (NFD, strip U+0300–U+036F, đ → d, lower case), show `.vui-command-empty` when none are left; ↓ ↑ move `aria-selected="true"` + `data-highlighted` and set `aria-activedescendant` on the input; Enter or a click runs the row and `close()`s. Esc and focus return are the native dialog's.
- Focus stays in the field (APG combobox + listbox); the first row is highlighted after each keystroke.
- A shortcut, not the only way: every command also needs a button or menu item, and a visible button opens the palette.
- Shape: the eave corners of Dialog without its tiles, placed high (12vh) instead of centred; the field has the beam (xà) at its bottom edge, rows are menu items.

React (`npx shadcn add @vui/command`):

```tsx
import { Command, CommandTrigger } from '@/components/ui/command'

const commands = [
  { value: 'add', label: 'Thêm người vào cây', group: 'Gia phả', shortcut: ['Ctrl', 'N'], onSelect: openAddForm },
  { value: 'hue', label: 'Chi họ ở Huế', group: 'Tìm chi họ', keywords: ['cố đô'] }
]

<Command items={commands} onSelect={(item) => go(item.value)}>
  <CommandTrigger render={<Button variant='secondary'>Mở bảng lệnh</Button>} />
</Command>
```

- Built on Base UI Dialog + Autocomplete (inline). `hotkey` (default `'k'`, `null` off) with ⌘ on Mac, Ctrl elsewhere. `open` / `defaultOpen` / `onOpenChange`.
- `items`: `{ value, label, group?, keywords?, shortcut?, icon?, disabled?, onSelect? }`; groups keep their first order. Choosing runs the item's `onSelect`, then the palette's, then closes and clears the field.
- Server results: `query` / `onQueryChange` + `loading`; `filter` replaces `matchCommand`. `labels={{ title, input, empty, loading, hints }}` (Vietnamese by default, English under `VuiProvider`; `hints: null` hides the key hints).

## Context menu

The actions for one thing, opened on it: right click, long press, or the menu key / Shift+F10 when it has focus. The menu is a `.vui-menu`, as in Dropdown menu.

```html
<article class="vui-card vui-context-area" tabindex="0" aria-describedby="ctx-hint">…</article>
<div class="vui-menu vui-context-menu" popover role="group" aria-label="Thao tác cho Vạn Văn Minh">
  <button class="vui-menu-item" type="button">Sửa thông tin</button>
  <button class="vui-menu-item" type="button">Thêm con</button>
  <hr class="vui-menu-separator">
  <button class="vui-menu-item" data-tone="danger" type="button">Gỡ khỏi cây</button>
</div>
<p class="vui-hint" id="ctx-hint">Chuột phải, nhấn giữ, hoặc phím menu (Shift+F10) để mở thao tác.</p>
```

- Plain HTML needs a script: on `contextmenu`, `preventDefault()`, set `--vui-context-x` / `--vui-context-y` on the menu to the pointer's `clientX` / `clientY` (from the keyboard both are 0: use the area's corner), `showPopover()`, set `data-menu-open` on the area (it gets a ring), focus the first item; ↓ ↑ move between items; on the menu's `toggle` to closed, remove `data-menu-open` and focus the area again; an item's click runs it and `hidePopover()`s.
- A shortcut only: every action also needs a visible way in (a "…" Dropdown menu, a detail page). The area must be focusable, with a hint.
- Only actions on the pressed thing; deleting last, after a separator, `data-tone="danger"`, confirmed by a Dialog.

React (`npx shadcn add @vui/context-menu`):

```tsx
import { ContextMenu, ContextMenuContent, ContextMenuItem, ContextMenuSeparator, ContextMenuTrigger } from '@/components/ui/context-menu'

<ContextMenu>
  <ContextMenuTrigger render={<article className='vui-card' />}>…</ContextMenuTrigger>
  <ContextMenuContent aria-label='Thao tác cho Vạn Văn Minh'>
    <ContextMenuItem shortcut='E' onClick={edit}>Sửa thông tin</ContextMenuItem>
    <ContextMenuSeparator />
    <ContextMenuItem tone='danger' onClick={confirmRemove}>Gỡ khỏi cây</ContextMenuItem>
  </ContextMenuContent>
</ContextMenu>
```

- Base UI ContextMenu (long press on touch included). Items are Dropdown menu's, renamed `ContextMenu*`: `Item`, `CheckboxItem`, `RadioGroup` + `RadioItem`, `Group`, `Label`, `Separator`. The trigger renders `div.vui-context-area`.

## Menubar

The bar of an application's menus (Tệp, Sửa, Xem…); each name opens a `.vui-menu`. The open menu's name has a cinnabar rule under it.

```html
<div class="vui-menubar" role="group" aria-label="Menu của sổ gia phả">
  <button class="vui-menubar-trigger" type="button" popovertarget="mb-tep">Tệp</button>
  <div class="vui-menu" id="mb-tep" popover role="group" aria-label="Tệp">
    <button class="vui-menu-item" type="button" aria-keyshortcuts="Control+S">Lưu<span class="vui-menu-shortcut" aria-hidden="true"><kbd class="vui-kbd">Ctrl</kbd><kbd class="vui-kbd">S</kbd></span></button>
    <hr class="vui-menu-separator">
    <button class="vui-menu-item" type="button">In</button>
  </div>
  <button class="vui-menubar-trigger" type="button" popovertarget="mb-sua">Sửa</button>
  <div class="vui-menu" id="mb-sua" popover role="group" aria-label="Sửa">…</div>
</div>
```

- Plain HTML is a group of buttons with `popover` menus, no script; each menu right after its button (the rule uses `:has(+ .vui-menu:popover-open)`). It is not `role="menubar"`: every name is a Tab stop, no arrow keys between menus or items, no submenus, checkbox or radio items. For those use React.
- For applications with many grouped commands; a website uses Navbar, a few actions use Dropdown menu. Name the bar with `aria-label`; menu names of one word.
- Shortcuts: Kbd keys in `.vui-menu-shortcut` (`aria-hidden`) plus `aria-keyshortcuts` on the item; the menu only shows them. Disable unavailable commands, do not hide them.

React (`npx shadcn add @vui/menubar`):

```tsx
import { Menubar, MenubarCheckboxItem, MenubarContent, MenubarItem, MenubarMenu, MenubarSub, MenubarSubContent, MenubarSubTrigger, MenubarTrigger } from '@/components/ui/menubar'

<Menubar aria-label='Menu của sổ gia phả'>
  <MenubarMenu>
    <MenubarTrigger>Tệp</MenubarTrigger>
    <MenubarContent>
      <MenubarItem shortcut={['Ctrl', 'S']} keyshortcuts='Control+S' onClick={save}>Lưu</MenubarItem>
      <MenubarSub>
        <MenubarSubTrigger>Xuất gia phả</MenubarSubTrigger>
        <MenubarSubContent>
          <MenubarItem onClick={exportPdf}>Tệp PDF</MenubarItem>
        </MenubarSubContent>
      </MenubarSub>
    </MenubarContent>
  </MenubarMenu>
  <MenubarMenu>
    <MenubarTrigger>Xem</MenubarTrigger>
    <MenubarContent>
      <MenubarCheckboxItem checked={portraits} onCheckedChange={setPortraits}>Hiện ảnh chân dung</MenubarCheckboxItem>
    </MenubarContent>
  </MenubarMenu>
</Menubar>
```

- Base UI Menubar (WAI-ARIA menubar): one Tab stop; ← → move between names and, with a menu open, open the neighbour; ↓ / Enter open; Esc closes and returns focus. `orientation='vertical'` for a column.
- `MenubarItem`: `icon`, `shortcut` (string or array of keys, one Kbd each), `keyshortcuts`, `tone='danger'`. Also `MenubarCheckboxItem`, `MenubarRadioGroup` + `MenubarRadioItem`, `MenubarGroup`, `MenubarLabel`, `MenubarSeparator` (Dropdown menu's items, renamed).

## Preview card

A glance at what a link leads to, on hover or keyboard focus of the link. It only repeats what the linked page has: no buttons or links inside, hidden from screen readers.

```html
<span class="vui-preview-anchor">
  <a class="vui-link" href="/nguoi/van-van-minh">Vạn Văn Minh</a>
  <span class="vui-popover vui-preview-card" aria-hidden="true">
    <span class="vui-avatar vui-preview-card-media" data-hue="son">M</span>
    <span class="vui-preview-card-title">Vạn Văn Minh</span>
    <span class="vui-preview-card-text">Đời thứ 5, chi trưởng. Sinh năm Nhâm Thân (1932).</span>
  </span>
</span>
```

- Shows after 0.5 s of hover or `:focus-visible`, stays while the pointer is on it; add the Tooltip's Esc script (sets `data-dismissed` on hovered / focused anchors, cleared on `pointerleave` / `focusout`).
- Information or actions found only there: use Popover instead.

React (`npx shadcn add @vui/preview-card`):

```tsx
import { PreviewCard, PreviewCardContent, PreviewCardTrigger } from '@/components/ui/preview-card'

<PreviewCard>
  <PreviewCardTrigger href='/nguoi/van-van-minh'>Vạn Văn Minh</PreviewCardTrigger>
  <PreviewCardContent>
    <Avatar name='Vạn Văn Minh' decorative className='vui-preview-card-media' />
    <p className='vui-preview-card-title'>Vạn Văn Minh</p>
    <p className='vui-preview-card-text'>Đời thứ 5, chi trưởng.</p>
  </PreviewCardContent>
</PreviewCard>
```

- Base UI PreviewCard; the trigger is `a.vui-link` with `delay` (600) / `closeDelay` (300); the content takes `side`, `align`, `sideOffset` (8), `alignOffset`, `collisionPadding`.

## Navbar

The bar across the top of the page: name, main links, account; folds into a Drawer on narrow screens.

```html
<header class="vui-navbar">
  <div class="vui-navbar-start">
    <button class="vui-btn vui-navbar-toggle" data-variant="quiet" data-icon type="button" aria-label="Open menu" onclick="this.closest('.vui-navbar').nextElementSibling.showModal()"><svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d="M3 5h12M3 9h12M3 13h12" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg></button>
    <a class="vui-navbar-brand" href="#">Vạn family</a>
  </div>
  <nav class="vui-navbar-center vui-navbar-collapse" aria-label="Main">
    <ul class="vui-navbar-links">
      <li><a class="vui-navbar-link" href="#" aria-current="page">Family tree</a></li>
      <li><a class="vui-navbar-link" href="#">Death anniversaries</a></li>
      <li><a class="vui-navbar-link" href="#">News</a></li>
    </ul>
  </nav>
  <div class="vui-navbar-end">
    <button class="vui-btn" data-variant="secondary" data-size="sm" type="button">Sign in</button>
  </div>
</header>
<dialog class="vui-drawer" data-side="start" closedby="any" aria-labelledby="nb-title">
  <h2 class="vui-dialog-title" id="nb-title">Vạn family</h2>
  <nav class="vui-nav-menu" aria-label="Main menu">
    <ul>
    <li><a class="vui-nav-menu-item" href="#" aria-current="page"><span class="vui-nav-menu-label">Family tree</span></a></li>
    <li><a class="vui-nav-menu-item" href="#"><span class="vui-nav-menu-label">Death anniversaries</span></a></li>
    <li><a class="vui-nav-menu-item" href="#"><span class="vui-nav-menu-label">News</span></a></li>
    </ul>
  </nav>
  <form method="dialog"><button class="vui-btn vui-dialog-close" data-variant="quiet" data-size="sm" data-icon aria-label="Close"><svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg></button></form>
</dialog>
```

```html
<div style="display:grid;grid-template-columns:auto 1fr;inline-size:100%;border:1px solid var(--vui-color-border-default);border-radius:var(--vui-mai-radius-lg);overflow:hidden;background:var(--vui-color-bg-canvas)">
<div style="grid-column:1/-1">
<header class="vui-navbar">
  <div class="vui-navbar-start">
    <button class="vui-btn vui-navbar-toggle" data-variant="quiet" data-icon type="button" aria-label="Open menu" onclick="this.closest('.vui-navbar').nextElementSibling.showModal()"><svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d="M3 5h12M3 9h12M3 13h12" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg></button>
    <a class="vui-navbar-brand" href="#">Vạn family</a>
  </div>
  <nav class="vui-navbar-center vui-navbar-collapse" aria-label="Main">
    <ul class="vui-navbar-links">
      <li><a class="vui-navbar-link" href="#" aria-current="page">Family tree</a></li>
      <li><a class="vui-navbar-link" href="#">Death anniversaries</a></li>
      <li><a class="vui-navbar-link" href="#">News</a></li>
    </ul>
  </nav>
  <div class="vui-navbar-end">
    <button class="vui-btn" data-variant="secondary" data-size="sm" type="button">Sign in</button>
  </div>
</header>
<dialog class="vui-drawer" data-side="start" closedby="any" aria-labelledby="sh-title">
  <h2 class="vui-dialog-title" id="sh-title">Vạn family</h2>
  <nav class="vui-nav-menu" aria-label="Main menu">
    <ul>
    <li><a class="vui-nav-menu-item" href="#" aria-current="page"><span class="vui-nav-menu-label">Family tree</span></a></li>
    <li><a class="vui-nav-menu-item" href="#"><span class="vui-nav-menu-label">Death anniversaries</span></a></li>
    <li><a class="vui-nav-menu-item" href="#"><span class="vui-nav-menu-label">News</span></a></li>
    </ul>
  </nav>
  <form method="dialog"><button class="vui-btn vui-dialog-close" data-variant="quiet" data-size="sm" data-icon aria-label="Close"><svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg></button></form>
</dialog>
</div>
<div style="padding:var(--vui-space-3);inline-size:15rem;border-inline-end:1px solid var(--vui-color-border-default)">
<nav class="vui-nav-menu" aria-label="Vạn family tree">
  <ul>
    <li><a class="vui-nav-menu-item" href="#" aria-current="page"><svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M2.5 7.5 8 3l5.5 4.5V13h-3.5v-3h-4v3H2.5z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg><span class="vui-nav-menu-label">Overview</span></a></li>
    <li><a class="vui-nav-menu-item" href="#"><svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M2.5 4h11v9.5h-11zM2.5 7h11M5.5 2.5v3M10.5 2.5v3" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg><span class="vui-nav-menu-label">Death anniversaries</span></a></li>
    <li><a class="vui-nav-menu-item" href="#"><svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 3h10v10H3zM5.5 6h5M5.5 8.5h5M5.5 11h3" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg><span class="vui-nav-menu-label">News</span></a></li>
  </ul>
  <div>
    <p class="vui-nav-menu-title" id="sh-chi">Branches</p>
    <ul aria-labelledby="sh-chi">
      <li><details class="vui-nav-menu-sub" open><summary class="vui-nav-menu-item"><svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M8 2.5v4M4 11V8.5h8V11M8 6.5v4.5M4 11v2.5M8 11v2.5M12 11v2.5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg><span class="vui-nav-menu-label">Eldest branch</span></summary>
        <ul>
          <li><a class="vui-nav-menu-item" href="#"><span class="vui-nav-menu-label">Generation 4</span></a></li>
          <li><a class="vui-nav-menu-item" href="#"><span class="vui-nav-menu-label">Generation 5</span></a></li>
        </ul>
      </details></li>
      <li><details class="vui-nav-menu-sub"><summary class="vui-nav-menu-item"><svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M8 2.5v4M4 11V8.5h8V11M8 6.5v4.5M4 11v2.5M8 11v2.5M12 11v2.5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg><span class="vui-nav-menu-label">Second branch</span></summary>
        <ul>
          <li><a class="vui-nav-menu-item" href="#"><span class="vui-nav-menu-label">Generation 5</span></a></li>
          <li><a class="vui-nav-menu-item" href="#"><span class="vui-nav-menu-label">Generation 6</span></a></li>
        </ul>
      </details></li>
    </ul>
  </div>
</nav>
</div>
<div style="padding:var(--vui-space-5)">
  <h2 style="margin:0 0 var(--vui-space-2)">Overview</h2>
  <p style="margin:0;color:var(--vui-color-text-muted)">The Vạn family: 6 generations, 3 branches, 148 people.</p>
</div>
</div>
```

- Three areas: `.vui-navbar-start` (menu button, name), `.vui-navbar-center` (a `<nav aria-label>` with the list of main links), `.vui-navbar-end` (search, account, theme toggle).
- The bar is a `<header class="vui-navbar">`, or a `<nav>` inside the page's `<header>`.
- The open page's link has `aria-current="page"`: full-strength text (the other links are muted) and a cinnabar rule under it, not colour alone.
- It folds by its own width (a container query), not the screen's: below 36rem, everything with `.vui-navbar-collapse` hides and `.vui-navbar-toggle` shows. The button opens a Drawer (`data-side="start"`) with the same links, usually a Nav menu. Don't build a sliding menu of your own.
- Five main links is plenty; the rest go in a sidebar or the account menu.
- A long name shrinks and ends in "…" on one line; the end keeps its buttons whole. Put the full name in `title`. With a logo, wrap the name in a `<span>` after it: the logo keeps its size, only the name is cut.
- To keep it on top while scrolling: `position: sticky; top: 0` on the element around it.
- Shape: links and the name have a focus ring with `--vui-radius-sm` corners; high-contrast mode keeps the rule under the open link.

React (`npx shadcn add @vui/navbar`):

```tsx
import { Navbar, NavbarBrand, NavbarCenter, NavbarEnd, NavbarLink, NavbarStart, NavbarToggle } from '@/components/ui/navbar'
import { Drawer, DrawerContent, DrawerTitle, DrawerTrigger } from '@/components/ui/drawer'

<Navbar>
  <NavbarStart>
    <Drawer>
      <DrawerTrigger render={<NavbarToggle label='Open menu' />} />
      <DrawerContent side='start' closeLabel='Close'>
        <DrawerTitle>Vạn family</DrawerTitle>
        {/* <NavMenu>… with the same links */}
      </DrawerContent>
    </Drawer>
    <NavbarBrand render={<NextLink href='/' />}>Vạn family</NavbarBrand>
  </NavbarStart>
  <NavbarCenter label='Main'>
    <NavbarLink render={<NextLink href='/tree' />} current>Family tree</NavbarLink>
    <NavbarLink render={<NextLink href='/anniversaries' />}>Death anniversaries</NavbarLink>
  </NavbarCenter>
  <NavbarEnd>
    <Button variant='secondary' size='sm'>Sign in</Button>
  </NavbarEnd>
</Navbar>
```

- `NavbarLink`, `NavbarBrand`: `render` takes your router's link (e.g. Next.js `Link`); default `<a>`. `current` sets `aria-current="page"`.
- `NavbarCenter` is a `<nav>`; `label` names it (default "Chính"). It wraps the links in a `<ul>` itself.
- `NavbarToggle` is a button shown only when the bar is narrow; `label` renames it (default "Mở menu").

## Nav menu

A vertical list of links for a sidebar: titled groups, sub-lists that open and close, an icon-only rail.

```html
<nav class="vui-nav-menu" aria-label="Vạn family tree" style="max-width:260px">
  <ul>
    <li><a class="vui-nav-menu-item" href="#" aria-current="page"><svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M2.5 7.5 8 3l5.5 4.5V13h-3.5v-3h-4v3H2.5z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg><span class="vui-nav-menu-label">Overview</span></a></li>
    <li><a class="vui-nav-menu-item" href="#"><svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M2.5 4h11v9.5h-11zM2.5 7h11M5.5 2.5v3M10.5 2.5v3" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg><span class="vui-nav-menu-label">Death anniversaries</span></a></li>
    <li><a class="vui-nav-menu-item" href="#"><svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 3h10v10H3zM5.5 6h5M5.5 8.5h5M5.5 11h3" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg><span class="vui-nav-menu-label">News</span></a></li>
  </ul>
  <div>
    <p class="vui-nav-menu-title" id="nm-chi">Branches</p>
    <ul aria-labelledby="nm-chi">
      <li><details class="vui-nav-menu-sub" open><summary class="vui-nav-menu-item"><svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M8 2.5v4M4 11V8.5h8V11M8 6.5v4.5M4 11v2.5M8 11v2.5M12 11v2.5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg><span class="vui-nav-menu-label">Eldest branch</span></summary>
        <ul>
          <li><a class="vui-nav-menu-item" href="#"><span class="vui-nav-menu-label">Generation 4</span></a></li>
          <li><a class="vui-nav-menu-item" href="#"><span class="vui-nav-menu-label">Generation 5</span></a></li>
        </ul>
      </details></li>
      <li><details class="vui-nav-menu-sub"><summary class="vui-nav-menu-item"><svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M8 2.5v4M4 11V8.5h8V11M8 6.5v4.5M4 11v2.5M8 11v2.5M12 11v2.5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg><span class="vui-nav-menu-label">Second branch</span></summary>
        <ul>
          <li><a class="vui-nav-menu-item" href="#"><span class="vui-nav-menu-label">Generation 5</span></a></li>
          <li><a class="vui-nav-menu-item" href="#"><span class="vui-nav-menu-label">Generation 6</span></a></li>
        </ul>
      </details></li>
    </ul>
  </div>
</nav>
```

```html
<nav class="vui-nav-menu" aria-label="Contents" data-collapsed>
  <ul>
    <li><a class="vui-nav-menu-item" href="#" aria-current="page" title="Overview"><svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M2.5 7.5 8 3l5.5 4.5V13h-3.5v-3h-4v3H2.5z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg><span class="vui-nav-menu-label">Overview</span></a></li>
    <li><a class="vui-nav-menu-item" href="#" title="Death anniversaries"><svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M2.5 4h11v9.5h-11zM2.5 7h11M5.5 2.5v3M10.5 2.5v3" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg><span class="vui-nav-menu-label">Death anniversaries</span></a></li>
    <li><a class="vui-nav-menu-item" href="#" title="News"><svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 3h10v10H3zM5.5 6h5M5.5 8.5h5M5.5 11h3" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg><span class="vui-nav-menu-label">News</span></a></li>
    <li>
      <details class="vui-nav-menu-sub" open>
        <summary class="vui-nav-menu-item" title="Branches"><svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M8 2.5v4M8 6.5H4v3M8 6.5h4v3M2.5 9.5h3v3h-3zM10.5 9.5h3v3h-3z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg><span class="vui-nav-menu-label">Branches</span></summary>
        <ul>
          <li><a class="vui-nav-menu-item" href="#" title="Senior branch"><span class="vui-nav-menu-label">Senior branch</span></a></li>
          <li><a class="vui-nav-menu-item" href="#" title="Second branch"><span class="vui-nav-menu-label">Second branch</span></a></li>
        </ul>
      </details>
    </li>
  </ul>
</nav>
```

- A `<nav aria-label>` holding `<ul>` lists of links. Not the Dropdown menu (action buttons in a popover): no `role="menu"`; people Tab through the links like any others.
- The page you are on has `aria-current="page"` on its link: a `primary-soft` fill, bold text and the hoa thị, not colour alone.
- A titled group: `<p class="vui-nav-menu-title" id>` then `<ul aria-labelledby>`, so screen readers read the group's name.
- Sub-lists use `<details class="vui-nav-menu-sub">` with `<summary class="vui-nav-menu-item">` as the row that opens it; Enter and Space work out of the box. Add `open` to the group holding the current page.
- An icon (`svg` or `.vui-nav-menu-icon`) goes before the label `.vui-nav-menu-label`, with `aria-hidden="true"`.
- `data-collapsed`: icons only; labels and titles are still read out. An item without an icon (often a sub-item) shows the first letter of its label; the current page also gets a cinnabar frame. Mouse users can't see the labels: set `title` to the label on each item (React does it), or add a Tooltip.
- On phones, put the menu in the Drawer that the Navbar opens.
- Shape: items have `--vui-radius-sm` corners; high-contrast mode fills the current page with the system Highlight colour.

React (`npx shadcn add @vui/nav-menu`):

```tsx
import { NavMenu, NavMenuGroup, NavMenuItem, NavMenuSub } from '@/components/ui/nav-menu'

<NavMenu label='Vạn family tree'>
  <NavMenuGroup>
    <NavMenuItem render={<NextLink href='/' />} icon={<HouseIcon />} current>Overview</NavMenuItem>
    <NavMenuItem render={<NextLink href='/anniversaries' />} icon={<CalendarIcon />}>Death anniversaries</NavMenuItem>
  </NavMenuGroup>
  <NavMenuGroup title='Branches'>
    <NavMenuSub label='Eldest branch' icon={<TreeIcon />} open>
      <NavMenuItem href='/eldest/4'>Generation 4</NavMenuItem>
      <NavMenuItem href='/eldest/5'>Generation 5</NavMenuItem>
    </NavMenuSub>
  </NavMenuGroup>
</NavMenu>
```

- `NavMenu`: `label` names it (default "Mục lục"), `collapsed` keeps the icons only (an item without one shows its first letter; labels become `title`).
- `NavMenuGroup`: one `<ul>`; `title` adds a title that names the list.
- `NavMenuItem`: `render` takes your router's link, default `<a>`; `current` sets `aria-current="page"`; `icon` is hidden from screen readers.
- `NavMenuSub`: a `<details>` with `label`, `icon`; `open` starts it open.

## Megamenu

A wide panel of links in columns, opened from an item of the Navbar.

```html
<header class="vui-navbar">
  <div class="vui-navbar-start"><a class="vui-navbar-brand" href="#">Vạn family</a></div>
  <nav class="vui-navbar-center" aria-label="Main">
    <ul class="vui-navbar-links">
      <li><a class="vui-navbar-link" href="#">Home</a></li>
      <li>
        <button class="vui-navbar-link vui-megamenu-trigger" type="button" popovertarget="mm-gia-pha">Family tree <svg class="vui-megamenu-chevron" viewBox="0 0 12 12" aria-hidden="true"><path d="m2.5 4.5 3.5 3.5 3.5-3.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
        <div class="vui-megamenu" id="mm-gia-pha" popover>
        <div class="vui-megamenu-group">
          <p class="vui-megamenu-title" id="mm-gia-pha-g1">The tree</p>
          <ul aria-labelledby="mm-gia-pha-g1">
            <li><a class="vui-megamenu-link" href="#" aria-current="page"><span class="vui-megamenu-label">Chart</span><span class="vui-megamenu-text">The whole clan on one page</span></a></li>
            <li><a class="vui-megamenu-link" href="#"><span class="vui-megamenu-label">By generation</span><span class="vui-megamenu-text">From the first to the fourteenth</span></a></li>
          </ul>
        </div>
        <div class="vui-megamenu-group">
          <p class="vui-megamenu-title" id="mm-gia-pha-g2">Branches</p>
          <ul aria-labelledby="mm-gia-pha-g2">
            <li><a class="vui-megamenu-link" href="#"><span class="vui-megamenu-label">Eldest branch</span><span class="vui-megamenu-text">48 people</span></a></li>
            <li><a class="vui-megamenu-link" href="#"><span class="vui-megamenu-label">Second branch</span><span class="vui-megamenu-text">31 people</span></a></li>
            <li><a class="vui-megamenu-link" href="#"><span class="vui-megamenu-label">Third branch</span><span class="vui-megamenu-text">27 people</span></a></li>
          </ul>
        </div>
        <div class="vui-megamenu-group">
          <p class="vui-megamenu-title" id="mm-gia-pha-g3">Archive</p>
          <ul aria-labelledby="mm-gia-pha-g3">
            <li><a class="vui-megamenu-link" href="#"><span class="vui-megamenu-label">The Hán genealogy</span><span class="vui-megamenu-text">The 1921 copy</span></a></li>
            <li><a class="vui-megamenu-link" href="#"><span class="vui-megamenu-label">Photos of the clan house</span><span class="vui-megamenu-text">From 1960 to today</span></a></li>
          </ul>
        </div>
        </div>
      </li>
      <li><a class="vui-navbar-link" href="#">Anniversaries</a></li>
    </ul>
  </nav>
  <div class="vui-navbar-end"></div>
</header>
```

- For a Navbar item with many pages under it that fall into 2 to 4 groups. A few links: use a Dropdown menu or put them on the Navbar.
- It follows the WAI-ARIA disclosure navigation pattern, not `role="menu"`: a `<button class="vui-navbar-link vui-megamenu-trigger" popovertarget="…">` in a Navbar `<li>`, followed by `<div class="vui-megamenu" popover>`. Plain links inside; Tab walks through them.
- Each column is a `<div class="vui-megamenu-group">` with a `<p class="vui-megamenu-title" id>` and a `<ul aria-labelledby>`. Each `vui-megamenu-link` has a name (`vui-megamenu-label`) and, when it helps, one short line of description (`vui-megamenu-text`).
- Keyboard (the native `popover` attribute, no script): Enter or Space on the button opens the panel, Tab goes into the links, Esc or a click outside closes it and focus goes back to the button. The browser tells screen readers whether the button is expanded (as `aria-expanded` would). It does not open on hover: nothing pops up by accident, and it works on phones.
- The page you are on: `aria-current="page"` on its link (a pale cinnabar fill, a cinnabar name, a hoa thị at the end).
- Narrow screens: the panel is never wider than the window, its columns stack into one and it scrolls. When the Navbar folds its links into a Drawer (narrower than 36rem), put the same links in a Nav menu with sub-lists that open and close.
- Place: with CSS anchor positioning the panel sits right under the button, centred on it and kept inside the window; without, it shows in the middle of the screen (opening, closing and focus work the same).
- Shape: large eave corners (`--vui-mai-radius-lg`), even `--vui-radius-sm` on the links.

React (`npx shadcn add @vui/megamenu`):

```tsx
import { Megamenu, MegamenuGroup, MegamenuLink } from '@/components/ui/megamenu'

<NavbarCenter label='Main'>
  <NavbarLink href='/'>Home</NavbarLink>
  <Megamenu title='Family tree'>
    <MegamenuGroup title='The tree'>
      <MegamenuLink href='/chart' description='The whole clan on one page' current>Chart</MegamenuLink>
      <MegamenuLink href='/generations'>By generation</MegamenuLink>
    </MegamenuGroup>
    <MegamenuGroup title='Branches'>
      <MegamenuLink render={<NextLink href='/eldest' />}>Eldest branch</MegamenuLink>
    </MegamenuGroup>
  </Megamenu>
</NavbarCenter>
```

- `Megamenu`: `title` (the words on the button), `open` + `onOpenChange` (controlled), `triggerClassName` and `triggerProps` (other props of the button: `data-*`, `aria-label`, `onClick`); `className` and other props go to the panel. It renders the `<li>`, the button (with `aria-expanded`, `aria-controls`) and the panel.
- `MegamenuGroup`: `title`. `MegamenuLink`: the name is its children, `description`, `current`; your router's link goes in `render`. Following a link closes the panel.

## Dock

The bar at the bottom of a phone screen: 3 to 5 main places.

```html
<nav class="vui-dock" aria-label="Main">
  <ul class="vui-dock-list">
    <li><a class="vui-dock-item" href="#" aria-current="page"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 11 12 4l9 7"/><path d="M5 10v9h14v-9"/></svg><span class="vui-dock-label">Family tree</span></a></li>
    <li><a class="vui-dock-item" href="#"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="8" r="3"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6"/><path d="M16 5.5a3 3 0 0 1 0 5.5M21 20c0-2.6-1.6-4.8-4-5.6"/></svg><span class="vui-dock-label">Relatives</span></a></li>
    <li><a class="vui-dock-item" href="#"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4"/></svg><span class="vui-dock-label">Anniversaries</span></a></li>
    <li><a class="vui-dock-item" href="#"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="3.5"/><path d="M5 20c0-3.9 3.1-7 7-7s7 3.1 7 7"/></svg><span class="vui-dock-label">Me</span></a></li>
  </ul>
</nav>
```

- For the 3 to 5 main places of an app on a phone, each an icon and a short label (a word or two). More than that goes behind a "More" item or in a Drawer. Wide screens use the Navbar or the Nav menu: hide the Dock there with your page's media query.
- `<nav class="vui-dock" aria-label="…">` holds a `<ul class="vui-dock-list">`; each item is an `<a class="vui-dock-item">` (or a `<button>` when it opens something instead of going to a page) with an `aria-hidden="true"` icon and a `<span class="vui-dock-label">`. Always with words: an icon alone is not enough.
- Where you are: `aria-current="page"`. It differs by the pale ground behind its icon, the text colour and the icon colour, not colour alone.
- The Dock is `position: sticky`, not `fixed`: put it last in the page (or in the scrolling area) and make the page at least as tall as the screen (`min-block-size: 100dvh`, the main content `flex: 1`). It stays at the bottom while the page scrolls and sits after the last line at the end, so it never covers content.
- The device's safe area: the Dock keeps `env(safe-area-inset-bottom)` clear; the page needs `<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">` for that value to apply.
- Each item is 56px tall and at least 44px wide. Keyboard: Tab through the items like any link.
- Shape: the focus ring has small corners (`--vui-radius-sm`); forced colours replace the ground with a frame round the icon.

React (`npx shadcn add @vui/dock`):

```tsx
import { Dock, DockItem } from '@/components/ui/dock'

<Dock label='Main'>
  <DockItem href='/' icon={<Home />} current>Family tree</DockItem>
  <DockItem href='/relatives' icon={<Users />}>Relatives</DockItem>
  <DockItem icon={<Menu />} onClick={openMore}>More</DockItem>
</Dock>
```

- `Dock`: `label` names the navigation (default "Chính"); other props go to the `<nav>`.
- `DockItem`: `icon`, `current`, the label is its children. With `href` it is a link, without one a button. Your router's link goes in `render`: `<DockItem render={<NextLink href='/' />} icon={<Home />}>Family tree</DockItem>`.

## FAB

A floating button in the corner of the screen for the main action, alone or opening a few actions (a speed dial).

```html
<div class="vui-fab">
  <button class="vui-btn vui-fab-trigger" data-variant="primary" data-icon type="button" popovertarget="fab-them" aria-label="Add"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></button>
  <div class="vui-fab-actions" id="fab-them" popover role="group" aria-label="Add">
    <button class="vui-fab-action" type="button" popovertarget="fab-them" popovertargetaction="hide"><span class="vui-fab-label">Add a person</span><span class="vui-fab-icon"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="3.5"/><path d="M5 20c0-3.9 3.1-7 7-7s7 3.1 7 7"/></svg></span></button>
    <button class="vui-fab-action" type="button" popovertarget="fab-them" popovertargetaction="hide"><span class="vui-fab-label">Add an anniversary</span><span class="vui-fab-icon"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4"/></svg></span></button>
    <button class="vui-fab-action" type="button" popovertarget="fab-them" popovertargetaction="hide"><span class="vui-fab-label">Add a photo</span><span class="vui-fab-icon"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 16 5-5 4 4 3-3 6 6"/></svg></span></button>
  </div>
</div>
```

- One FAB per screen at most, for that screen's main job ("Add a person"). Not for destructive or rare actions. A screen that already has a clear main button in the page needs no FAB.
- The button is a primary Button with the `vui-fab-trigger` class (56px), inside `<div class="vui-fab">`. Icon only: it must have an `aria-label`.
- Speed dial: the button's `popovertarget` points at `<div class="vui-fab-actions" popover role="group" aria-label="…">`. Each action is a `<button class="vui-fab-action">` with its words in `vui-fab-label` (required) and a `vui-fab-icon`; add `popovertarget` + `popovertargetaction="hide"` so choosing one closes the dial. 2 to 5 actions of one kind; more than that opens a Drawer or a page.
- Keyboard (the native `popover` attribute, no script): Enter or Space opens, Tab walks the actions, Esc or a click outside closes and focus goes back to the button. While open, the plus turns into a cross.
- Place: `.vui-fab` is `position: sticky` in the end corner. Put it last in the page, right before the Dock when there is one (it stands above the Dock by itself). It floats over the page while it scrolls and, at the end, rests in its own row after the last line, so it covers no content; it also keeps out of the device's safe area (`env(safe-area-inset-*)`).
- Browsers without CSS anchor positioning: the actions show in the bottom corner of the window, above where the button is.
- Target size: the button is 56px, each action 44px tall.
- Shape: the button wears eave corners (`--vui-mai-radius-md`) and keeps Button's beam.

React (`npx shadcn add @vui/fab`):

```tsx
import { Fab, FabAction } from '@/components/ui/fab'

<Fab label='Add'>
  <FabAction icon={<User />} onClick={addPerson}>Add a person</FabAction>
  <FabAction icon={<Calendar />} onClick={addAnniversary}>Add an anniversary</FabAction>
</Fab>

<Fab label='Add a person' showLabel onClick={addPerson} />
```

- `Fab`: `label` (the name of the button and of the group of actions), `icon` (a plus by default), `showLabel` shows the words next to the icon. With `FabAction` inside, the button opens the speed dial; without, it acts itself through `onClick`. `className` and other props go to the button, `wrapClassName` to the wrapper.
- `FabAction`: `icon`, the words are its children, `onClick`; choosing it closes the dial.

## Link

A link in running text: always underlined, lotus pink once visited.

```html
<p style="margin:0;max-width:34rem">The founder's death anniversary falls on the 10th of the third lunar month. See the <a class="vui-link" href="#">eldest branch's family tree</a> to find who keeps the altar this year, or <a class="vui-link" href="https://en.wikipedia.org/wiki/Genealogy">read more about genealogy</a>.</p>
```

- `vui.css` already styles every `<a>` this way. `.vui-link` is for pages that load `components.css` only, or to bring the link look back inside a component.
- Always underlined, so a link differs from the text around it by more than colour (WCAG 1.4.1). On hover the underline gets thicker and fully coloured.
- Visited: lotus pink text (`highlight-default`). Focus: the focus ring around the text.
- The link's words say where it leads ("eldest branch's family tree"), never "click here".
- Links in navigation, buttons and cards have their own look (Navbar, Nav menu, Breadcrumb); a link that looks like a button uses `buttonProps()`.
- High-contrast mode uses the system LinkText and VisitedText colours.

React (`npx shadcn add @vui/link`):

```tsx
import { Link } from '@/components/ui/link'

<Link href='/eldest'>eldest branch's family tree</Link>
<Link render={<NextLink href='/eldest' />}>eldest branch's family tree</Link>
```

- `render`: swaps the `<a>` for your router's link (e.g. Next.js `Link`); the class and props are merged in.
- Takes every `<a>` prop and `ref`.

## Skip link

The first link of the page, seen only on keyboard focus: past the top bar and the menu, to the main content.

```html
<a class="vui-skip-link" href="#content">Skip to main content</a>
<header class="vui-navbar">…</header>
<main id="content" tabindex="-1">…</main>
```

- Make it the first element of the page, before the top bar. One per page.
- It leads to `<main>`, which has an `id` and `tabindex="-1"` so that it can take the focus.
- Keep it outside any box with `transform` or `contain`, so it sits in the corner of the screen, not of the box.
- With a sticky top bar, give the target a `scroll-margin-top` of the bar's height, so the bar does not cover the start of the content.
- Once shown, it sits over a sticky bar, with a clear focus ring in both themes.
- Meets WCAG 2.4.1 (Bypass Blocks).

React (`npx shadcn add @vui/skip-link`):

```tsx
import { SkipLink } from '@/components/ui/skip-link'

<SkipLink href='#content' />
<Header />
<main id='content'>…</main>
```

- `href`: `#` and the id of the content. If the target cannot take the focus yet, the component adds `tabindex="-1"` to it.
- It says "Tới nội dung chính", or "Skip to main content" inside `<VuiProvider locale='en'>`. Pass `children` to change the words.
- It moves the focus and leaves the address alone, so your router does not navigate.
- Takes every `<a>` prop and `ref`.

## Tabs

Views of the same thing, one at a time.

```html
<div class="vui-tabs" style="width:100%">
  <div class="vui-tablist" role="tablist" aria-label="Person's profile">
    <button class="vui-tab" role="tab" id="tab-1" aria-selected="true" aria-controls="panel-1" type="button">Details</button>
    <button class="vui-tab" role="tab" id="tab-2" aria-selected="false" aria-controls="panel-2" tabindex="-1" type="button">Descendants <span class="vui-badge" data-tone="neutral">7</span></button>
    <button class="vui-tab" role="tab" id="tab-3" aria-selected="false" aria-controls="panel-3" tabindex="-1" type="button">Photos</button>
  </div>
  <div class="vui-tabpanel" role="tabpanel" id="panel-1" aria-labelledby="tab-1" tabindex="0">Vạn Văn Minh, 4th generation. Born in the year of the Dragon (1928) in Phú Thọ.</div>
  <div class="vui-tabpanel" role="tabpanel" id="panel-2" aria-labelledby="tab-2" tabindex="0" hidden>7 descendants over 3 generations: 2 children, 4 grandchildren, 1 great-grandchild.</div>
  <div class="vui-tabpanel" role="tabpanel" id="panel-3" aria-labelledby="tab-3" tabindex="0" hidden>No photos yet. Add one for the whole family to see.</div>
</div>
```

```js
// Arrow keys, Home and End move between tabs and the panel follows (WAI-ARIA tabs pattern)
for (const list of document.querySelectorAll('.vui-tablist[role=tablist]')) {
  const tabs = [...list.querySelectorAll('[role=tab]')]
  const select = (tab) => {
    for (const t of tabs) {
      const on = t === tab
      t.setAttribute('aria-selected', on)
      t.tabIndex = on ? 0 : -1
      document.getElementById(t.getAttribute('aria-controls')).hidden = !on
    }
    tab.focus()
  }
  list.addEventListener('click', (event) => {
    const tab = event.target.closest('[role=tab]')
    if (tab) select(tab)
  })
  list.addEventListener('keydown', (event) => {
    const i = tabs.indexOf(document.activeElement)
    const back = getComputedStyle(list).direction === 'rtl' ? 'ArrowRight' : 'ArrowLeft'
    const next = back === 'ArrowLeft' ? 'ArrowRight' : 'ArrowLeft'
    const to = { Home: 0, End: tabs.length - 1, [back]: i - 1, [next]: i + 1 }[event.key]
    if (to === undefined || i < 0) return
    event.preventDefault()
    select(tabs[(to + tabs.length) % tabs.length])
  })
}
```

- Tabs are equals, views of one thing. Steps in a sequence are not tabs.
- Short noun labels, optionally with a count Badge.
- The chosen tab is in full-strength text with a cinnabar rule under it: not colour alone.
- Keyboard follows the WAI-ARIA tabs pattern: left/right arrows switch tabs (the panel follows), Home/End jump to the first/last, Tab moves into the panel. Only the chosen tab is in the Tab order (`tabindex="-1"` on the others). Plain HTML needs the script above; the React version (Base UI) has it built in.
- Each tab points at its panel (`aria-controls`); hidden panels get `hidden`. Name the `tablist` with `aria-label`.
- Many tabs on a phone: the tab bar scrolls sideways, with a thin scrollbar to show there are more.
- A tab that can't be used yet: `disabled` (React: Base UI sets `aria-disabled`), faded text and a `not-allowed` cursor; arrow keys still reach it, so people know it is there.
- Vertical tabs: `data-orientation="vertical"` on `.vui-tabs` and `aria-orientation="vertical"` on the `tablist`. The tabs stand in a column at the start, the rule moves to the edge next to the panel; up / down arrows switch tabs (plain HTML: the script reads `aria-orientation` and uses ArrowUp / ArrowDown). For wide settings pages, not for phones.

React (`npx shadcn add @vui/tabs`):

```tsx
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'

<Tabs defaultValue='details'>
  <TabsList aria-label="Person's profile">
    <TabsTrigger value='details'>Details</TabsTrigger>
    <TabsTrigger value='descendants'>Descendants</TabsTrigger>
  </TabsList>
  <TabsContent value='details'>…</TabsContent>
  <TabsContent value='descendants'>…</TabsContent>
</Tabs>
```

- `Tabs` carries the `vui-tabs` class; every part takes `className` and the Base UI props: `value` + `onValueChange` (controlled), `orientation='vertical'`, `disabled` on a `TabsTrigger`.
- `TabsList` has `activateOnFocus` on by default: arrow keys switch the tab at once. `activateOnFocus={false}` when a panel is heavy (it loads): arrows only move focus, Enter or Space picks.

## Accordion

Sections that open and close: frequently asked questions, long settings.

```html
<div class="vui-accordion" style="width:100%">
  <details class="vui-accordion-item" name="faq" open><summary><h3>Who can see the family tree?</h3></summary><div class="vui-accordion-body">Only the people you invite. You choose who can edit and who can only view.</div></details>
  <details class="vui-accordion-item" name="faq"><summary><h3>Can I print it?</h3></summary><div class="vui-accordion-body">Yes: A3 or A1, landscape or portrait.</div></details>
  <details class="vui-accordion-item" name="faq"><summary><h3>Which calendar do memorial days use?</h3></summary><div class="vui-accordion-body">The lunar calendar, with this year's solar date beside it.</div></details>
</div>
```

- Native `<details>`/`<summary>`: keyboards, screen readers and find-in-page (Ctrl+F) all work, with no script.
- Give items the same `name` and opening one closes the others.
- Each title is a heading inside `<summary>` (`<summary><h3>…</h3></summary>`, at the level the page needs): screen reader users jump between questions with the heading key. Only text in the heading; no links or buttons inside `<summary>`.
- Each title is a question or section name, clear enough that people know what is inside before opening it.
- Don't hide what everyone needs in an accordion.
- Shape: the focus ring of an item's title has small corners (`--vui-radius-sm`).

React (`npx shadcn add @vui/accordion`):

```tsx
import { Accordion, AccordionItem } from '@/components/ui/accordion'

<Accordion>
  <AccordionItem name='faq' title='Who can see the family tree?' open>
    Only the people you invite.
  </AccordionItem>
  <AccordionItem name='faq' title='Can I print it?'>Yes: A3 or A1.</AccordionItem>
</Accordion>
```

- `AccordionItem`: the `title` sits in a level 3 heading; `headingLevel` (`2` to `6`) sets the level the page needs, `headingLevel={false}` leaves the heading out. `name`, `open` and other props go to the `<details>`.

## Collapsible

One region that opens and closes under its button. Several titled sections in a row: Accordion.

```html
<details class="vui-collapsible">
  <summary class="vui-collapsible-trigger">Xem 3 đời trước</summary>
  <div class="vui-collapsible-panel">…</div>
</details>
```

- No script; find-in-page opens a closed `<details>` by itself. The button's words say what is inside, not just "Xem thêm".
- Don't hide what most people need, or form errors, in it.

React (`npx shadcn add @vui/collapsible`):

```tsx
import { Collapsible, CollapsiblePanel, CollapsibleTrigger } from '@/components/ui/collapsible'

<Collapsible>
  <CollapsibleTrigger>Xem 3 đời trước</CollapsibleTrigger>
  <CollapsiblePanel hiddenUntilFound>…</CollapsiblePanel>
</Collapsible>
```

- Base UI Collapsible: `button[aria-expanded]`, the panel slides by `--collapsible-panel-height` (no motion with reduced motion). `open` / `defaultOpen` / `onOpenChange` / `disabled` on the root; `keepMounted` or `hiddenUntilFound` on the panel.

## Scroll area

A box that scrolls with thin bars in the theme's colours.

```html
<div class="vui-scroll-area" role="region" aria-label="Con cháu đời thứ 6" tabindex="0" style="--vui-scroll-area-max: 12rem">…</div>
```

- Plain HTML keeps the browser's bars, coloured (`scrollbar-color`); `tabindex="0"` + `role="region"` + `aria-label` so the keyboard can scroll it. Height limit: `--vui-scroll-area-max`.
- Not for the page's main content, not nested; nothing important hidden at the bottom.

React (`npx shadcn add @vui/scroll-area`):

```tsx
import { ScrollArea } from '@/components/ui/scroll-area'

<ScrollArea label='Con cháu đời thứ 6' maxHeight='12rem'>…</ScrollArea>
```

- Base UI ScrollArea: draws its own bars (`.vui-scroll-area-bar` / `-thumb`, shown on hover or while scrolling); the viewport takes focus only when it overflows. `label` → `role="region"`; `orientation` `'vertical'` (default), `'horizontal'`, `'both'`.

## Resizable

Panes side by side or stacked, with a handle between each two. A pane's size is its `flex-grow`, in percent.

```html
<div class="vui-resizable" data-orientation="horizontal" style="block-size: 24rem">
  <div class="vui-resizable-panel" id="rs-chi" style="flex-grow: 30">…</div>
  <div class="vui-resizable-handle" role="separator" tabindex="0" aria-orientation="vertical" aria-controls="rs-chi"
    aria-label="Đổi cỡ khung: Các chi" aria-valuenow="30" aria-valuemin="20" aria-valuemax="60"></div>
  <div class="vui-resizable-panel" style="flex-grow: 70">…</div>
</div>
```

- Plain HTML needs a script (the docs page has a short one): on `pointerdown` capture the pointer and turn the distance moved into percent (the two panes' percent over their width together); ← → / ↑ ↓ step by 5, Home / End go to `aria-valuemin` / `aria-valuemax`; write the two `flex-grow`s and `aria-valuenow`. On a right-to-left page reverse the horizontal direction.
- The handle is the WAI-ARIA window splitter: focusable `role="separator"`, `aria-valuenow` = the size of the pane before it, `aria-controls` = that pane, `aria-orientation` across the group's direction (`vertical` for panes side by side), and a name.
- `data-orientation="vertical"` stacks the panes and needs a height. A folded pane gets `data-collapsed` (not displayed). Padding goes on an element inside a pane. A group nested in a pane fills it.
- For long working screens (list beside detail, editor beside preview); a fixed layout uses a grid. On phones stack the panes instead.

React (`npx shadcn add @vui/resizable`):

```tsx
import { Resizable, ResizablePanel } from '@/components/ui/resizable'

<Resizable style={{ blockSize: '24rem' }} onSizesChange={saveSizes}>
  <ResizablePanel defaultSize={30} min={20} max={50} collapsible label='Các chi'>…</ResizablePanel>
  <ResizablePanel min={40}>…</ResizablePanel>
</Resizable>
```

- No dependency. `Resizable` adds the handles itself; its direct children must be `ResizablePanel`s. `defaultSize` / `min` (10) / `max` (100) in percent; panes without `defaultSize` share the rest. A handle changes only its two neighbours.
- `collapsible`: folds when dragged past half the minimum, on the arrow key after the minimum, on Home / End, or with Enter (Enter again restores the size). Double click on a handle restores the first sizes.
- `orientation='vertical'`, `step` (arrow key step, 5), `onSizesChange(sizes)` to save the layout, `locale='en'` / `labels={{ resize }}` for the handles' names.

## Steps

Where a task of several steps has got to. It only shows progress; moving between steps is the page's job.

```html
<ol class="vui-steps" aria-label="Register for the clan anniversary">
  <li class="vui-step" data-status="done">
    <span class="vui-step-marker" aria-hidden="true"></span>
    <span class="vui-step-body"><span class="vui-step-title">Branch<span class="vui-sr-only">, done</span></span><span class="vui-step-hint">Eldest branch</span></span>
  </li>
  <li class="vui-step" aria-current="step">
    <span class="vui-step-marker" aria-hidden="true"></span>
    <span class="vui-step-body"><span class="vui-step-title">Anniversary date</span></span>
  </li>
  <li class="vui-step">
    <span class="vui-step-marker" aria-hidden="true"></span>
    <span class="vui-step-body"><span class="vui-step-title">Confirm</span></span>
  </li>
</ol>
```

- Status: `data-status="done"` (tick on rice green), `data-status="danger"` (danger border and `!`), current = `aria-current="step"` (cinnabar), nothing = not reached. Numbers count themselves.
- The marker is hidden from screen readers: a done or error step adds `<span class="vui-sr-only">, done</span>` after its title.
- Horizontal for 3–5 short steps; many steps, long titles or narrow screens → `data-orientation="vertical"`.
- `data-variant="bac-thang"` (React `variant='bac-thang'`): rice terraces, each step standing on a plot one level higher than the last (up to the 8th): bare earth with a dashed edge until reached, flooded with a cinnabar bank while current, rows of green rice when done. Works vertical too (plots step down and inwards).

React (`npx shadcn add @vui/steps`):

```tsx
import { Step, Steps } from '@/components/ui/steps'

<Steps aria-label='Register for the clan anniversary' labels={{ done: 'done', danger: 'has an error' }}>
  <Step status='done' title='Branch' hint='Eldest branch' />
  <Step status='current' title='Anniversary date' />
  <Step title='Confirm' />
</Steps>
```

- `status`: `'done'` | `'current'` | `'upcoming'` (default) | `'danger'`; `current` marks the step you are on when its status is `'danger'`. Hidden status words default to Vietnamese ("đã xong", "có lỗi"): set them once with `labels={{ done, danger }}` on `Steps`, or per step with `statusText`. `Steps` takes `orientation` and `variant`.

## Breadcrumb

Where this page sits in the site.

```html
<nav class="vui-breadcrumb" aria-label="Breadcrumb">
  <ol>
    <li><a href="#">Home</a></li>
    <li><a href="#">Vạn family</a></li>
    <li><a href="#">Generation 5</a></li>
    <li><span aria-current="page">Vạn Thị Lan</span></li>
  </ol>
</nav>
```

- For deep structures. A site one or two levels deep doesn't need one.
- The last item is the current page: not a link, with `aria-current="page"`.
- Links are underlined, so they differ from the current page by more than weight. The `/` is drawn by CSS and not read out: the `<ol>` already tells how many items there are.
- On phones, keeping only the parent ("← Generation 5") is often enough.
- Shape: the focus ring of a link has very small corners (`--vui-radius-xs`).

React (`npx shadcn add @vui/breadcrumb`):

```tsx
import { Breadcrumb } from '@/components/ui/breadcrumb'

<Breadcrumb
  label='Breadcrumb'
  items={[
    { label: 'Home', href: '/' },
    { label: 'Vạn family', href: '/van' },
    { label: 'Vạn Thị Lan' }
  ]}
  render={(props) => <Link {...props} />}
/>
```

- `render`: your router's link (e.g. Next.js `Link`) for every item, like `render` elsewhere: a function given `href` and `children`, or an element. Default `<a>`.
- The last item is the current page. On a page that is not in `items` itself, give the last item `current: false`: it stays a link to the page above.
- Takes the `<nav>` props and `ref`; `label` names the navigation (default "Đường dẫn").

## Pagination

Moves through a long list one page at a time.

```html
<nav class="vui-pagination" aria-label="Pagination">
  <ul>
    <li><a class="vui-page" data-step href="#" rel="prev"><span class="vui-page-arrow" aria-hidden="true">←</span> Previous</a></li>
    <li><a class="vui-page" href="#" aria-label="Page 1">1</a></li>
    <li><span class="vui-page-gap" aria-hidden="true">…</span></li>
    <li><a class="vui-page" href="#" aria-label="Page 4">4</a></li>
    <li><a class="vui-page" href="#" aria-label="Page 5" aria-current="page">5</a></li>
    <li><a class="vui-page" href="#" aria-label="Page 6">6</a></li>
    <li><span class="vui-page-gap" aria-hidden="true">…</span></li>
    <li><a class="vui-page" href="#" aria-label="Page 20">20</a></li>
    <li><a class="vui-page" data-step href="#" rel="next">Next <span class="vui-page-arrow" aria-hidden="true">→</span></a></li>
  </ul>
</nav>
```

- Real links (`<a href>`), so pages open in new tabs and can be shared.
- Always the first page, the last page and one page either side of the current one.
- Arrows stay out of the name that is read (`aria-hidden`); the links carry `rel="prev"` / `rel="next"`. On the first (or last) page, Previous (or Next) is not a link: `<span class="vui-page" data-step data-disabled aria-hidden="true">` keeps its place for the eye and is skipped by screen readers.
- Page numbers carry `aria-label="Page 5"`; the current page has `aria-current="page"`.
- When people look for one thing, prefer search and filters; for timelines and feeds, use "Show more".
- Shape: small corners on each page link (`--vui-radius-sm`).

React (`npx shadcn add @vui/pagination`):

```tsx
import { Pagination } from '@/components/ui/pagination'

<Pagination
  page={5}
  total={20}
  href={(n) => `/people?page=${n}`}
  labels={{ nav: 'Pagination', previous: 'Previous', next: 'Next', page: (n) => `Page ${n}` }}
  render={(props) => <Link {...props} />}
/>
```

- `page` is kept between 1 and `total`; with `total` below 1 nothing shows.
- `render`: your router's link for every page, like `render` elsewhere: a function given `href`, `className`, `rel`, `data-step`, `aria-label`, `aria-current`, `children` (pass them all on to the `<a>`), or an element. `labels` change the words (Vietnamese by default, English under `VuiProvider`).

## Table

Rows of data to compare.

```html
<div class="vui-table-wrap" role="region" aria-labelledby="tbl-cap" tabindex="0" style="width:100%">
  <table class="vui-table">
    <caption id="tbl-cap">Branches of the Vạn family</caption>
    <thead><tr><th scope="col">Branch</th><th scope="col">Head</th><th scope="col" data-align="end">People</th><th scope="col" data-align="end">Latest generation</th></tr></thead>
    <tbody>
      <tr><th scope="row">Eldest branch</th><td>Vạn Văn Minh</td><td data-align="end">48</td><td data-align="end">7</td></tr>
      <tr><th scope="row">Second branch</th><td>Vạn Văn Hùng</td><td data-align="end">31</td><td data-align="end">6</td></tr>
      <tr><th scope="row">Third branch</th><td class="vui-table-muted">Unknown</td><td data-align="end">12</td><td data-align="end">5</td></tr>
    </tbody>
  </table>
</div>
```

```js
// The frame can be focused only while it scrolls
for (const frame of document.querySelectorAll('.vui-table-wrap')) {
  new ResizeObserver(() => {
    if (frame.scrollWidth > frame.clientWidth) frame.tabIndex = 0
    else frame.removeAttribute('tabindex')
  }).observe(frame)
}
```

- Wrap it in `.vui-table-wrap`: wide tables scroll sideways on phones instead of squeezing columns.
- Numbers align right (`data-align="end"`) with even digits, so columns compare.
- The frame is a named `role="region"` (by the caption through `aria-labelledby`, else `aria-label`). The frame starts with `tabindex="0"`, so keyboard users can always scroll it, also before scripts run; the script above drops it while the table fits, so there is no extra Tab stop.
- Give it a `caption` or a nearby heading; column headers are `th scope="col"`, the first cell of each row is `th scope="row"`.
- Cells don't wrap, so columns stay straight and wide tables scroll. Long text cells (notes, addresses) take `data-wrap`.
- Say what an empty cell means ("Unknown") rather than leaving it blank or a dash.
- Shape: even corners on the frame (`--vui-radius-md`).

React (`npx shadcn add @vui/table`):

```tsx
import { Table } from '@/components/ui/table'

<Table caption='Branches of the Vạn family'>
  <thead><tr><th scope='col'>Branch</th><th scope='col' data-align='end'>People</th></tr></thead>
  <tbody><tr><th scope='row'>Eldest branch</th><td data-align='end'>48</td></tr></tbody>
</Table>
```

- Without a `caption`, give it a `label` (default "Bảng"). The frame gets `tabindex="0"` by itself while the table overflows (and on first render, before it is measured).
- `className`, `ref` and other props go to the `<table>`; the frame takes `wrapClassName` and `wrapProps` (`ref` too).
- `density='compact'` (HTML `data-density="compact"`): shorter rows.
- Sorting: `sort` + `onSortChange` (`{ column, direction: 'ascending' | 'descending' }` or `null`) and `<TableSortHeader column='people'>` in the header. The table never sorts: sort your rows by `sort`. HTML: `<th scope="col" aria-sort="ascending|descending|none"><button class="vui-table-sort" type="button">People<span class="vui-sr-only">, ascending</span></button></th>` (hidden text only on the sorted column).
- Row selection: `selected` + `onSelectedChange` (ids), `rowIds` (ids on screen); `<TableSelectAll />` as the first header cell, `<TableRow rowId>` with `<TableSelectCell label='Select Vạn Văn Minh' />` in each row. HTML: `th`/`td` with `class="vui-table-select"` holding an `input.vui-checkbox` with an `aria-label`; set `indeterminate` on the select-all box while only some are checked; `data-selected` on a selected `tr` (tint + cinnabar bar).
- Sticky: `sticky='header' | 'column' | 'both'`, `maxHeight` (24rem). HTML: `data-sticky="header column"` on the table, `--vui-table-max` on the frame.
- Empty: `<TableEmpty colSpan={3}><EmptyState title='No gifts yet' /></TableEmpty>` (HTML `tr.vui-table-empty > td[colspan]` holding `.vui-empty`). Loading: `loading` on Table (`aria-busy` + a status message) and `<TableLoadingRows columns={3} />` (HTML `tr.vui-table-loading[aria-hidden="true"]` with `.vui-skeleton[data-shape="text"]` cells, and `<span class="vui-sr-only" role="status">Loading data</span>` in the frame). `labels` sets the hidden texts (Vietnamese by default, English under `VuiProvider`).

## Tree view

Nested items that open and close: a family tree, folders. The line under each open item is the line of a phả đồ (the drawn tree of a gia phả).

```html
<!-- No script: nested <details> -->
<ul class="vui-tree">
  <li class="vui-tree-item">
    <details open>
      <summary class="vui-tree-row"><span class="vui-tree-toggle"></span><span class="vui-tree-label">Vạn Văn Lộc</span><span class="vui-tree-count">đời 4</span></summary>
      <ul class="vui-tree-group">
        <li class="vui-tree-item"><span class="vui-tree-row"><span class="vui-tree-toggle"></span><span class="vui-tree-label">Vạn Văn Minh</span></span></li>
      </ul>
    </details>
  </li>
</ul>

<!-- Full keyboard: WAI-ARIA tree + the script in the docs -->
<ul class="vui-tree" role="tree" aria-label="Mã nguồn của vui">
  <li class="vui-tree-item" role="treeitem" aria-expanded="false">
    <span class="vui-tree-row"><span class="vui-tree-toggle"></span><span class="vui-tree-icon" aria-hidden="true"><svg>…</svg></span><span class="vui-tree-label">src</span></span>
    <ul class="vui-tree-group" role="group">
      <li class="vui-tree-item" role="treeitem" aria-selected="true"><span class="vui-tree-row"><span class="vui-tree-toggle"></span><span class="vui-tree-label">base.css</span></span></li>
    </ul>
  </li>
</ul>
```

- Every row keeps `.vui-tree-toggle` (empty on leaves) so labels line up. `aria-expanded="false"` hides the item's group.
- Name the tree (`aria-label` / `aria-labelledby`). One Tab stop (roving `tabindex`); ↓ ↑, → opens / first child, ← closes / parent, Home / End, `*` opens siblings, typing jumps (marks folded). Enter selects and toggles, Space selects.
- Family chart: `data-variant="pha-do"` on `.vui-tree` (same markup, roles and keys, with or without script) draws a phả đồ top to bottom: small name cards with a vermilion tick, square lines parent → bar → each child; leaves hide their arrow. Wrap it in `overflow-x: auto` (it is as wide as its largest generation). Lines `--vui-tree-line`, space between generations `--vui-tree-gap`.
- Selected (single): pale cinnabar, bold, a hoa thị; multiple: `aria-multiselectable="true"` on the tree and a `.vui-tree-check` box per row. `aria-disabled` items stay focusable but are not selected.

React (`npx shadcn add @vui/tree`):

```tsx
import { Tree, type TreeNode } from '@/components/ui/tree'

const giaPha: TreeNode[] = [
  { id: 'loc', label: 'Vạn Văn Lộc', count: 'đời 4', children: [{ id: 'minh', label: 'Vạn Văn Minh' }] }
]

<Tree aria-label='Gia phả họ Vạn' items={giaPha} defaultExpanded={['loc']} onAction={(node) => open(node.id)} />
<Tree aria-label='Phả đồ họ Vạn' items={giaPha} variant='pha-do' defaultExpanded={['loc']} />
<Tree aria-label='Mời dự giỗ' items={giaPha} selectionMode='multiple' selected={ids} onSelectedChange={setIds} />
```

- Own code, not Base UI. `TreeNode`: `id`, `label`, `children`, `icon`, `count`, `disabled`, `textValue`. `variant` `list` (default) / `pha-do`. `selectionMode` `single` (default) / `multiple` (Space toggles, Shift + arrows add, Ctrl / ⌘ + A) / `none`. `selected` / `defaultSelected` / `onSelectedChange`, `expanded` / `defaultExpanded` / `onExpandedChange` (arrays of `id`), `onAction` on click or Enter. Only open branches are rendered.

## Stat

One figure to read at a glance: a label, a big value, a line under it, an optional trend.

```html
<dl class="vui-stats">
  <div class="vui-stat">
    <dt class="vui-stat-label">Festival visitors</dt>
    <dd class="vui-stat-value">12,480</dd>
    <dd class="vui-stat-desc"><span class="vui-stat-trend" data-trend="up">Up 8%</span> on last year</dd>
  </div>
  <div class="vui-stat">
    <dt class="vui-stat-label">Feast trays</dt>
    <dd class="vui-stat-value">64</dd>
    <dd class="vui-stat-desc"><span class="vui-stat-trend" data-trend="down">Down 4 trays</span></dd>
  </div>
</dl>
```

- A group is `dl.vui-stats` of `div.vui-stat`; one figure alone is `dl.vui-stat`. The group wraps when narrow (11rem per figure), dividers follow; `data-orientation="vertical"` stacks it.
- Trend `data-trend="up" | "down" | "flat"` adds an arrow and green / red, but the words ("Up", "Down", "No change") must be in the span: colour and arrow only repeat them. When up is bad (costs), skip `data-trend` and write the words.
- Icon: `<svg class="vui-stat-icon" aria-hidden="true">` inside the `dt`, shown at the top end.

React (`npx shadcn add @vui/stat`):

```tsx
import { Stat, Stats } from '@/components/ui/stat'

<Stats>
  <Stat label='Festival visitors' value='12,480' trend='up' change='8%' trendText='Up' description='on last year' />
</Stats>
```

- `Stat`: `label`, `value`, `description`, `icon`, `trend`, `change`, `trendText` (default "Tăng" / "Giảm" / "Không đổi", English under `VuiProvider`). `tone` (`accent`, `danger`) colours a figure that needs a look; `href` (or `render` for a router's link) makes the whole stat a link. Outside `Stats` it renders its own `<dl>`. `Stats` takes `orientation`.

## Charts: BarChart, LineChart, DonutChart, Sparkline

One SVG each on the `chart-*` tokens, no chart library. A name, a summary and a data table (for screen readers, or shown with `showTable`) are built in; series differ by shape or dashes as well as colour. For other chart types use a library with the colours from `tokens.js`.

React (`npx shadcn add @vui/bar-chart @vui/line-chart @vui/donut-chart @vui/sparkline`):

```tsx
import { BarChart } from '@/components/ui/bar-chart'
import { DonutChart } from '@/components/ui/donut-chart'
import { LineChart } from '@/components/ui/line-chart'
import { Sparkline } from '@/components/ui/sparkline'

<BarChart title='Thu chi 6 tháng qua' format='vnd' labels={months} series={[{ name: 'Thu', values: income }, { name: 'Chi', values: spending }]} />
<BarChart orientation='horizontal' showValues title='Đóng góp theo xóm' labels={hamlets} series={[{ name: 'Đóng góp', values }]} />
<LineChart area title='Khách theo tuần' labels={weeks} series={[{ name: 'Khách', values: [180, null, 210] }]} />
<DonutChart title='Chi phí giỗ tổ' format='vnd' centerValue='24,6 tr' centerLabel='đồng' items={[{ name: 'Lễ vật', value: 9_800_000 }]} />
<Sparkline label='Lượt xem 8 tuần qua' values={[31, 34, 30, 38]} />
```

- Compare amounts → BarChart (horizontal for long names; `stacked` when the series are parts of one total, the most important first); one total by state → SegmentBar; change over time → LineChart (1 to 4 series); parts of one total → DonutChart (2 to 6 parts); the trend beside a written figure → Sparkline.
- `format`: `'number'` (1.234,5), `'vnd'` (1.234.500 ₫; "1,2 tr" on the axis) or a function. `null` in `values` is a gap. `summary` says what to notice.
- Colours follow the order of the series; set `color` (1 to 8, or `'seq-1'` to `'seq-5'`) on a series to keep its colour when others hide. Never two axes in one chart.
- Plain HTML: `<figure class="vui-chart">` with `<figcaption><span class="vui-chart-title">`, an SVG `role="img"` whose groups carry `data-color="1"` (marks `.vui-chart-bar`, `.vui-chart-line[data-dash]`, `.vui-chart-slice`), and a table in `.vui-sr-only`. Copy a full sample from the docs page.

## VietQR

A bank transfer as a VietQR code (NAPAS / EMVCo), made in the browser. The code is for banking apps; the rows under it are for people (someone on their own phone cannot scan their own screen) and the `aria-label` for screen readers.

```html
<figure class="vui-vietqr">
  <svg class="vui-vietqr-code" role="img" viewBox="-4 -4 57 57"
    aria-label="Mã QR chuyển khoản: VietinBank, CT1111, 200.000 ₫, Ung ho dong bao">
    <path d="…"/> <!-- qrCode(vietQRPayload({…})).path; viewBox = -4 -4 size+8 size+8 -->
  </svg>
  <figcaption>
    <p class="vui-vietqr-title">Ủng hộ quỹ cứu trợ</p> <!-- optional -->
    <dl class="vui-vietqr-details">
      <div class="vui-vietqr-row"><dt>Ngân hàng</dt><dd>VietinBank</dd></div>
      <div class="vui-vietqr-row"><dt>Số tài khoản</dt><dd>CT1111</dd></div>
      <div class="vui-vietqr-row"><dt>Chủ tài khoản</dt><dd>BAN VAN DONG CUU TRO TRUNG UONG</dd></div>
      <div class="vui-vietqr-row"><dt>Số tiền</dt><dd class="vui-vietqr-amount">200.000 ₫</dd></div>
      <div class="vui-vietqr-row"><dt>Nội dung</dt><dd>Ung ho dong bao</dd></div>
    </dl>
  </figcaption>
</figure>
```

- `vietqr.ts` (`npx shadcn add @vui/vietqr-lib`), no dependency: `vietQRPayload({ bin, account, amount?, memo?, card? })` → the VietQR text with its CRC (`RangeError` on a BIN that is not 6 digits, an account that is not 1–19 letters and digits, an amount that is not a positive whole number, a message over 25 characters after the marks are removed, `VIETQR_MEMO_MAX`, the EMVCo limit for the field: keep messages short); `vietQRMemo(text)` → the message as the code carries it, without Vietnamese marks; `qrCode(text)` → `{ size, modules, path }` for any text up to 412 bytes.
- `bin` is the bank's 6-digit NAPAS code (Vietcombank `970436`, VietinBank `970415`, BIDV `970418`, Agribank `970405`, Techcombank `970407`, MB `970422`); vui ships no bank list. Never invent an account number: ask the user for theirs.
- With `amount` the code is one-time; without it the sender types the amount.
- Always show the rows and the account holder's name (the name is not in the code; the sender checks it against what their app shows). Show the message without marks, as `vietQRMemo` gives it.
- The code stays black on white with its 4-module margin in both themes: no recolouring, no logo in the middle.

React (`npx shadcn add @vui/vietqr`):

```tsx
import { VietQR } from '@/components/ui/vietqr'

<VietQR bin='970415' bankName='VietinBank' account='CT1111' accountName='BAN VAN DONG CUU TRO TRUNG UONG' amount={200000} memo='Ủng hộ đồng bào' />
```

`title` adds a line above the rows; `details={false}` hides the rows (the label still reads them); `labels` changes the Vietnamese row names. Invalid data renders `labels.invalid` in place of the code (the error goes to the console) instead of throwing: still validate user input first.

## List

Rows of people or things: start (avatar, icon), title and subtitle, end (value, button).

```html
<ul class="vui-list" aria-label="The fourth generation">
  <li class="vui-list-item">
    <span class="vui-list-start"><span class="vui-avatar" data-hue="son" role="img" aria-label="Nguyễn Văn An">A</span></span>
    <span class="vui-list-body"><span class="vui-list-title">Nguyễn Văn An</span><span class="vui-list-subtitle">Eldest branch</span></span>
    <span class="vui-list-end">1948</span>
  </li>
  <li><a class="vui-list-item" href="/people/lan" aria-current="page">
    <span class="vui-list-body"><span class="vui-list-title">Nguyễn Thị Lan</span></span>
    <svg class="vui-list-chevron" viewBox="0 0 16 16" aria-hidden="true"><path d="m6 3.5 4.5 4.5L6 12.5" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>
  </a></li>
</ul>
```

- `ul`, or `ol` when order matters. `.vui-list-item` is the row: on the `li`, or on the `a` / `button` inside it when the whole row opens something. Such a row holds no other link or button.
- `aria-current="page"` on the current row (link, button or plain `li`): a cinnabar beam at its start. A link that can't be opened: no `href`, `role="link" aria-disabled="true"`. `data-variant="plain"`: no tray (inside a Card).

React (`npx shadcn add @vui/list`):

```tsx
import { List, ListItem } from '@/components/ui/list'

<List aria-label='Getting ready for Tết'>
  <ListItem title='Wrap bánh chưng' subtitle='28th' end='40 cakes' href='/tasks/banh-chung' current />
  <ListItem title='Clean the altar' onClick={open} />
</List>
```

- `ListItem`: `title`, `subtitle`, `start`, `end`, `current`, `chevron` (arrow after the row); `href` → link row, `onClick` → button row, `render` for a router link; `disabled` disables a button and turns a link into an `aria-disabled` one with no `href`. `List`: `ordered`, `variant`.

## Timeline

Events in order, top to bottom or left to right.

```html
<ol class="vui-timeline" aria-label="Generations of the Nguyễn clan">
  <li class="vui-timeline-item" data-status="done">
    <span class="vui-timeline-marker" aria-hidden="true"></span>
    <div class="vui-timeline-content">
      <time class="vui-timeline-time">1802</time>
      <p class="vui-timeline-title">First generation<span class="vui-sr-only">, passed</span></p>
      <p class="vui-timeline-text">Settled in a riverside village.</p>
    </div>
  </li>
  <li class="vui-timeline-item" aria-current="true">
    <span class="vui-timeline-marker" aria-hidden="true"></span>
    <div class="vui-timeline-content"><time class="vui-timeline-time">2026</time><p class="vui-timeline-title">Fourteenth generation</p></div>
  </li>
</ol>
```

- Passed `data-status="done"` (cinnabar tile and line) with hidden words after the title, since the marker is only seen; now `aria-current="true"` (tile with a ring), nothing = to come.
- `data-align="alternate"`: content on both sides in turn, back to one side under 32rem. `data-orientation="horizontal"`: 3–6 short events sharing the width; it alternates too, and stands up as a vertical one under 32rem.
- `<time datetime>` for dates a machine can read; lunar dates stay a `span`.

React (`npx shadcn add @vui/timeline`):

```tsx
import { Timeline, TimelineItem } from '@/components/ui/timeline'

<Timeline aria-label='Generations of the Nguyễn clan' align='alternate' labels={{ done: 'passed' }}>
  <TimelineItem status='done' time='1802' dateTime='1802' title='First generation' description='Settled in a riverside village.' />
  <TimelineItem status='current' time='2026' title='Fourteenth generation' />
</Timeline>
```

- `Timeline`: `orientation` (`'vertical'` default, `'horizontal'`), `align` (`'start'`, `'alternate'`), `labels`. `TimelineItem`: `time` (a `<time>` with `dateTime`, else a `<span>`), `title`, `description` or children, `status` (`'done'`, `'current'`, `'upcoming'`), hidden words of a done item default to Vietnamese "đã qua": set them once with `labels={{ done }}` on `Timeline`, or per item with `statusText`.

## Chat bubble

One message in a conversation.

```html
<ol class="vui-chat-list" role="list" aria-label="Conversation with Nguyễn Văn An">
  <li><div class="vui-chat">
    <span class="vui-avatar vui-chat-avatar" data-size="sm" data-hue="son" aria-hidden="true">A</span>
    <div class="vui-chat-header">Nguyễn Văn An <time datetime="2027-02-04T21:14">21:14</time></div>
    <div class="vui-chat-bubble">When are we wrapping bánh chưng this year?</div>
  </div></li>
  <li><div class="vui-chat" data-side="end">
    <div class="vui-chat-header">You <time datetime="2027-02-04T21:15">21:15</time></div>
    <div class="vui-chat-bubble">The afternoon of the 28th.</div>
    <div class="vui-chat-footer">Seen</div>
  </div></li>
</ol>
```

- Order inside `vui-chat`: avatar, `vui-chat-header`, `vui-chat-bubble`, `vui-chat-footer`; only the bubble is required. `data-side="end"` for the reader's own messages; sides follow the writing direction.
- Say who speaks in words (the header, or `vui-sr-only`), and the delivery state in words in the footer; never by side, colour or ticks alone.
- Messages arriving live: put the list in a `role="log"` region.
- Shape: roof corners on top, a straight 2px bottom line and square bottom corners; no tail (the avatar shows who speaks).

React (`npx shadcn add @vui/chat-bubble`):

```tsx
import { ChatBubble, ChatList } from '@/components/ui/chat-bubble'

<ChatList>
  <li><ChatBubble name='Nguyễn Văn An' time='21:14' avatar={<Avatar name='Nguyễn Văn An' size='sm' decorative />}>…</ChatBubble></li>
  <li><ChatBubble side='end' name='You' time='21:15' status='Seen'>…</ChatBubble></li>
</ChatList>
```

## Stack

A few things laid one over the next like roof tiles, the first on top.

```html
<div class="vui-stack" data-direction="end" style="--vui-stack-offset: 1rem">
  <div class="vui-card">…</div>
  <div class="vui-card" aria-hidden="true">…</div>
  <div class="vui-card" aria-hidden="true">…</div>
</div>
```

- The first child is on top; DOM and reading order stay first to last (painting uses `order`, never `z-index`).
- `data-direction`: `down` (default), `up`, `end`, `start`: where the lower layers show. `--vui-stack-offset` (8px) is how much. Four layers show.
- Lower layers that only hint at "more" take `aria-hidden="true"` and hold no buttons or links. Content that must be read goes in a List instead.
- An overlapping row of avatars: `vui-avatar-group`.

React (`npx shadcn add @vui/stack`):

```tsx
import { Stack } from '@/components/ui/stack'

<Stack direction='end' offset='1rem'>…</Stack>
```

## Swap

One button that shows one of two faces: menu / close, sound on / off.

```html
<button class="vui-swap vui-btn" data-variant="quiet" data-icon type="button" aria-pressed="false" aria-label="Mute">
  <span class="vui-swap-off" aria-hidden="true"><!-- speaker icon --></span>
  <span class="vui-swap-on" aria-hidden="true"><!-- muted icon --></span>
</button>
<label class="vui-swap">
  <input type="checkbox" class="vui-sr-only">
  <span class="vui-sr-only">Pin this post</span>
  <span class="vui-swap-off" aria-hidden="true"><!-- hollow star --></span>
  <span class="vui-swap-on" aria-hidden="true"><!-- filled star --></span>
</label>
```

- The face follows `aria-pressed`, `aria-expanded` (menu buttons), `aria-checked`, or a checked checkbox inside a `label.vui-swap`. A script only changes the attribute.
- The name stays the same in both states ("Mute" + `aria-pressed`), never "Mute" / "Unmute".
- The faces differ in shape, not only colour. They fade; nothing turns or flips.
- A labelled setting is a Switch; one of several views is a ToggleGroup.

React (`npx shadcn add @vui/swap`):

```tsx
import { Swap } from '@/components/ui/swap'

<Swap className='vui-btn' data-variant='quiet' data-icon label='Mute' off={<SoundIcon />} on={<MutedIcon />} onPressedChange={setMuted} />
```

## Carousel

A row of slides that scrolls sideways and snaps, one at a time. It never moves by itself.

```html
<section class="vui-carousel" aria-roledescription="carousel" aria-label="Places and things">
  <div class="vui-carousel-track" tabindex="0">
    <div class="vui-carousel-slide" role="group" aria-roledescription="slide" aria-label="1 of 3">
      <img src="…" alt="…">
      <p class="vui-carousel-caption">Young rice at Mù Cang Chải. Photo: …</p>
    </div>
    <!-- more slides -->
  </div>
  <div class="vui-carousel-controls" hidden>
    <button class="vui-btn vui-carousel-prev" data-variant="secondary" data-icon type="button" aria-label="Previous picture"><!-- ‹ icon --></button>
    <div class="vui-carousel-dots" role="group" aria-label="Choose a picture">
      <button class="vui-carousel-dot" type="button" aria-label="Picture 1" aria-current="true"></button>
      <!-- one dot per slide -->
    </div>
    <button class="vui-btn vui-carousel-next" data-variant="secondary" data-icon type="button" aria-label="Next picture"><!-- › icon --></button>
  </div>
</section>
```

- Without a script it scrolls by swipe, scrollbar and arrow keys (the track has `tabindex="0"`). The controls stay `hidden` until a script wires them: buttons call `slide.scrollIntoView({ block: 'nearest', inline: 'start' })`, an `IntersectionObserver` on the track sets `aria-current="true"` on the dot in view and `aria-disabled="true"` on previous / next at the ends. The script is on the docs page.
- Never add a timer. Name every slide "n of total". Don't put what everyone needs in a later slide.
- `--vui-carousel-size: 80%` lets the next slide peek in; `--vui-carousel-ratio` sets the pictures' ratio (4 / 3).

React (`npx shadcn add @vui/carousel`): each child is a slide; labels are Vietnamese by default, English under `VuiProvider`.

```tsx
import { Carousel, CarouselCaption } from '@/components/ui/carousel'

<Carousel label='Places and things' labels={{ previous: 'Previous picture', next: 'Next picture', pick: 'Choose a picture', slide: (n, t) => `${n} of ${t}`, dot: (n) => `Picture ${n}` }}>
  <>
    <img src='…' alt='…' />
    <CarouselCaption>…</CarouselCaption>
  </>
  <img src='…' alt='…' />
</Carousel>
```

## Diff

Two pictures or blocks, one over the other, with a bar to drag between them. The bar is a real range input.

```html
<div class="vui-diff" style="--vui-diff: 50">
  <div class="vui-diff-before"><img src="…" alt="…"><span class="vui-diff-label">Before</span></div>
  <div class="vui-diff-after"><img src="…" alt="…"><span class="vui-diff-label">After</span></div>
  <input class="vui-diff-range" type="range" min="0" max="100" value="50" aria-label="Drag to compare before and after the restoration">
  <span class="vui-diff-handle" aria-hidden="true"></span>
</div>
<script>
  for (const range of document.querySelectorAll('.vui-diff-range'))
    range.addEventListener('input', () => range.parentElement.style.setProperty('--vui-diff', range.value))
</script>
```

- Keep this order. `--vui-diff` (0–100) is how much of the before side shows; before is on the start side, and the sides swap in RTL.
- Both sides the same size; the input needs an `aria-label` that says what is compared; each picture its own `alt`.

React (`npx shadcn add @vui/diff`):

```tsx
import { Diff } from '@/components/ui/diff'

<Diff label='Drag to compare before and after' before={<img src='…' alt='…' />} after={<img src='…' alt='…' />} beforeLabel='Before' afterLabel='After' />
```

## TextDiff

Old text against new: what was removed and what was added, by line or by word. For approving an edit.

```html
<div class="vui-text-diff">
  <div class="vui-text-diff-header"><span class="vui-text-diff-label">Notice</span><span class="vui-text-diff-summary">1 line added, 1 line removed</span></div>
  <ol class="vui-text-diff-lines">
    <li>Dong Village communal house</li>
    <li data-op="del"><span class="vui-sr-only">Removed: </span>Opens at <del>7:00</del></li>
    <li data-op="add"><span class="vui-sr-only">Added: </span>Opens at <ins>6:30</ins></li>
    <li data-op="skip">12 unchanged lines</li>
  </ol>
</div>
```

- A sentence or a paragraph: `<div class="vui-text-diff-text">` with `<del>` and `<ins>` in the running text, in place of the list.
- Keep the hidden "Removed: " / "Added: ": most screen readers say nothing for `<del>` and `<ins>`.
- Two pictures → Diff.

React (`npx shadcn add @vui/text-diff`) compares by itself:

```tsx
import { TextDiff } from '@/components/ui/text-diff'

<TextDiff label='Notice' before={saved.body} after={draft.body} />
<TextDiff label='Title' view='words' before={saved.title} after={draft.title} />
```

- `context`: unchanged lines kept around a change (default 2). `rows`: lines already compared on the server; `diffLines()` makes them.

## Hover gallery

One frame, two to six pictures: the picture follows the pointer across the frame. Each picture has a radio, so a tap or the arrow keys choose one too. No script.

```html
<div class="vui-hover-gallery" role="radiogroup" aria-label="Photos of the communal house">
  <input class="vui-hover-gallery-pick" type="radio" name="dinh" aria-label="Picture 1 of 3: the whole house" checked>
  <input class="vui-hover-gallery-pick" type="radio" name="dinh" aria-label="Picture 2 of 3: the roof edge">
  <input class="vui-hover-gallery-pick" type="radio" name="dinh" aria-label="Picture 3 of 3: the tiles">
  <img src="…" alt="…">
  <img src="…" alt="…">
  <img src="…" alt="…">
</div>
```

- All the radios first, then all the pictures, same order, one shared `name`; six at most.
- The picked picture shows when nothing is hovered; the first when none is picked. `--vui-hover-gallery-ratio` sets the frame (4 / 3).
- For a few pictures of one thing in a small frame; large pictures with captions go in a Carousel.

React (`npx shadcn add @vui/hover-gallery`): labels are Vietnamese by default, English under `VuiProvider`.

```tsx
import { HoverGallery } from '@/components/ui/hover-gallery'

<HoverGallery label='Photos of the communal house' images={[{ src: '…', alt: '…', name: 'the whole house' }, { src: '…', alt: '…', name: 'the roof edge' }]} pickLabel={(n, total, name) => `Picture ${n} of ${total}: ${name}`} />
```

## Hover 3D

A card that tilts towards the pointer, with a faint gold glint where the pointer is, like a lacquer tray tipped under a lamp. No script: nine empty zones under the card set the tilt.

```html
<div class="vui-hover-3d">
  <article class="vui-card">…</article>
  <span></span><span></span><span></span>
  <span></span><span></span><span></span>
  <span></span><span></span><span></span>
</div>
```

- The card first, then exactly nine empty spans. Links, buttons and fields in the card still take clicks; plain text in it can't be selected with the mouse.
- A card that is one link: make `.vui-hover-3d` itself the `<a href>`, with no other link or button inside.
- Flat on touch screens, with reduced motion and under keyboard focus. `--vui-hover-3d-tilt` (8deg) is the largest angle. For a few cards to explore, not every card of a long list.

React (`npx shadcn add @vui/hover-3d`):

```tsx
import { Hover3D } from '@/components/ui/hover-3d'

<Hover3D render={<a href='/dinh-bang' />}>
  <Card title='Đình Bảng' />
</Hover3D>
```

## Text rotate

One spot in a sentence shows its words in turn, like the paper figures of a trotting-horse lantern (đèn kéo quân). A gold rule runs under it.

```html
<p>The calendar reminds the family of every
  <span class="vui-text-rotate">
    <span class="vui-sr-only">death anniversary, wedding or Tết</span>
    <span class="vui-text-rotate-words" aria-hidden="true"><span>death anniversary</span><span>wedding</span><span>Tết</span></span>
    <button class="vui-btn vui-text-rotate-pause" data-variant="quiet" data-size="sm" data-icon type="button" aria-pressed="false" aria-label="Stop the moving words">…pause icon…</button>
  </span>.
</p>
```

- Two to six short words; the first is kept when it stops, so put the most important first. Screen readers hear the `vui-sr-only` phrase once; never `aria-live` on it.
- Goes round twice (`--vui-text-rotate-loops`), 2.5 s a word (`--vui-text-rotate-step`), then rests on the first; the pointer or focus inside pauses it. Over 5 s it needs the stop button `.vui-text-rotate-pause` after the words: pressed (`aria-pressed="true"`), it sets `data-paused` on `.vui-text-rotate` (WCAG 2.2.2). `data-loops="infinite"` needs it too.
- Reduced motion: every word shows, split by " / ", and the stop button hides. One per screen, usually in a heading.

React (`npx shadcn add @vui/text-rotate`):

```tsx
import { TextRotate } from '@/components/ui/text-rotate'

<TextRotate words={['death anniversary', 'wedding', 'Tết']} label='death anniversary, wedding or Tết' />
```

- The stop button comes by itself over 5 s; `labels.pause` names it (default 'Dừng chữ chạy'). `paused` + `onPausedChange` control it; `pauseButton={false}` when the page has its own.

## Aura

A gold-leaf ring 2px clear of one block, with a soft glow: gold leaf showing through polished lacquer. A glint runs once along the ring when it appears and on hover or focus; still with reduced motion.

```html
<div class="vui-aura">
  <article class="vui-card">…</article>
</div>
```

- One per screen, the screen's single accent: not next to a large Lotus. Decoration only, never a chosen or error state.
- Wraps one block with `--vui-mai-radius-lg` corners; the ring sits 4px outside, so the parent must not clip it. `--vui-aura-color` changes the colour (`--vui-color-gold`).

React (`npx shadcn add @vui/aura`):

```tsx
import { Aura } from '@/components/ui/aura'

<Aura>
  <Card title='Family tree for life'>…</Card>
</Aura>
```

## Avatar

A photo, or the initial of a name on one of the nine hues.

```html
<span class="vui-avatar" data-size="sm" data-hue="cham" role="img" aria-label="Vạn Thị Lan">L</span>
<span class="vui-avatar" data-hue="son" role="img" aria-label="Nguyễn Văn An">A</span>
<span class="vui-avatar" data-size="lg" data-hue="lua" role="img" aria-label="Đặng Thị Ánh">Á</span>
<span class="vui-avatar-group">
  <span class="vui-avatar" data-hue="sen" role="img" aria-label="Vạn Văn Minh">M</span>
  <span class="vui-avatar" data-hue="bich" role="img" aria-label="Vạn Văn Hùng">H</span>
  <span class="vui-avatar" data-hue="gach" role="img" aria-label="Vạn Thị Hoa">H</span>
  <span class="vui-avatar" data-more role="img" aria-label="and 9 others">+9</span>
</span>
```

- The initial comes from the **given name** (the last word): Vietnamese people go by their given name, so "Nguyễn Văn An" is "A", not "N". With two letters, the family name joins: "NA". The function is `chuDau` of `vi.ts` (exported from Avatar as `initials`).
- The colour follows the name: the same name always gets the same hue. The 700 step of each primitive keeps white at 5.6:1 or more.
- When the name is written right beside it, mark it `decorative` so screen readers don't read it twice.
- Photos: `<img src="…" alt="" width="40" height="40" loading="lazy">` inside `.vui-avatar` (the name is already the frame's `aria-label`). The size is set so the page does not jump when the photo arrives.
- Groups: a few people, then "+N".
- Shape: even corners (`--vui-radius-md`; size `sm` uses `-sm`).

React (`npx shadcn add @vui/avatar`):

```tsx
import { Avatar, AvatarGroup } from '@/components/ui/avatar'

<Avatar name='Nguyễn Văn An' />
<Avatar name='Vạn Thị Lan' src='/photos/lan.jpg' size='lg' />
<AvatarGroup max={3} size='sm' moreLabel={(n) => `and ${n} others`}>
  {people.map((p) => <Avatar key={p.id} name={p.name} />)}
</AvatarGroup>
```

- A photo that fails to load falls back to the initials. Photos load lazily (`loading='lazy'`) with `width` / `height` set.
- `size` on `AvatarGroup` (`data-size` on `.vui-avatar-group`) sizes the whole row, the "+N" tile included.
- `Avatar` and `AvatarGroup` take the `<span>` props and `ref`; `AvatarGroup` takes one child or many.

## Kbd

A key on the keyboard.

```html
<span>Find a person: <kbd class="vui-kbd">Ctrl</kbd> + <kbd class="vui-kbd">K</kbd></span>
<span>Save: <kbd class="vui-kbd"><span aria-hidden="true">⌘</span><span class="vui-sr-only">Command</span></kbd> <kbd class="vui-kbd">S</kbd></span>
<span>Type <kbd class="vui-kbd" data-variant="moc-ban">d</kbd> <kbd class="vui-kbd" data-variant="moc-ban">d</kbd> for đ</span>
```

- Use a real `<kbd>` so assistive technology knows it is a key.
- Name keys for the person's system: Ctrl on Windows and Linux, ⌘ on macOS.
- Symbols such as ⌘ are read out oddly: hide the symbol and add the key's name for screen readers (`<span aria-hidden="true">⌘</span><span class="vui-sr-only">Command</span>`).
- Shape: very small corners (`--vui-radius-xs`); the thicker bottom border is the key's edge.
- `data-variant="moc-ban"` (React `variant='moc-ban'`): the key as one character of a Nguyễn dynasty printing woodblock, a pale raised glyph on inked wood, the same in both themes. Heavier than the plain style: for guides, shortcut tables and welcome screens, not menus or text dense with keys. One style per page.

React (`npx shadcn add @vui/kbd`):

```tsx
import { Kbd } from '@/components/ui/kbd'

<p>Find a person: <Kbd>Ctrl</Kbd> + <Kbd>K</Kbd></p>
<p>Type <Kbd variant='moc-ban'>d</Kbd> <Kbd variant='moc-ban'>d</Kbd> for the letter đ</p>
```

## Mask

Cuts a picture or a block to a Mái đình shape. Put the class on the element itself or on a wrapper around a picture.

```html
<img class="vui-mask" src="…" width="160" height="160" alt="A pink lotus half open">
<img class="vui-mask" data-shape="hoa-thi" src="…" width="160" height="160" alt="…">
<span class="vui-avatar vui-mask" data-shape="circle" role="img" aria-label="Nguyễn Văn An">An</span>
<span class="vui-mask" data-shape="ngoi" style="inline-size: 12rem; block-size: 8rem"><img src="…" alt="…"></span>
```

- `data-shape`: not set = eave corners; `hoa-thi` (four-petal flower, square box); `ngoi` (eave corners on top, a row of fish-scale tiles as the bottom edge); `circle`; `square`.
- The shape is decoration: the picture keeps its `alt`. Avoid `hoa-thi` for pictures with text or a face near the edge and for an Avatar with initials only (they are cut away).
- No other shapes (heart, star, hexagon): only shapes of the system.

React (`npx shadcn add @vui/mask`):

```tsx
import { Mask } from '@/components/ui/mask'

<Mask shape='hoa-thi'><img src='…' alt='…' /></Mask>
<Mask shape='circle' render={<Avatar name='Nguyễn Văn An' />} />
```

## Mockup

Frames that present something: `data-variant` = `code`, `browser`, `window`, `phone`. The bar is decoration (`aria-hidden="true"`); the body is real content and has no padding of its own.

```html
<div class="vui-mockup" data-variant="code">
  <div class="vui-mockup-bar" aria-hidden="true"><span class="vui-mockup-title">Install</span></div>
  <pre class="vui-mockup-body" tabindex="0" role="group" aria-label="Install commands"><code><span class="vui-mockup-line" data-prefix="$">bun add vietnam-ui</span>
<span class="vui-mockup-line" data-prefix=">" data-highlight>Done: 1 package added</span></code></pre>
</div>

<div class="vui-mockup" data-variant="browser">
  <div class="vui-mockup-bar" aria-hidden="true"><span class="vui-mockup-address">https://example.com</span></div>
  <div class="vui-mockup-body">…</div>
</div>

<div class="vui-mockup" data-variant="window">
  <div class="vui-mockup-bar" aria-hidden="true"><span class="vui-mockup-title">Title</span></div>
  <div class="vui-mockup-body">…</div>
</div>

<div class="vui-mockup" data-variant="phone"><div class="vui-mockup-body">…</div></div>
```

- Code: keep `tabindex="0"`, `role="group"` and an `aria-label` on the `<pre>` so the keyboard can scroll a long line. The bar is optional.
- `data-prefix` (`$`, `>`, a line number) is drawn before the line and not copied. `data-highlight` is visual only.
- No syntax colours. The phone is 280px wide, 9:19, and scrolls inside.

React (`npx shadcn add @vui/mockup`):

```tsx
import { MockupBrowser, MockupCode, MockupLine, MockupPhone, MockupWindow } from '@/components/ui/mockup'

<MockupCode title='Install' label='Install commands'>
  <MockupLine prefix='$'>bun add vietnam-ui</MockupLine>
  <MockupLine prefix='>' highlight>Done: 1 package added</MockupLine>
</MockupCode>
<MockupBrowser url='https://example.com'>…</MockupBrowser>
<MockupWindow title='Title'>…</MockupWindow>
<MockupPhone>…</MockupPhone>
```

## Input group

An input with a unit, an icon or a button inside its own frame.

```html
<div class="vui-field">
  <label class="vui-label" for="nang">Weight</label>
  <div class="vui-input-group">
    <input class="vui-input-group-input" id="nang" type="text" inputmode="decimal" value="52,5" aria-describedby="nang-kg">
    <span class="vui-input-group-text" id="nang-kg">kg</span>
  </div>
</div>
<div class="vui-field">
  <label class="vui-label" for="trang">Site address</label>
  <div class="vui-input-group">
    <span class="vui-input-group-text" id="trang-https">https://</span>
    <input class="vui-input-group-input" id="trang" type="text" value="giapha.vn" aria-describedby="trang-https">
    <button class="vui-input-group-button" type="button">Check</button>
  </div>
</div>
```

- **Inside the frame**: what belongs to the field, such as a unit, `https://`, a button that shows the password. A button that does something else goes beside it, with the `action` of Input.
- **Units**: tie them to the input with `aria-describedby`, so screen readers read them along. React does it when `prefix` or `suffix` is text.
- **Buttons inside**: two at most, 32px tall. With only an icon, add an `aria-label`.
- **Ready-made**: Password input, Search input, Tags input, Time picker and Colour picker are made from this frame.

React (`npx shadcn add @vui/input-group`):

```tsx
import { InputGroup, InputGroupButton } from '@/components/ui/input-group'

<InputGroup label='Weight' inputMode='decimal' suffix='kg' />
<InputGroup label='Site address' prefix='https://' suffix={<InputGroupButton onClick={check}>Check</InputGroupButton>} />
```

## Password input

A password field with a button to read it, and rules that are ticked as soon as they are met.

```html
<div class="vui-field">
  <label class="vui-label" for="mat-khau">Password</label>
  <div class="vui-input-group">
    <input class="vui-input-group-input" id="mat-khau" name="password" type="password" autocomplete="current-password">
    <button class="vui-input-group-button" type="button" aria-pressed="false" aria-label="Show password">…svg…</button>
  </div>
</div>
```

- **Signing in or up**: `autocomplete="current-password"` to sign in, `new-password` to create or change one, so password managers fill in the right thing.
- **No second field**: the button that shows the password takes the place of "repeat your password".
- **Rules**: few, length first. The list guides the person; your server still has to check.
- **Never block pasting**: people with a password manager need it.
- **When the form is sent**: the password hides again, so the browser does not keep it as ordinary text.

React (`npx shadcn add @vui/password-input`):

```tsx
import { PasswordInput } from '@/components/ui/password-input'

const rules = [
  { label: 'At least 12 characters', test: (text: string) => text.length >= 12 },
  { label: 'Does not contain your name', test: (text: string) => text !== '' && !text.toLowerCase().includes('minh') }
]

export default function PasswordInputDemo() {
  return (
    <div style={{ inlineSize: '100%', maxInlineSize: '20rem' }}>
      <PasswordInput label='New password' name='password' autoComplete='new-password' rules={rules} required />
    </div>
  )
}
```

## Search input

A search box with a button to clear it, which searches once the person stops typing.

```html
<div class="vui-field" role="search">
  <label class="vui-label vui-sr-only" for="tim">Search members</label>
  <div class="vui-input-group">
    …svg…
    <input class="vui-input-group-input" id="tim" type="search" enterkeyhint="search" placeholder="Name or year of birth">
  </div>
</div>
```

- **Label**: it may be hidden with `hideLabel` (`.vui-sr-only`), because the magnifying glass says enough. Screen readers still need it.
- **Asking a server**: use `onSearch`. It waits until typing stops for 300ms (`delay`), runs at once on Enter or when cleared, and never asks twice for the same words.
- **Filtering on the page**: use `onValueChange`, with `timKhongDau` from `lib/vi` so words without marks match too.
- **Keyboard**: Esc clears the box; when it is empty, Esc goes to the dialog around it.
- **Results**: say how many there are in a `role="status"` region. `loading` turns the magnifying glass into a spinner.

React (`npx shadcn add @vui/search-input`):

```tsx
import { useState } from 'react'

import { timKhongDau } from '@/lib/vi'
import { SearchInput } from '@/components/ui/search-input'

const people = ['Vạn Văn Phúc', 'Vạn Thị Lan', 'Nguyễn Thị Hoà', 'Trần Đức Bình', 'Lê Ánh Tuyết']

export default function SearchInputDemo() {
  const [query, setQuery] = useState('')
  const found = people.filter((name) => timKhongDau(name, query))
  return (
    <div style={{ inlineSize: '100%', maxInlineSize: '20rem' }}>
      <SearchInput label='Search members' hideLabel placeholder='Try "duc" or "tuyet"' onSearch={setQuery} />
      <p role='status' style={{ margin: '0.75rem 0 0' }}>
        {found.length ? found.join(', ') : 'Nobody by that name.'}
      </p>
    </div>
  )
}
```

## Tags input

Words of your own as tags: press Enter, type a comma, or paste a whole list at once.

```html
<div class="vui-field">
  <label class="vui-label" for="nhan">Tags</label>
  <div class="vui-input-group">
    <ul class="vui-tags-input-list">
      <li class="vui-tag vui-tags-input-tag" data-tone="primary">Tết <button class="vui-tags-input-remove" type="button" aria-label="Remove Tết">…svg…</button></li>
      <li class="vui-tag vui-tags-input-tag" data-tone="primary">Northern food <button class="vui-tags-input-remove" type="button" aria-label="Remove Northern food">…svg…</button></li>
    </ul>
    <input class="vui-input-group-input" id="nhan" type="text" autocomplete="off">
  </div>
</div>
```

- **When to use**: the person makes up the words, such as tags or email addresses. To choose from a known list, use Combobox with `multiple`.
- **Adding**: Enter, a comma, a semicolon, or leaving the field. A pasted list becomes separate tags. Doubles, whatever their case, are dropped.
- **Removing**: the button on each tag, or Backspace in the empty field. Screen readers hear what was added or removed.
- **Input methods**: Enter and commas while an input method is composing belong to it and add nothing.
- **In a form**: each tag is sent as one value under `name`.

React (`npx shadcn add @vui/tags-input`):

```tsx
import { TagsInput } from '@/components/ui/tags-input'

export default function TagsInputDemo() {
  return (
    <div style={{ inlineSize: '100%', maxInlineSize: '24rem' }}>
      <TagsInput
        label='Tags'
        name='tags'
        defaultValue={['Tết', 'Northern food']}
        max={6}
        validate={(tag) => (tag.length > 20 ? 'A tag has 20 characters at most.' : undefined)}
        hint='Enter or a comma adds one.'
      />
    </div>
  )
}
```

## Time picker

A time typed the way people write it (8:30, 830, 8:30 pm) or picked from a list of times.

```html
<div class="vui-field">
  <label class="vui-label" for="gio">Appointment</label>
  <input class="vui-input" id="gio" name="gio" type="time" min="08:00" max="17:00" step="1800" value="08:30">
</div>
```

- **24-hour clock**: the field always shows and sends `HH:mm`, so morning and evening are never mixed up.
- **Typing**: `8:30`, `8.30`, `830`, `8h30`, `8:30 pm` and `8:30 tối` are all understood. The function, `docGio` in `lib/vi`, works on its own too.
- **The list**: `step` minutes apart (30 by default). Times that are not in it can still be typed.
- **Times not on offer**: `min`, `max` and `isTimeDisabled`. The field says why, and the form is not sent.
- **Plain HTML**: `<input type="time">` with `.vui-input`; the browser draws the picker.
- **Date and time**: put it next to a Date picker, each with its own label.

React (`npx shadcn add @vui/time-picker`):

```tsx
import { TimePicker } from '@/components/ui/time-picker'

const taken = ['09:00', '10:30']

export default function TimePickerDemo() {
  return (
    <div style={{ inlineSize: '100%', maxInlineSize: '14rem' }}>
      <TimePicker
        label='Appointment'
        name='time'
        min='08:00'
        max='17:00'
        isTimeDisabled={(time) => taken.includes(time)}
        hint='From 8:00 to 17:00.'
        required
      />
    </div>
  )
}
```

## Colour picker

A colour from nine ready-made ones, from an area and a hue line, or typed as a hex code.

```html
<div class="vui-field">
  <label class="vui-label" for="mau">Branch colour</label>
  <input class="vui-color-chip" id="mau" name="mau" type="color" value="#a8231a">
</div>
```

- **Ready-made colours**: the nine hues of Vietnam UI by default. Pass your own `swatches`, each with a name, or `[]` for none.
- **When to use**: a colour people give to their own things, such as a label or a branch of a family tree. The interface itself still takes its colours from tokens(/en/tokens/).
- **Text on the chosen colour**: work out the contrast, since any colour can be chosen.
- **Keyboard**: on the area, arrows change saturation and brightness by 1%, with Shift by 10%.
- **Plain HTML**: `<input type="color" class="vui-color-chip">`; the browser draws the picker.

React (`npx shadcn add @vui/color-picker`):

```tsx
import { ColorPicker } from '@/components/ui/color-picker'

export default function ColorPickerDemo() {
  return (
    <div style={{ inlineSize: '100%', maxInlineSize: '14rem' }}>
      <ColorPicker label='Branch colour' name='color' defaultValue='#a8231a' />
    </div>
  )
}
```

## Range slider

Two thumbs on one line to choose a span, such as a price or an age between two ends.

```html
<fieldset class="vui-fieldset">
  <legend class="vui-legend">Room price</legend>
  <div class="vui-field">
    <div class="vui-slider-head"><label class="vui-label" for="gia-tu">From</label><output class="vui-slider-value" for="gia-tu" aria-live="off">0,5 m</output></div>
    <input class="vui-slider" id="gia-tu" name="from" type="range" min="0" max="5" step="0.5" value="0.5">
  </div>
  <div class="vui-field">
    <div class="vui-slider-head"><label class="vui-label" for="gia-den">To</label><output class="vui-slider-value" for="gia-den" aria-live="off">2 m</output></div>
    <input class="vui-slider" id="gia-den" name="to" type="range" min="0" max="5" step="0.5" value="2">
  </div>
</fieldset>
```

- **When to use**: filtering by a span, when about right is enough. For exact numbers use two number fields.
- **Types**: `value` is a pair: `useState<RangeValue>([0.5, 2])`, with `RangeValue` from the same module.
- **Units**: `format` writes the number with its unit; the text shows next to the label and is read out.
- **Asking a server**: use `onValueCommitted`, which runs when the thumb is let go. `onValueChange` runs all along.
- **Keyboard**: each thumb is a Tab stop; arrows move by `step`, Home and End go to the ends.
- **Plain HTML**: two `<input type="range">` labelled "From" and "To", with the short script above.

React (`npx shadcn add @vui/range-slider`):

```tsx
import { RangeSlider } from '@/components/ui/range-slider'

export default function RangeSliderDemo() {
  return (
    <div style={{ inlineSize: '100%', maxInlineSize: '22rem' }}>
      <RangeSlider label='Room price per night' name='price' min={0} max={5} step={0.1} defaultValue={[0.5, 2]} format={(value) => `${value.toLocaleString('en')} m`} />
    </div>
  )
}
```

## Toolbar

A row of small buttons that act on one thing, such as the text of an editor, with one Tab stop.

```html
<div class="vui-toolbar" role="toolbar" aria-label="Text format">
  <button class="vui-btn" data-variant="quiet" data-size="sm" type="button" aria-pressed="true"><strong>Bold</strong></button>
  <button class="vui-btn" data-variant="quiet" data-size="sm" type="button" aria-pressed="false"><em>Italic</em></button>
  <span class="vui-toolbar-separator" role="separator" aria-orientation="vertical"></span>
  <button class="vui-btn" data-variant="quiet" data-size="sm" type="button">Insert picture</button>
</div>
```

- **When to use**: three or more buttons that act on one thing. Fewer stand on their own.
- **Names**: always give the bar an `aria-label`, and each button that is only an icon.
- **Keyboard**: Tab enters the bar once, ← → move between buttons, Home and End go to the ends.
- **On and off**: `ToolbarToggle` keeps its state in `aria-pressed`. For one of several, wrap them in a `ToggleGroup`.
- **A menu inside**: `<ToolbarButton render={<DropdownMenuTrigger />}>`.

React (`npx shadcn add @vui/toolbar`):

```tsx
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { BoldIcon, ItalicIcon, LinkIcon, UnderlineIcon } from '@/components/ui/icons'
import { Toolbar, ToolbarButton, ToolbarGroup, ToolbarSeparator, ToolbarToggle } from '@/components/ui/toolbar'

export default function ToolbarDemo() {
  return (
    <Toolbar aria-label='Text format'>
      <ToolbarGroup aria-label='Style'>
        <ToolbarToggle icon={<BoldIcon />} aria-label='Bold' defaultPressed />
        <ToolbarToggle icon={<ItalicIcon />} aria-label='Italic' />
        <ToolbarToggle icon={<UnderlineIcon />} aria-label='Underline' />
      </ToolbarGroup>
      <ToolbarSeparator />
      <ToolbarButton icon={<LinkIcon />}>Link</ToolbarButton>
      <DropdownMenu>
        <ToolbarButton render={<DropdownMenuTrigger />}>More…</ToolbarButton>
        <DropdownMenuContent>
          <DropdownMenuItem>Insert picture</DropdownMenuItem>
          <DropdownMenuItem>Insert table</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </Toolbar>
  )
}
```

## Description list

The facts of one thing, such as an order or a person, each fact with its name.

```html
<dl class="vui-description-list">
  <div><dt>Order</dt><dd>DH-1024</dd></div>
  <div><dt>Recipient</dt><dd>Vạn Thị Lan</dd></div>
  <div><dt>Status</dt><dd><span class="vui-tag" data-tone="success">Delivered</span></dd></div>
</dl>
```

- **When to use**: one thing with several facts. Many things with the same facts belong in a Table; one number that should stand out is a Stat.
- **Narrow places**: under 17rem the value moves under its name. The list looks at the room it has, not at the screen.
- **A missing fact**: `DescriptionItem` shows "–". When it matters that it is missing, say so: "No phone number yet".

React (`npx shadcn add @vui/description-list`):

```tsx
import { DescriptionItem, DescriptionList } from '@/components/ui/description-list'

<DescriptionList>
  <DescriptionItem term='Order'>DH-1024</DescriptionItem>
  <DescriptionItem term='Note'>{order.note}</DescriptionItem>
</DescriptionList>

<DescriptionList variant='stacked'>…</DescriptionList>
```

## Copy button

Copies a text to the clipboard, and says at once whether it worked.

```html
<button class="vui-btn" data-variant="secondary" type="button" data-copy="1234567890">…svg… Copy the account number</button>
<span class="vui-sr-only" role="status"></span>
```

- **When to use**: text people paste elsewhere, such as an account number, an order number, a link, a command.
- **Feedback**: a tick takes the place of the icon for 2 seconds and screen readers hear "Copied". No Toast is needed.
- **Several on one page**: say in the `aria-label` what each one copies.
- **When it cannot copy**: browsers allow it only on https pages. The button says so; keep the text itself selectable.

React (`npx shadcn add @vui/copy-button`):

```tsx
import { CopyButton } from '@/components/ui/copy-button'

export default function CopyButtonDemo() {
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.75rem' }}>
      <CopyButton value='1234567890'>Copy the account number</CopyButton>
      <span>
        DH-1024 <CopyButton iconOnly variant='quiet' size='sm' value='DH-1024' aria-label='Copy order number DH-1024' />
      </span>
    </div>
  )
}
```

## QR code

Turns a web address or any short text into a QR code, without a server.

- **Bank transfers**: use VietQR, which carries the bank, the account and the amount.
- **Colour**: always dark on white in both themes, because a camera reads it, not a person.
- **Size**: at least 120px on a screen, 2cm in print. The shorter the text, the coarser the code and the easier it scans.
- **Always another way**: put the link or the text beside it for people already on their phone.
- **`label`**: say what scanning it does, such as "Open the download page".
- **Plain HTML**: `qrCode(text)` from `@homielab/vui/vietqr` returns the `size` and `path` of the SVG above.

React (`npx shadcn add @vui/qr-code`):

```tsx
import { QrCode } from '@/components/ui/qr-code'

<QrCode value='https://vui.homielab.com' label='Open the Vietnam UI site' />
<QrCode value={url} label='Open the download page' size={240} />
```

## Meter

How full something is, such as storage or a quota, with words for what that level means.

```html
<div class="vui-meter" data-tone="accent" style="--vui-meter-fill: 82%">
  <div class="vui-meter-head"><span class="vui-label" id="kho">Family photos</span><span class="vui-meter-value" aria-hidden="true">41 / 50 GB <strong>· Nearly full</strong></span></div>
  <div class="vui-meter-track" role="meter" aria-labelledby="kho" aria-valuenow="41" aria-valuemin="0" aria-valuemax="50" aria-valuetext="41 / 50 GB, nearly full"></div>
</div>
<div class="vui-meter" data-tone="success" style="--vui-meter-fill: 20%">
  <div class="vui-meter-head"><span class="vui-label" id="thu">Emails sent today</span><span class="vui-meter-value" aria-hidden="true">20% <strong>· Plenty left</strong></span></div>
  <div class="vui-meter-track" role="meter" aria-labelledby="thu" aria-valuenow="20" aria-valuemin="0" aria-valuemax="100" aria-valuetext="20%, plenty left"></div>
</div>
```

- **When to use**: a level that stays or goes up and down, such as storage, a quota, the strength of a password. Work that moves towards its end is a Progress.
- **Levels**: `levels` gives each one its colour and its words. The words always come with the colour, which is not enough alone.
- **The number**: `format` writes it as people understand it, "41 / 50 GB" rather than "82%".
- **Shape**: a plain bar without the roof tiles of Progress, because nothing is being built here.

React (`npx shadcn add @vui/meter`):

```tsx
import { Meter } from '@/components/ui/meter'

<Meter
  label='Family photos'
  value={41}
  max={50}
  format={(value) => `${value} / 50 GB`}
  levels={[
    { from: 0, tone: 'success', label: 'Plenty left' },
    { from: 40, tone: 'accent', label: 'Nearly full' },
    { from: 47, tone: 'danger', label: 'Almost out' }
  ]}
/>
```

## Tour

Shows a new person around: each step lights one part of the page and says what it is for.

- **When to open it**: when the person asks, or once, on the first visit. Remember that it was seen; never open it again by itself.
- **Short**: five steps at most, one idea each. If it needs more, the interface is hard to understand.
- **Always skippable**: the Skip button or Esc. A press outside does nothing, so a step is not lost by accident.
- **A target that is not on the page**: the step stands in the middle of the window instead of breaking.
- **Accessibility**: at each step focus goes to Next and the title is read out; the page behind cannot be used.
- **React only**: lighting a part of the page and following it needs a script.

React (`npx shadcn add @vui/tour`):

```tsx
import { useState } from 'react'

import { Button } from '@/components/ui/button'
import { SearchInput } from '@/components/ui/search-input'
import { Tour } from '@/components/ui/tour'

export default function TourDemo() {
  const [open, setOpen] = useState(false)
  return (
    <div style={{ display: 'grid', gap: '1rem', inlineSize: '100%', maxInlineSize: '20rem' }}>
      <div id='tour-search'>
        <SearchInput label='Search members' />
      </div>
      <Button id='tour-add' variant='secondary'>
        Add a member
      </Button>
      <Button onClick={() => setOpen(true)}>Show me around</Button>
      <Tour
        open={open}
        onOpenChange={setOpen}
        steps={[
          { target: '#tour-search', title: 'Find a relative', children: 'Marks are optional: "duc" finds Đức.' },
          { target: '#tour-add', title: 'Add someone', children: 'Each person hangs from their parents on the tree.' },
          { title: 'That is enough to start', children: 'Open this again at any time from Help.' }
        ]}
      />
    </div>
  )
}
```

## Lightbox

Pictures over the whole window, one at a time, moved with buttons or the arrow keys.

```html
<ul class="vui-image-gallery" style="inline-size: 100%">
  <li><button type="button" aria-label="See the picture large: roof tiles of Đình Bảng"><img src="/origins/dinh-bang-ngoi.webp" alt=""></button></li>
  <li><button type="button" aria-label="See the picture large: a lotus"><img src="/origins/sen.webp" alt=""></button></li>
  <li><button type="button" aria-label="See the picture large: rice terraces of Mù Cang Chải"><img src="/origins/lua-mu-cang-chai.webp" alt=""></button></li>
</ul>
```

- **`alt`**: one sentence per picture on what it shows. `caption` is a line everybody sees and does not replace it.
- **Thumbnails**: pass a `thumbnail` for the grid so the page loads fast; `src` is the large file.
- **Keyboard**: ← → move, Home and End go to the ends, Esc closes and focus returns to the thumbnail.
- **Always on dark**: the black of lacquer in both themes, so the picture stands out.
- **A grid of your own**: `Lightbox` takes `index` (`null` is closed) and `onIndexChange`.
- **Plain HTML**: the grid works as it is; the large picture opens in a `<dialog class="vui-lightbox" data-theme="dark">` with `showModal()`.

React (`npx shadcn add @vui/lightbox`):

```tsx
import { ImageGallery } from '@/components/ui/lightbox'

const images = [
  { src: '/origins/dinh-bang-ngoi.webp', alt: 'Roof tiles of the communal house of Đình Bảng', caption: 'Tiles of the Đình Bảng communal house, Bắc Ninh' },
  { src: '/origins/sen.webp', alt: 'A pink lotus' },
  { src: '/origins/lua-mu-cang-chai.webp', alt: 'Rice terraces', caption: 'Mù Cang Chải' }
]

export default function LightboxDemo() {
  return <ImageGallery images={images} style={{ inlineSize: '100%' }} />
}
```

## Sidebar

The panel beside the page: a head, a menu that scrolls, a foot, and a rail of icons when folded.

```html
<div style="display:flex;block-size:320px;border:1px solid var(--vui-color-border-default);border-radius:var(--vui-radius-md);overflow:hidden">
  <aside class="vui-sidebar" id="sb-demo" aria-label="Sidebar">
    <div class="vui-sidebar-header">
      <span class="vui-sidebar-title">Lotus Café</span>
      <button class="vui-btn" data-variant="quiet" data-size="sm" data-icon type="button" aria-label="Sidebar" aria-expanded="true" aria-controls="sb-demo"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6.25 3.5h11.5a2.75 2.75 0 0 1 2.75 2.75v11.5a2.75 2.75 0 0 1-2.75 2.75h-11.5a2.75 2.75 0 0 1-2.75-2.75v-11.5a2.75 2.75 0 0 1 2.75-2.75ZM9.5 3.5v17"/></svg></button>
    </div>
    <div class="vui-sidebar-body">
      <nav class="vui-nav-menu" aria-label="Main">
        <ul>
          <li><a class="vui-nav-menu-item" href="#" title="Overview" aria-current="page"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M1.75 9.25c1 1.1 2.2 1.3 3.4.75C8.4 8.5 10.8 6.3 12 3.25c1.2 3.05 3.6 5.25 6.85 6.75 1.2.55 2.4.35 3.4-.75M5 10.25V18a2.5 2.5 0 0 0 2.5 2.5h9A2.5 2.5 0 0 0 19 18v-7.75M9.75 20.5V15h4.5v5.5"/></svg><span class="vui-nav-menu-label">Overview</span></a></li>
          <li><a class="vui-nav-menu-item" href="#" title="Bookings"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6.25 5h11.5a2.75 2.75 0 0 1 2.75 2.75v10a2.75 2.75 0 0 1-2.75 2.75h-11.5a2.75 2.75 0 0 1-2.75-2.75v-10a2.75 2.75 0 0 1 2.75-2.75ZM8 2.75V7M16 2.75V7M3.5 10.5h17"/></svg><span class="vui-nav-menu-label">Bookings</span></a></li>
          <li><a class="vui-nav-menu-item" href="#" title="Menu"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M13.5 2.75H7.25A2.25 2.25 0 0 0 5 5v14a2.25 2.25 0 0 0 2.25 2.25h9.5A2.25 2.25 0 0 0 19 19V8.25ZM13.5 2.75v5.5H19M8.75 12.5h6.5M8.75 16.5h6.5"/></svg><span class="vui-nav-menu-label">Menu</span></a></li>
        </ul>
      </nav>
    </div>
  </aside>
  <main style="flex:1;padding:var(--vui-space-5)">Overview</main>
</div>
```

- **When to use**: an app with five sections or more, open all day. With fewer, a Navbar is enough.
- **Inside**: the menu is a Nav menu; the head holds the name of the app, the foot the account.
- **Folding**: `data-collapsed` on both the sidebar and the menu inside. The button that folds it has `aria-expanded` and `aria-controls`. Each item needs an icon and a `title`.
- **Height**: the sidebar is as tall as its parent. Make the parent `display: flex` and `100dvh` tall, or give the sidebar `position: sticky`.
- **Narrow screens**: hide the sidebar and put the same menu in a Drawer.
- **Width**: `--vui-sidebar-size`, `16rem` by default. `data-side="end"` for a panel after the page.

React (`npx shadcn add @vui/sidebar`); `SidebarNav` is a `NavMenu` that folds with the sidebar, `collapsed` + `onCollapsedChange` keep the state outside:

```tsx
import { CalendarIcon, FileTextIcon, HouseIcon } from '@/components/ui/icons'
import { NavMenuGroup, NavMenuItem, NavMenuSub } from '@/components/ui/nav-menu'
import { Sidebar, SidebarBody, SidebarHeader, SidebarNav, SidebarTitle, SidebarTrigger } from '@/components/ui/sidebar'

export default function SidebarDemo() {
  return (
    <div style={{ display: 'flex', blockSize: 360 }}>
      <Sidebar>
        <SidebarHeader>
          <SidebarTitle>Lotus Café</SidebarTitle>
          <SidebarTrigger />
        </SidebarHeader>
        <SidebarBody>
          <SidebarNav label='Main'>
            <NavMenuGroup>
              <NavMenuItem href='#' icon={<HouseIcon size={16} />} current>
                Overview
              </NavMenuItem>
              <NavMenuItem href='#' icon={<CalendarIcon size={16} />}>
                Bookings
              </NavMenuItem>
              <NavMenuSub label='Books' icon={<FileTextIcon size={16} />}>
                <NavMenuItem href='#'>Invoices</NavMenuItem>
                <NavMenuItem href='#'>Costs</NavMenuItem>
              </NavMenuSub>
            </NavMenuGroup>
          </SidebarNav>
        </SidebarBody>
      </Sidebar>
      <main style={{ flex: 1, padding: 'var(--vui-space-5)' }}>Overview</main>
    </div>
  )
}
```

## Tree select

A choice among things that sit inside other things: departments, categories, branches of a family. React only.

- **When to use**: lists two or more levels deep. One level is a Select or a Combobox; a Vietnamese address is an Address select.
- **Value**: `value` is always a list of `id`s, even for one choice. With `name`, a form sends one value per item.
- **Several**: choosing a parent does not choose what is inside it. If yours should, work it out in `onValueChange`.
- **Searching**: `searchable` filters the tree, marks optional, and opens the way to each match.
- **Keyboard**: as in Tree: ↑ ↓ move, → opens, ← closes, letters jump to an item.
- **Plain HTML**: for two levels, a `<select>` with `<optgroup>`; for more, a Tree in the page itself.

```tsx
import { TreeSelect } from '@/components/ui/tree-select'

const departments = [
  { id: 'noi', label: 'Internal medicine', children: [{ id: 'tim', label: 'Cardiology' }, { id: 'ho-hap', label: 'Respiratory' }] },
  { id: 'ngoai', label: 'Surgery', children: [{ id: 'chinh-hinh', label: 'Orthopaedics' }, { id: 'tieu-hoa', label: 'Digestive' }] },
  { id: 'nhi', label: 'Children' }
]

export default function TreeSelectDemo() {
  return (
    <div style={{ display: 'grid', gap: '1rem', inlineSize: '100%', maxInlineSize: '20rem' }}>
      <TreeSelect label='Department' name='department' items={departments} defaultValue={['tim']} />
      <TreeSelect label='News from' name='news' items={departments} multiple searchable required />
    </div>
  )
}
```

## Transfer list

Moves things between two lists, such as the columns to print or the people who may see a file. React only.

- **When to use**: more than about ten items, when people need to see both what is in and what is out. For fewer, a few checkboxes do.
- **The two titles**: name them after the task with `titles`, "Left out" and "Printed", rather than "Not chosen" and "Chosen".
- **Order**: what was added last stands last; `value` keeps that order.
- **Long lists**: add `searchable`; marks are optional.
- **Accessibility**: the button pressed keeps focus and the number moved is read out. No dragging is needed.
- **Narrow places**: the two lists stand one above the other.

```tsx
import { TransferList } from '@/components/ui/transfer-list'

const columns = ['Name', 'Date of birth', 'Date of death', 'Generation', 'Home town', 'Burial place', 'Notes']

export default function TransferListDemo() {
  return (
    <TransferList
      label='Columns in the printed family book'
      name='columns'
      items={columns.map((column) => ({ value: column, label: column }))}
      defaultValue={[columns[0], columns[3]]}
      titles={['Left out', 'Printed']}
    />
  )
}
```

## Mention input

A text field in which @ offers people to mention, with or without Vietnamese marks. React only.

- **The people**: pass them in `people`. With very many, load them for the letters typed in `onValueChange` and update `people`.
- **Who was mentioned**: call `mentionsIn(text, people)` when sending. Do not rely on `onMention`: a name can be deleted afterwards.
- **The same name twice**: tell them apart with `detail`. The text keeps only the name, so for two people with one name `mentionsIn` returns both.
- **Keyboard**: ↑ ↓ choose, Enter or Tab puts the name in, Esc closes the list and leaves the text as it is.
- **Other props**: those of Textarea.

```tsx
import { MentionInput } from '@/components/ui/mention-input'

const people = [
  { id: '1', name: 'Vạn Thị Lan', detail: '5th generation' },
  { id: '2', name: 'Trần Đức Bình', detail: 'Head of the branch' },
  { id: '3', name: 'Lê Ánh Tuyết' },
  { id: '4', name: 'Nguyễn Minh Đức' }
]

export default function MentionInputDemo() {
  return (
    <div style={{ inlineSize: '100%', maxInlineSize: '26rem', minBlockSize: '15rem' }}>
      <MentionInput label='Message' people={people} rows={4} hint='Type @ and a few letters, such as "@duc".' />
    </div>
  )
}
```

## Event calendar

Events over a month or a week, with the lunar date and public holidays when you want them. React only.

- **When to use**: seeing and opening many things by day. To choose a date only, use Calendar or Date picker.
- **Events**: `start` and `end` are `Date`s. With `allDay` the day of `end` counts too; without `end` an event lasts an hour.
- **Lunar dates**: `lunar` adds the lunar day and the holidays of Vietnam; the 1st and the 15th stand out.
- **Pressing**: pass `onEventClick` to open the details and `onDayClick` to add something on a day. Without them the calendar is only read.
- **A busy day**: two events and a button, "3 more", that opens the whole day. In a week, events at the same time stand side by side.
- **Colour**: `tone` only repeats. The title has to say it all, because not everyone tells colours apart.
- **Narrow places**: the month becomes a list of the days with something on; the week scrolls sideways.
- **Not included**: dragging to move an event, and repeats. For repeats, put each occurrence in `events`.

```tsx
import { EventCalendar, type CalendarEvent } from '@/components/ui/event-calendar'
import { toast, Toaster } from '@/components/ui/toast'

const events: CalendarEvent[] = [
  { id: '1', title: 'Tết break', start: new Date(2026, 1, 16), end: new Date(2026, 1, 20), allDay: true, tone: 'highlight' },
  { id: '2', title: 'Family meeting', start: new Date(2026, 1, 21, 8), end: new Date(2026, 1, 21, 11), tone: 'primary' },
  { id: '3', title: 'Dentist', start: new Date(2026, 1, 10, 9, 30), end: new Date(2026, 1, 10, 10), tone: 'info' },
  { id: '4', title: 'Wrapping bánh chưng', start: new Date(2026, 1, 14, 14), end: new Date(2026, 1, 14, 18) },
  { id: '5', title: 'Fetch the grandparents', start: new Date(2026, 1, 14, 16), end: new Date(2026, 1, 14, 17), tone: 'success' }
]

export default function EventCalendarDemo() {
  return (
    <div style={{ inlineSize: '100%' }}>
      <EventCalendar events={events} defaultDate={new Date(2026, 1, 14)} lunar onEventClick={(event) => toast({ title: event.title })} />
      <Toaster />
    </div>
  )
}
```

## Heatmap

One quantity over two things at once, such as visits by weekday and hour: the darker, the more. React only.

- **When to use**: finding where a grid is dense and where it is thin. To compare numbers, use a Bar chart or a Table.
- **Numbers in the cells**: shown when all of them fit. Keep them: a value is hard to read from colour alone.
- **Five steps of colour**: even steps from the lowest number to the highest. One unusual number makes all the others pale.
- **No data**: pass `null`; the cell stays empty with a dashed frame, which is not the same as 0.

```tsx
import { Heatmap } from '@/components/ui/heatmap'

export default function HeatmapDemo() {
  return (
    <Heatmap
      title='Visits by hour, second week of March'
      summary='Busiest on Monday and Saturday mornings.'
      labels={['8h', '9h', '10h', '11h', '14h', '15h', '16h']}
      labelHeading='Hour'
      series={[
        { name: 'Monday', values: [18, 24, 21, 12, 9, 11, 8] },
        { name: 'Wednesday', values: [9, 12, 14, 8, 7, 10, 6] },
        { name: 'Friday', values: [11, 13, 10, 7, 8, 9, 12] },
        { name: 'Saturday', values: [20, 26, 25, 17, null, null, null] }
      ]}
    />
  )
}
```

## Scatter chart

Two numbers for each thing, drawn as a point, to see whether they go together. React only.

- **When to use**: looking for a link between two numbers, or for the odd one out. Change over time is a Line chart.
- **Say what it shows**: put the conclusion in `summary`. Two things that go together need not cause each other.
- **Axis names**: always with their unit.
- **Groups**: four at most; each has its own shape as well as its colour.
- **The axes need not start at zero**: position carries the meaning here, not length, so they fit the data.

```tsx
import { ScatterChart } from '@/components/ui/scatter-chart'

export default function ScatterChartDemo() {
  return (
    <ScatterChart
      title='Room size and rent'
      summary='Larger rooms cost more; at the same size, Quận Ba costs more than Gò Vấp.'
      xLabel='Size (m²)'
      yLabel='Rent (million ₫ a month)'
      series={[
        { name: 'Quận Ba', points: [{ x: 16, y: 5.2 }, { x: 20, y: 6 }, { x: 24, y: 7.4 }, { x: 30, y: 8.8 }, { x: 35, y: 9.5 }] },
        { name: 'Gò Vấp', points: [{ x: 15, y: 3 }, { x: 18, y: 3.4 }, { x: 22, y: 3.9 }, { x: 28, y: 5 }, { x: 36, y: 5.8 }] }
      ]}
    />
  )
}
```

## Radar chart

The shape of one to three things over several measures that share one scale. React only.

- **When to use**: a quick look at strengths and weaknesses. To compare exactly use a Bar chart: lengths on axes that fan out are hard to judge.
- **One scale**: every measure must be on the same scale. Set `max` to the top mark, such as 10.
- **How many**: three to eight measures, and three things at most; more shapes cover each other.
- **The order of the measures** changes the shape: keep it the same across charts you compare.

```tsx
import { RadarChart } from '@/components/ui/radar-chart'

export default function RadarChartDemo() {
  return (
    <RadarChart
      title='Two phở shops, scored'
      max={10}
      labels={['Broth', 'Noodles', 'Meat', 'Service', 'Price', 'Cleanliness']}
      labelHeading='Measure'
      series={[
        { name: 'The corner shop', values: [9, 8, 8, 6, 9, 6] },
        { name: 'The main street shop', values: [7, 7, 9, 9, 5, 9] }
      ]}
    />
  )
}
```

## Animated number

A number that counts from its old value to the new one when it changes. React only; on load the real number shows at once.

```tsx
import { useState } from 'react'

import { tien } from '@/lib/vi'
import { AnimatedNumber } from '@/components/ui/animated-number'
import { NumberField } from '@/components/ui/number-field'

export default function AnimatedNumberDemo() {
  const [count, setCount] = useState(2)
  return (
    <div style={{ display: 'grid', gap: '1rem', inlineSize: '100%', maxInlineSize: '18rem' }}>
      <NumberField label='Bánh chưng' min={1} max={99} value={count} onValueChange={(next) => setCount(next ?? 1)} />
      <p role='status' style={{ margin: 0, fontSize: 'var(--vui-font-size-title)' }}>
        <AnimatedNumber value={count * 85000} format={(n) => tien(Math.round(n))} />
      </p>
    </div>
  )
}
```
