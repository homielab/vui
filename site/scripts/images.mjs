// Writes smaller copies of the pictures in public/origins and public/banners (see src/images.mjs).
// Runs before dev and build; skips copies that are already up to date.
import { mkdir, readdir, stat } from 'node:fs/promises'
import path from 'node:path'

import sharp from 'sharp'

import { WIDTHS } from '../src/images.mjs'

let made = 0
for (const folder of ['origins', 'banners']) {
  const dir = path.resolve(import.meta.dirname, '../public', folder)
  for (const name of (await readdir(dir)).filter((f) => f.endsWith('.webp'))) {
    const file = path.join(dir, name)
    const { width } = await sharp(file).metadata()
    const changed = (await stat(file)).mtimeMs
    for (const w of WIDTHS.filter((w) => w < width)) {
      const out = path.join(dir, String(w), name)
      const done = await stat(out).catch(() => null)
      if (done && done.mtimeMs >= changed) continue
      await mkdir(path.dirname(out), { recursive: true })
      await sharp(file).resize({ width: w }).webp({ quality: 75 }).toFile(out)
      made++
    }
  }
}
console.log(`images: ${made} smaller copies written`)
