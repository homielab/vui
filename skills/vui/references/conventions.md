# Vietnam UI: component conventions

Read before writing a new component or guessing the markup of one: every component follows the same few rules.

## Classes

- A block is `vui-<block>`: `vui-card`, `vui-dialog`, `vui-nav-menu`.
- A part of it is `vui-<block>-<part>`: `vui-card-title`, `vui-dialog-actions`, `vui-nav-menu-item`.
- No class for a variant or a state: those are attributes (below).
- All of it sits in `@layer vui.components`, so your own CSS wins without `!important`.

## Variants: `data-*`

| Attribute | Values | Notes |
| --- | --- | --- |
| `data-size` | `sm`, `lg` | No attribute is the middle size (40px controls). On the control itself: `.vui-btn`, `.vui-input`, `.vui-select`, `.vui-checkbox`… |
| `data-tone` | see [Tones](#tones) | No attribute is the component's default tone. |
| `data-orientation` | `horizontal`, `vertical` | |
| `data-status` | `done`, `danger` | A step or an event that is finished or has failed. The current one uses `aria-current`. |
| `data-variant` | a name per component (`primary`, `quiet`, `plain`, `inline`…) | A different look of the same thing. |
| `data-icon` | no value | An icon-only button: square, `aria-label` required. |
| `data-side`, `data-align` | `start`, `end`, `top`, `bottom`… | Where it sits. `start` / `end` follow the writing direction. |

## States: native attributes and ARIA

A state is the attribute the browser and screen readers already know; the CSS reads that attribute, so the look and the meaning cannot drift apart.

| State | Markup |
| --- | --- |
| Disabled | `disabled`; `aria-disabled="true"` on what cannot take `disabled` (a link) |
| Invalid | `aria-invalid="true"` on the control (also `:user-invalid`); `data-invalid` on the `.vui-field` or `.vui-fieldset` around it, which turns its `.vui-hint` into the error |
| Current page or step | `aria-current="page"` / `"step"` |
| Chosen, pressed, checked | `aria-selected`, `aria-pressed`, `:checked` |
| Open | `[open]` on `<details>` and `<dialog>`, `aria-expanded` on the button that opens something |
| Busy | `aria-busy="true"` |

There is no `.is-active` and no `data-state`.

## Tones

One set of names everywhere:

| Tone | Means |
| --- | --- |
| `neutral` | no meaning, quiet |
| `primary` | the brand's cinnabar red: the main action |
| `accent` | a warning, something to look at |
| `success` | done, on, synced |
| `info` | neutral information |
| `highlight` | a special occasion (Tết, an anniversary); carries no state |
| `danger` | an error, a delete |

There is no `warning` (use `accent`) and no `error` (use `danger`). A component takes only the tones that make sense for it. Colour never carries the meaning alone: an icon or words go with it.

## Focus

Keyboard focus is always 2px of `--vui-color-focus`, in one of three shapes:

| Shape | CSS | For |
| --- | --- | --- |
| Outline | `outline: 2px solid var(--vui-color-focus); outline-offset: 2px` | links, text, anything without its own surface |
| Double ring | `box-shadow: 0 0 0 2px var(--vui-focus-gap), 0 0 0 4px var(--vui-color-focus)` with `outline: 2px solid transparent` | controls with a filled surface: buttons, checkboxes, switches |
| Inset outline | `outline-offset: -2px` | items inside a frame that clips: menu items, tabs, navigation links |

Text boxes (Input, Select, Textarea) put the outline right on their border (`outline-offset: 0`). Set `--vui-focus-gap` to the surface a control sits on when it is not the page background. With forced colours (Windows high contrast) every ring is the system's `Highlight`.

## Every stylesheet

- Colours, sizes, corners and layers come from tokens: no loose hex, radius or `z-index`.
- Logical properties only (`margin-inline-start`, `inset-inline-end`), so right-to-left pages work.
- A `forced-colors` block when backgrounds or shadows carry meaning, and a `prefers-reduced-motion` block when something moves.

## React props

| Prop | Rule |
| --- | --- |
| `size`, `tone`, `orientation` | the same names and values as the `data-*` attributes |
| `className` | merged with the component's classes. `className`, `ref` and the remaining props go to the root element; on a field with a label, to the control itself |
| `fieldClassName` | the class of the wrapper, when the component draws a label and a hint around its control (`.vui-field`). Any other wrapper's class prop is named after that wrapper: `wrapClassName` (Table, FAB), `anchorClassName` (Badge) |
| `render` | swaps the element for your own, such as your router's link: `<Link render={<NextLink href='/' />}>` |
| `onChange` | on components that are one native input (Input, Textarea, Select, Checkbox, Switch): the native event |
| `onValueChange` | on composed controls (RadioGroup, Rating, Calendar): the new value. RadioGroup, Rating and Slider also take `onChange`; Switch also has `onCheckedChange` |
| `label`, `hint`, `error` | the field's label, its note, and the error that replaces the note (read out when it appears) |
| `label`, `labels`, `closeLabel`, `moreLabel`… | words read by screen readers that are not on screen |

Parts are flat names (`DialogTitle`, `TabsList`), each file exports the props type of every component (`DialogTitleProps`), and ids come from `useId`.

## Vietnamese by default

Words a component writes or reads out by itself ("Đóng", "Đang tải", "và 3 người khác") are Vietnamese by default. Each has a prop to change it: one `…Label` prop for one phrase, `labels` for several. For every component at once, wrap the app in `<VuiProvider locale='en'>` (`@/lib/locale`): every component, and the lunar blocks, have English words of their own.

```tsx
<DialogContent closeLabel='Close'>…</DialogContent>
<AvatarGroup moreLabel={(n) => `and ${n} others`}>…</AvatarGroup>
<Pagination labels={{ nav: 'Pages', previous: 'Previous', next: 'Next' }} … />
```

## A component's docs page

In this order, the same in Vietnamese and in English, with the same examples:

1. One sentence: what it is for.
2. A live `<Preview>` of the plain HTML.
3. **Guidelines**: when to use it, when not, accessibility, its shape.
4. **React**: the import and one example, then notes on props.
5. The install line.
