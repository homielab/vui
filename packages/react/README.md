# @homielab/vui-react

The React components of [Vietnam UI](https://vui.homielab.com/en/), ready to import: buttons, forms, dialogs, menus, tables, charts, and inputs for Vietnamese phone numbers, amounts and addresses. Accessible, typed, with words in Vietnamese and English.

Every component with its examples and props: [vui.homielab.com](https://vui.homielab.com/en/components/button/)

## Install

Needs React 19 or later.

```sh
bun add @homielab/vui-react @homielab/vui
```

The CSS comes from `@homielab/vui`. Load it once, in your main CSS file:

```css
@import '@homielab/vui/vui.css';
@import '@homielab/vui/patterns.css';
```

With Tailwind CSS v4, fonts or the theme script: see [Getting started](https://vui.homielab.com/en/getting-started/).

## Use

```tsx
import { Button, Dialog, DialogContent, DialogTitle, DialogTrigger, VuiProvider } from '@homielab/vui-react'

export function App() {
  return (
    <VuiProvider locale='en'>
      <Dialog>
        <DialogTrigger render={<Button>Open</Button>} />
        <DialogContent>
          <DialogTitle>The Vạn family</DialogTitle>
        </DialogContent>
      </Dialog>
    </VuiProvider>
  )
}
```

- Your bundle gets only the components you import. Each one also has a path of its own: `@homielab/vui-react/button`.
- The words components write by themselves are Vietnamese without `VuiProvider`.
- Works with React Server Components: `'use client'` is on the files that need it.
- Keep `@homielab/vui-react` and `@homielab/vui` at the same version.

## Reading the docs

The examples there import from the copies the shadcn registry makes. With this package:

| In the docs | Here |
| --- | --- |
| `@/components/ui/button` | `@homielab/vui-react/button` |
| `@/lib/locale`, `@/lib/vui` | `@homielab/vui-react/locale`, `@homielab/vui-react/vui` |
| `@/lib/lunar`, `vi`, `vnd`, `vn-id`, `vietqr`, `vn-address` | `@homielab/vui/lunar`… |

To own and edit the source of a component, take it [from the registry](https://vui.homielab.com/en/react/) instead: it is the same code.

MIT
