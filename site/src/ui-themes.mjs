// A UI theme on part of a page, for the docs: an app imports the theme's CSS instead, which sets
// the same properties on :root. Read from the repo's own build (dist/themes/).
import { existsSync, readFileSync } from 'node:fs'
import path from 'node:path'

const root = path.resolve(process.cwd(), process.cwd().endsWith('site') ? '..' : '.')
const json = (file) => JSON.parse(readFileSync(path.join(root, file), 'utf8'))

/** Inline styles for a light and a dark pane, the mode names, and the theme's own rules, scoped. */
export function uiTheme(slug) {
  const info = json('dist/themes/index.json').find((t) => t.slug === slug)
  if (!info) throw new Error(`No UI theme "${slug}" in dist/themes/`)
  const base = json('dist/tokens.json').themes
  const own = json(`dist/themes/${slug}/tokens.json`).themes
  const style = (mode) =>
    Object.entries(own[mode])
      .filter(([name, value]) => value !== base[mode][name])
      .map(([name, value]) => `--${name}:${value}`)
      .join(';')
  const file = path.join(root, 'src/tokens/themes', slug, 'theme.css')
  const rules = existsSync(file)
    ? `@layer vui.base, vui.components;@layer vui.theme;@layer vui.theme{[data-ui-theme='${slug}']{${readFileSync(file, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replaceAll(':root', '&')}}}`
    : ''
  return { names: { light: info.light.name, dark: info.dark.name }, light: style('light'), dark: style('dark'), rules }
}
