# Vietnam UI starter: Admin

An admin app on `@homielab/vui-admin`, Vite, React and TanStack Router: sign-in, an overview with figures and a chart, a list whose search and page are in the address, a form that says what is not saved and asks before it saves, settings, and a quick search on Ctrl+K. In Vietnamese and English.

```sh
bunx degit homielab/vui/examples/admin my-app
cd my-app && bun install && bun run dev
```

Any name and password sign you in: the server is a pretend one, `src/fake-api.ts`, which answers `fetch('/api/…')` in the browser and forgets everything when the tab closes.

| File | What it holds |
| --- | --- |
| `src/admin.config.tsx` | The name, the menu, the commands of the quick search |
| `src/api.ts` | Where people sign in and where the data comes from |
| `src/main.tsx` | The routes |
| `src/pages/` | The pages |
| `src/text.ts` | The words, in both languages |

To use your own server, delete `src/fake-api.ts` and its import in `src/main.tsx`; the requests it has to answer are listed in that file and in the [guide](https://vui.homielab.com/en/admin/).

[Open in StackBlitz](https://stackblitz.com/github/homielab/vui/tree/main/examples/admin)
