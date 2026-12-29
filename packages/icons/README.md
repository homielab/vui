# @homielab/vui-icons

398 line icons from [Vietnam UI](https://vui.homielab.com/en/), for React and as SVG files. One stroke, the colour of the text, no CSS to load. The rest of Vietnam UI is not needed.

[Browse and search the icons](https://vui.homielab.com/en/components/icon/)

```sh
bun add @homielab/vui-icons
```

```tsx
import { Search, Trash2 } from '@homielab/vui-icons'

<Search />
<Trash2 size={16} />
<Search className='size-5 text-red-700' label='Search' />
```

Your bundle gets only the icons you import.

## Props

Any `<svg>` attribute, and:

| Prop | Default | |
| --- | --- | --- |
| `size` | `24` | Pixels, or any CSS length. A CSS class can set the size too. |
| `color` | `currentColor` | |
| `strokeWidth` | by size | 1.5 to 2: small icons get a heavier line. |
| `label` | | The name for screen readers. Without it the icon is hidden from them. |

## Coming from lucide-react

Change `'lucide-react'` to `'@homielab/vui-icons'`. Every icon has its Lucide names, with and without `Icon`, old names too (`Home`, `Trash`, `HelpCircle`), and the types `LucideIcon` and `LucideProps` are here. What differs:

- This set has 398 icons, chosen for apps. An icon that is missing is a type error.
- Near twins share one drawing: `UserRound` is `User`, `CircleCheckBig` is `CircleCheck`.
- The line is lighter by default (Lucide: 2). Set `strokeWidth={2}` to keep it.
- There is no `absoluteStrokeWidth` and no `lucide` class.

All icons are our own drawings.

## Your own icon

```tsx
import { createIcon } from '@homielab/vui-icons'

export const Box = createIcon('Box', 'M5 5h14v14H5Z')
```

## Without React

Each icon is a file: `@homielab/vui-icons/svg/search.svg`. Paste its content into the page to have it follow the text colour; in an `<img>` it is always black.

MIT
