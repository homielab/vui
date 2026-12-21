// `prepare` runs on a git install and on `bun install` in this repo. The build needs the
// devDependencies, which npm installs for a git dependency but bun does not: there it explains
// what to do instead of failing the whole install.
import { spawnSync } from 'node:child_process'
import { createRequire } from 'node:module'

try {
  createRequire(import.meta.url).resolve('style-dictionary')
} catch {
  console.warn(
    '@homielab/vui: dist/ is not built because the build tools are not installed (bun does not install ' +
      'devDependencies for a git dependency). Use the package from the npm registry, or install from git with npm.'
  )
  process.exit(0)
}
const run = spawnSync(process.execPath, ['scripts/build.mjs'], { stdio: 'inherit' })
process.exit(run.status ?? 1)
