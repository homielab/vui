// Builds packages/icons/dist/, the npm package @homielab/vui-icons, from the interface icons
// (src/icons/ui/*.svg), the Vietnamese life icons (src/icons/*.svg) and src/icons/ui-aliases.json
// (other names of the same icon, so code written for lucide-react keeps its names).
import { copyFile, mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises'

import { VN_ICON_STORIES } from '../site/src/data/vn-icons.ts'

const root = new URL('../', import.meta.url)
const icons = new URL('src/icons/', root)
const dist = new URL('packages/icons/dist/', root)

/** trash-2 → Trash2 */
const pascal = (name) => name.replace(/(?:^|-)(\w)/g, (_, c) => c.toUpperCase())

const svgs = async (folder) => (await readdir(new URL(folder, icons))).filter((f) => f.endsWith('.svg')).sort().map((f) => folder + f)
const ui = await svgs('ui/')
const life = await svgs('./')
const titles = Object.fromEntries(VN_ICON_STORIES.map(({ name, vi, en }) => [name, `${vi[0]}: ${en[0]}`]))
const aliases = JSON.parse(await readFile(new URL('src/icons/ui-aliases.json', root), 'utf8'))
const others = {}
for (const [alias, name] of Object.entries(aliases)) (others[name] ??= []).push(alias)

await rm(dist, { recursive: true, force: true })
await mkdir(new URL('svg/', dist), { recursive: true })

const code = []
const types = []
const seen = new Set()
for (const file of [...ui, ...life]) {
  const name = file.replace(/^.*\/|\.svg$/g, '')
  if (seen.has(name)) throw new Error(`two icons are named ${name}`)
  seen.add(name)
  const paths = [...(await readFile(new URL(file, icons), 'utf8')).matchAll(/ d="([^"]+)"/g)]
  if (paths.length !== 1) throw new Error(`${file}: draw the icon as one <path>, found ${paths.length}`)
  await copyFile(new URL(file, icons), new URL(`svg/${name}.svg`, dist))
  const main = `${pascal(name)}Icon`
  const more = [pascal(name), ...(others[name] ?? []).flatMap((alias) => [alias, `${alias}Icon`])]
  delete others[name]
  const exported = `export { ${more.map((alias) => `${main} as ${alias}`).join(', ')} }`
  code.push(`export const ${main} = /* @__PURE__ */ createIcon('${main}', '${paths[0][1]}')`, exported)
  types.push(`${titles[name] ? `/** ${titles[name]} */\n` : ''}export declare const ${main}: VuiIcon`, exported)
}
if (Object.keys(others).length) throw new Error(`ui-aliases.json names icons that do not exist: ${Object.keys(others)}`)

await writeFile(
  new URL('index.js', dist),
  `import { createElement, forwardRef } from 'react'

export function createIcon(name, d) {
  const Icon = forwardRef(({ size, color = 'currentColor', strokeWidth, absoluteStrokeWidth, label, children, ...props }, ref) => {
    // Small icons get a heavier line, so it does not fade. Without a size a class may set one: 1.75 suits 16 to 24px
    const line = strokeWidth ?? (typeof size === 'number' ? Math.max(1.5, 28 / size) : 1.75)
    const named = label ?? props['aria-label'] ?? props['aria-labelledby']
    // A role, a title, a child or any aria attribute says the icon means something: leave it to the caller
    const plain = !named && !children && !('role' in props) && !('title' in props) && !Object.keys(props).some((key) => key.startsWith('aria-'))
    return createElement(
      'svg',
      {
        ref,
        xmlns: 'http://www.w3.org/2000/svg',
        width: size ?? 24,
        height: size ?? 24,
        viewBox: '0 0 24 24',
        fill: 'none',
        stroke: color,
        strokeWidth: absoluteStrokeWidth ? (Number(line) * 24) / (Number(size ?? 24) || 24) : line,
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
        role: named ? 'img' : undefined,
        'aria-label': label,
        'aria-hidden': plain ? true : undefined,
        focusable: 'false',
        ...props
      },
      createElement('path', { d }),
      children
    )
  })
  Icon.displayName = name
  return Icon
}

${code.join('\n')}
`
)
await writeFile(
  new URL('index.d.ts', dist),
  `import type { ForwardRefExoticComponent, RefAttributes, SVGProps } from 'react'

export interface IconProps extends Omit<SVGProps<SVGSVGElement>, 'ref'>, RefAttributes<SVGSVGElement> {
  /** Width and height: a number is pixels, a string any CSS length. Default 24. */
  size?: number | string
  /** The accessible name. Without it the icon is decoration, hidden from screen readers. */
  label?: string
  /** Keep the line at strokeWidth pixels whatever the size. Needs a size in pixels. */
  absoluteStrokeWidth?: boolean
}
export type VuiIcon = ForwardRefExoticComponent<IconProps>
/** The names lucide-react gives these types. */
export type { IconProps as LucideProps, VuiIcon as LucideIcon }

/** Makes an icon component from a drawing of your own: one path on a 24 × 24 grid. */
export declare function createIcon(name: string, d: string): VuiIcon

${types.join('\n')}
`
)
console.log(`@homielab/vui-icons: ${ui.length} interface and ${life.length} Vietnamese life icons, ${Object.keys(aliases).length} other names → packages/icons/dist/`)
