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

CI runs `bun run check` and verifies that generated files are committed; it skips changes that only touch root `*.md` files, `LICENSE` or `.github/assets/`.

End-to-end checks (axe in both themes, on the built site) do not run in CI. Run them on your machine before each release, and when you change CSS, tokens or docs:

```sh
bun run site:build
bunx playwright install chromium   # once
bun run test:e2e
```

## Deploying the docs

The docs site is an assets-only Cloudflare Worker named `vui`, served at https://vui.homielab.com (`site/cloudflare.config.ts`). Pushes to `main` deploy it through `.github/workflows/deploy-docs.yml`, which needs the repository secrets `CLOUDFLARE_API_TOKEN` (Workers Scripts: Edit, Workers Routes: Edit, Zone: Read for homielab.com) and `CLOUDFLARE_ACCOUNT_ID`.

From your own machine:

```sh
bunx cf auth login   # once
bun run site:deploy  # astro build, then cf deploy ./dist
```

`bun run --cwd site deploy:dry` builds and checks the upload without deploying.

## Where things live

| To change | Edit | Then |
| --- | --- | --- |
| A colour, size or other token | `src/tokens/*.json` (DTCG 2025.10); full hue scales: `scripts/tools/scales.py` | `bun run check` |
| How a component looks | `src/css/components/<name>.css`, named like its docs page; `_*.css` are parts several share | `bun run check`, then look at its docs page in both themes |
| A React component | `registry/vui/**`, `registry/registry.json` | `bun run typecheck && bun run lint && bun run build:registry && bun run test:ui` |
| A motif | `src/patterns/*.svg` | `bun run build` |
| The lotus | `src/lotus/lotus.mjs` | `bun run build:all` |
| Editor and terminal colours | `src/themes/themes.mjs` | `bun run build:themes && bun run test` |
| Docs | `site/src/content/docs/` (Vietnamese at the root, English in `en/`) | `bun run site:dev` |
| A live React example in the docs | `site/src/demos/<name>.tsx` and `en/<name>.tsx` (import from `@/components/ui/…` as an app would), then on both pages `<ReactDemo name="<name>"><Demo client:visible /></ReactDemo>`; the source shown under it is the file itself | `bun run typecheck && bun run site:build`, `bun run test:e2e -g "React demo"` after adding it to `DEMOS` in `tests/e2e/site.spec.ts` |
| The AI skill | `skills/vui/SKILL.md`, `references/components.md` | `bun run package:skill` |

Never edit generated files: `dist/`, `themes/vscode/themes/`, `themes/terminal/*/`, `site/public/r/`, `registry/vui/ui/lotus-paths.ts`, `skills/vui/references/tokens.md`. CI fails when they are out of date, so commit them after `bun run check`.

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

Each change that users will notice gets a line under `## Unreleased` in `CHANGELOG.md`, written by hand: what changed for the user, not how. At a release that heading becomes the version and date. Releases are tagged `vX.Y.Z`; attach `dist/vui.skill` and `themes/vscode/vietnam-ui-X.Y.Z.vsix` to the GitHub release. Pushing the tag publishes the VS Code extension to Open VSX and the VS Code Marketplace (`.github/workflows/publish-extension.yml`, trusted publishing, no token): It also opens a pull request to `zed-industries/extensions` that releases the Zed extension (`themes/zed`; its `extension.toml` takes the version from `package.json` when the themes are built). Bump `package.json` and `themes/vscode/package.json` to the same version and rebuild the themes first, or the job stops. The package is published to npm as `@homielab/vui` (`bun publish`) from the release tag.

Commit messages: one title line, imperative, no trailers.
