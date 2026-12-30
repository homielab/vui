// Smaller copies of the pictures in public/origins and public/banners, so phones don't download
// the full-size file. scripts/images.mjs writes them before dev and build
// (public/<folder>/<width>/<name>.webp, gitignored); components ask for a
// srcset here.
import { existsSync } from 'node:fs'
import path from 'node:path'

import sharp from 'sharp'

export const WIDTHS = [480, 800]
// Astro builds from the site folder; the bundled copy of this file lives elsewhere
const PUBLIC = path.resolve('public')

/** The photo's real size and a srcset of it ('/origins/x.webp'). */
export async function responsive(src) {
  const { width, height } = await sharp(path.join(PUBLIC, src)).metadata()
  const dir = path.dirname(src)
  const name = path.basename(src)
  const smaller = WIDTHS.filter((w) => w < width && existsSync(path.join(PUBLIC, dir, String(w), name)))
  const srcset = [...smaller.map((w) => `${dir}/${w}/${name} ${w}w`), `${src} ${width}w`].join(', ')
  return { width, height, srcset }
}
