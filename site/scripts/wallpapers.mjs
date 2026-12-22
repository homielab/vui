// Writes the wallpapers of src/wallpapers.mjs to public/wallpapers (not in git):
// 4 designs × 2 themes × 3 sizes as PNG, and small WebP copies for the docs page.
// Runs before dev and build; skips the work when nothing it draws from changed.
import { createHash } from 'node:crypto'
import { mkdir, readFile, stat, writeFile } from 'node:fs/promises'
import path from 'node:path'

import sharp from 'sharp'

import { DESIGNS, SIZES, THEMES, fileName, thumbName, wallpaperSvg } from '../src/wallpapers.mjs'

const MAX_BYTES = 3 * 1024 * 1024
const THUMB_WIDTH = { phone: 360, desktop: 800 }

const site = path.resolve(import.meta.dirname, '..')
const out = path.join(site, 'public/wallpapers')
const sources = ['dist/tokens.json', 'src/lotus/lotus.mjs', 'site/src/wallpapers.mjs', 'site/scripts/wallpapers.mjs']
const tokensText = await readFile(path.join(site, '../dist/tokens.json'), 'utf8')
const tokens = JSON.parse(tokensText)

const hash = createHash('sha256')
for (const file of sources) hash.update(await readFile(path.join(site, '..', file)))
const stamp = hash.digest('hex')
const jobs = DESIGNS.flatMap((design) => Object.keys(THEMES).flatMap((theme) => Object.keys(SIZES).map((size) => ({ design, theme, size }))))
const have = async (file) => !!(await stat(path.join(out, file)).catch(() => null))
const fresh =
  (await readFile(path.join(out, '.stamp'), 'utf8').catch(() => '')) === stamp &&
  (await Promise.all(jobs.map(({ design, theme, size }) => have(fileName(design, theme, size))))).every(Boolean)

if (fresh) console.log('wallpapers: up to date')
else {
  await mkdir(path.join(out, 'thumbs'), { recursive: true })
  let bytes = 0
  for (const { design, theme, size } of jobs) {
    const { width, height, layout } = SIZES[size]
    const name = fileName(design, theme, size)
    // Flat grounds and thin lines: 64 colours hold every edge and keep a 5K picture small
    const png = await sharp(Buffer.from(wallpaperSvg(tokens, design, theme, size)))
      .png({ palette: true, colours: 64, dither: 0, effort: 7, compressionLevel: 9 })
      .toBuffer()
    const meta = await sharp(png).metadata()
    if (meta.width !== width || meta.height !== height) throw new Error(`${name}: ${meta.width} × ${meta.height}, expected ${width} × ${height}`)
    if (png.length > MAX_BYTES) throw new Error(`${name}: ${png.length} bytes, over ${MAX_BYTES}; draw less detail`)
    await writeFile(path.join(out, name), png)
    bytes += png.length
    if (size === layout) await sharp(png).resize({ width: THUMB_WIDTH[layout] }).webp({ quality: 82 }).toFile(path.join(out, thumbName(design, theme, layout)))
  }
  await writeFile(path.join(out, '.stamp'), stamp)
  console.log(`wallpapers: ${jobs.length} pictures written, ${(bytes / 1048576).toFixed(1)} MB`)
}
