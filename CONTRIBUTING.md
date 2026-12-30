# Contributing to Vietnam UI

Thank you for helping. Issues and pull requests are welcome in Vietnamese or English.

## Setup

```sh
bun install
bun install --cwd site
bun run check        # build everything, tests, typecheck, lint
bun run site:dev     # docs at http://localhost:4321
```

The docs read `dist/` straight from the repo: after changing `src/`, `bun run build` is enough, no reinstall of `site/`.

CI (`.github/workflows/ci.yml`) runs `bun run check` and verifies that generated files are committed. It runs on release tags (`v*`) and when started by hand from the Actions tab, not on pull requests: run `bun run check` yourself before you send one. A push to `main` that changes the package or the site is checked by the docs deploy.

End-to-end checks (axe in both themes, on the built site) do not run in CI. Run them on your machine before each release, and when you change CSS, tokens or docs:

```sh
bun run site:build
bunx playwright install chromium   # once
bun run test:e2e
```

## Deploying the docs

The docs site is an assets-only Cloudflare Worker named `vui`, served at https://vui.homielab.com (`site/cloudflare.config.ts`). Pushes to `main` deploy it through `.github/workflows/deploy-docs.yml` once `bun run check` passes there; it needs the repository secrets `CLOUDFLARE_API_TOKEN` (Workers Scripts: Edit, Workers Routes: Edit, Zone: Read for homielab.com) and `CLOUDFLARE_ACCOUNT_ID`.

From your own machine:

```sh
bunx cf auth login   # once
bun run site:deploy  # astro build, then cf deploy ./dist
```

`bun run --cwd site deploy:dry` builds and checks the upload without deploying.

## Where things live

| To change | Edit | Then |
| --- | --- | --- |
| A theme's colours | `src/tokens/themes/<name>/light.json`, `dark.json` (the same tokens in every theme) | `bun run check` |
| A theme's corners, beam or title font | `src/tokens/themes/<name>/shape.json`: only the primitive tokens it changes. What tokens cannot say goes in `theme.css` | `bun run check` |
| A new theme | a folder in `src/tokens/themes/` with `theme.json`, `light.json`, `dark.json`; the build and the contrast tests pick it up. Add it to `site/src/content/docs/themes.mdx` and `en/themes.mdx` | `bun run check` |
| A size, hue or other shared token | `src/tokens/primitive.json` (DTCG 2025.10); full hue scales: `scripts/tools/scales.py` | `bun run check` |
| How a component looks | `src/css/components/<name>.css`, named like its docs page; `_*.css` are parts several share | `bun run check`, then look at its docs page in both themes |
| A React component | `registry/vui/**`, `registry/registry.json` | `bun run typecheck && bun run lint && bun run build:registry && bun run test:ui` |
| A motif | `src/patterns/*.svg` | `bun run build` |
| A Vietnamese life icon | `src/icons/<name>.svg` (24 × 24, one `<path>`, no `transform`), its names and story in `site/src/data/vn-icons.ts` | `bun run build:all`, then look at it at 16px |
| An interface icon | `src/icons/ui/<name>.svg` (named as in Lucide, 24 × 24, one `<path>`, no `transform`, your own drawing; curve only what is curved in real life), its words in `site/src/data/ui-icons.ts`, other names people import it by in `src/icons/ui-aliases.json` | `bun run build:all`, then look at it at 16px |
| The lotus | `src/lotus/lotus.mjs` | `bun run build:all` |
| Editor and terminal colours | `src/themes/themes.mjs` | `bun run build:themes && bun run test` |
| Docs | `site/src/content/docs/` (Vietnamese at the root, English in `en/`) | `bun run site:dev` |
| A live React example in the docs | `site/src/demos/<name>.tsx` and `en/<name>.tsx` (import from `@/components/ui/…` as an app would), then on both pages `<ReactDemo name="<name>"><Demo client:visible /></ReactDemo>`; the source shown under it is the file itself | `bun run typecheck && bun run site:build`, `bun run test:e2e -g "React demo"` after adding it to `DEMOS` in `tests/e2e/site.spec.ts` |
| The AI skill | `skills/vui/SKILL.md`, `references/components.md` | `bun run package:skill` |

Never edit generated files: `dist/`, `themes/vscode/themes/`, `themes/terminal/*/`, `site/public/r/`, `registry/vui/ui/lotus-paths.ts`, `registry/vui/ui/vn-icon-paths.ts`, `registry/vui/ui/icons.ts`, `skills/vui/references/tokens.md`. CI fails when they are out of date, so commit them after `bun run check`.

## Rules

- Components use semantic tokens only (`--vui-color-primary-default`), never primitives or hex values.
- Text 4.5:1, control borders and focus 3:1, in both themes. `bun run test` checks the token pairs; add a pair to `tests/unit/tokens.test.mjs` when a component uses a new one.
- An interactive React component has a behaviour test in `tests/ui/behaviour.test.tsx` (what opens and closes, where focus goes, what a key does, what a screen reader is told). Wait with `until()`, never a fixed delay; no copy or sizes in assertions.
- Respect `prefers-reduced-motion`, `prefers-contrast` and forced colours.
- New CSS goes inside `@layer vui.components`, with the `vui-` prefix.
- A component file that uses another file's classes, or overrides its rules, starts with `/* @requires other _part */`: its file in `dist/components/` imports them, and `vui.css` puts them first. `tests/unit/css-files.test.mjs` says when one is missing.
- The lotus (`src/lotus/lotus.mjs`) is pure geometry: keep it symmetric (three rings of eight petals, stamens, a 1 + 6 + 12 seed pod).
- Motifs are original drawings after traditional patterns; describe the source when you add one.
- Read the [principles](https://vui.homielab.com/en/principles/): one bold element per screen.
- Every docs page exists in Vietnamese and English.

## Naming

Code name, slug, package scope, CSS prefix: `vui`. Display name: **Vietnam UI**. Themes: **Men Ngọc** (light), **Sơn Mài** (dark).

## Releases

Each change that users will notice gets a line under `## Unreleased` in `CHANGELOG.md`, written by hand: what changed for the user, not how. At a release that heading becomes the version and date (`## 1.2.0 - 2027-01-31`): the What's new page and the RSS feed of the docs are made from this file. Releases are tagged `vX.Y.Z`; attach `dist/vui.skill` and `themes/vscode/vietnam-ui-X.Y.Z.vsix` to the GitHub release. The release tag publishes four npm packages at one version: `@homielab/vui`, `@homielab/vui-icons` (`packages/icons`), `@homielab/vui-react` (`packages/react`, compiled from `registry/`) and `@homielab/vui-admin` (`packages/admin`). Raise the version in all four `package.json` files, the `@homielab/vui` peer range of `packages/react`, and the `@homielab/vui` and `@homielab/vui-react` peer ranges of `packages/admin`.

The editor extensions (VS Code, Open VSX, Zed) have a version of their own, apart from the package's: `version` in `themes/vscode/package.json`; `themes/zed/extension.toml` takes it when the themes are built. Bump it only when a file under `themes/vscode/` or `themes/zed/` changes: raise the version, run `bun run build`, and add the version to `themes/vscode/CHANGELOG.md`. `tests/unit/extension-version.test.mjs` fails when those files differ from the last release tag and the version is the same. Every release tag runs `.github/workflows/publish-extension.yml` (trusted publishing, no token), which publishes only where that version is not out yet: Open VSX, the VS Code Marketplace, and a pull request to `zed-industries/extensions` for Zed, whose commit it tags `theme-vX.Y.Z`. A release that did not touch the themes publishes no extension.

Commit messages: one title line, imperative, no trailers.
