# @homielab/vui-icons

More than 500 line icons from [Vietnam UI](https://vui.homielab.com/en/), for React and as SVG files: for interfaces, and of Vietnamese life, which other sets do not have, such as the conical hat, a bowl of phở and the One Pillar Pagoda. One stroke, the colour of the text, no CSS to load. The rest of Vietnam UI is not needed.

Browse and search: [interface icons](https://vui.homielab.com/en/components/icon/), [Vietnamese life icons](https://vui.homielab.com/en/components/vn-icon/)

```sh
bun add @homielab/vui-icons
```

```tsx
import { BatPho, Search, Trash2 } from '@homielab/vui-icons'

<Search />
<Trash2 size={16} />
<BatPho size={32} label='Phở' />
<Search className='size-5 text-red-700' label='Search' />
```

Your bundle gets only the icons you import. The package is ES modules only, for React 18 and later.

## Props

Any `<svg>` attribute, and:

| Prop | Default | |
| --- | --- | --- |
| `size` | `24` | Pixels, or any CSS length. A CSS class can set the size too. |
| `color` | `currentColor` | |
| `strokeWidth` | by size | 1.5 from 19px up, heavier below (1.75 at 16px); 1.75 when no `size` is given. |
| `absoluteStrokeWidth` | `false` | Keep the line at `strokeWidth` pixels whatever the `size`. |
| `label` | | The name for screen readers. Without it the icon is hidden from them. |

## Vietnamese life icons

Named in Vietnamese without marks; your editor shows the English name.

`HoaMai` (mai blossom), `HoaDao` (peach blossom), `BanhChung` (bánh chưng), `DenLong` (silk lantern), `DenOngSao` (star lantern), `LiXi` (lì xì envelope), `MamNguQua` (five-fruit tray), `PhaoGiay` (confetti popper), `NonLa` (conical hat), `XeMay` (motorbike), `XichLo` (cyclo), `GanhHangRong` (street vendor’s load), `Ghe` (Mekong boat), `QuatGiay` (paper fan), `AmTra` (teapot), `BatPho` (bowl of phở), `BanhMi` (bánh mì), `CaPhePhin` (phin coffee), `MaiDinh` (communal house roof), `CongLang` (village gate), `ChuaMotCot` (One Pillar Pagoda), `CauTre` (bamboo bridge), `RuongBacThang` (rice terraces), `GiengLang` (village well), `CoVietNam` (flag of Vietnam).

## Coming from lucide-react

Change `'lucide-react'` to `'@homielab/vui-icons'`. Every icon has its Lucide names, with and without `Icon`, old names too (`Home`, `Trash`, `HelpCircle`), and the types `LucideIcon` and `LucideProps` are here. What differs:

- The set is smaller: icons chosen for apps. An icon that is missing is a type error.
- Near twins share one drawing: `UserRound` is `User`, `CircleCheckBig` is `CircleCheck`.
- The line is lighter by default (Lucide: 2). Set `strokeWidth={2}` to keep it.
- Not here: names that start with `Lucide` (`LucideSearch`), `Icon`, `icons`, `createLucideIcon` (use `createIcon`), `LucideProvider`, `lucide-react/dynamic` and the `lucide` class.

All icons are our own drawings.

## Your own icon

```tsx
import { createIcon } from '@homielab/vui-icons'

export const Box = createIcon('Box', 'M5 5h14v14H5Z')
```

## Without React

Each icon is a file: `@homielab/vui-icons/svg/search.svg`. Paste its content into the page to have it follow the text colour; in an `<img>` it is always black.

MIT
