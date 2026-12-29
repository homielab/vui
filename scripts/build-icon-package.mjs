// Builds packages/icons/dist/, the npm package @homielab/vui-icons, from src/icons/ui/*.svg and
// src/icons/ui-aliases.json (other names of the same icon, so code written for lucide-react keeps its names).
import { copyFile, mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises'

const root = new URL('../', import.meta.url)
const icons = new URL('src/icons/ui/', root)
const dist = new URL('packages/icons/dist/', root)

/** trash-2 → Trash2 */
const pascal = (name) => name.replace(/(?:^|-)(\w)/g, (_, c) => c.toUpperCase())

const files = (await readdir(icons)).filter((f) => f.endsWith('.svg')).sort()
const aliases = JSON.parse(await readFile(new URL('src/icons/ui-aliases.json', root), 'utf8'))
const others = {}
for (const [alias, name] of Object.entries(aliases)) (others[name] ??= []).push(alias)

await rm(dist, { recursive: true, force: true })
await mkdir(new URL('svg/', dist), { recursive: true })

const code = []
const types = []
for (const file of files) {
  const name = file.replace('.svg', '')
  const paths = [...(await readFile(new URL(file, icons), 'utf8')).matchAll(/ d="([^"]+)"/g)]
  if (paths.length !== 1) throw new Error(`${file}: draw the icon as one <path>, found ${paths.length}`)
  await copyFile(new URL(file, icons), new URL(`svg/${file}`, dist))
  const main = `${pascal(name)}Icon`
  const more = [pascal(name), ...(others[name] ?? []).flatMap((alias) => [alias, `${alias}Icon`])]
  delete others[name]
  const exported = `export { ${more.map((alias) => `${main} as ${alias}`).join(', ')} }`
  code.push(`export const ${main} = /* @__PURE__ */ createIcon('${main}', '${paths[0][1]}')`, exported)
  types.push(`export declare const ${main}: VuiIcon`, exported)
}
if (Object.keys(others).length) throw new Error(`ui-aliases.json names icons that do not exist: ${Object.keys(others)}`)

await writeFile(
  new URL('index.js', dist),
  `import { createElement } from 'react'

export function createIcon(name, d) {
  function Icon({ size, color = 'currentColor', strokeWidth, label, children, ...props }) {
    const named = label ?? props['aria-label'] ?? props['aria-labelledby']
    return createElement(
      'svg',
      {
        xmlns: 'http://www.w3.org/2000/svg',
        width: size ?? 24,
        height: size ?? 24,
        viewBox: '0 0 24 24',
        fill: 'none',
        stroke: color,
        // Small icons get a heavier line, so it does not fade. Without a size a class may set one: 1.75 suits 16 to 24px
        strokeWidth: strokeWidth ?? (typeof size === 'number' ? Math.max(1.5, 28 / size) : 1.75),
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
        role: named ? 'img' : undefined,
        'aria-label': label,
        'aria-hidden': named ? undefined : true,
        focusable: 'false',
        ...props
      },
      createElement('path', { d }),
      children
    )
  }
  Icon.displayName = name
  return Icon
}

${code.join('\n')}
`
)
await writeFile(
  new URL('index.d.ts', dist),
  `import type { FunctionComponent, SVGProps } from 'react'

export interface IconProps extends SVGProps<SVGSVGElement> {
  /** Width and height: a number is pixels, a string any CSS length. Default 24. */
  size?: number | string
  /** The accessible name. Without it the icon is decoration, hidden from screen readers. */
  label?: string
}
export type VuiIcon = FunctionComponent<IconProps>
/** The names lucide-react gives these types. */
export type { IconProps as LucideProps, VuiIcon as LucideIcon }

/** Makes an icon component from a drawing of your own: one path on a 24 × 24 grid. */
export declare function createIcon(name: string, d: string): VuiIcon

${types.join('\n')}
`
)
console.log(`@homielab/vui-icons: ${files.length} icons, ${Object.keys(aliases).length} other names → packages/icons/dist/`)
