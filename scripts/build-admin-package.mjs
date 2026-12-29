// Builds packages/admin/dist/, the npm package @homielab/vui-admin: each file of src/ becomes one
// ES module with its .d.ts. Needs packages/react/dist/ (bun run build:react-package).
import { execFileSync } from 'node:child_process'
import { rm } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('..', import.meta.url))
await rm(path.join(root, 'packages/admin/dist'), { recursive: true, force: true })
try {
  execFileSync(path.join(root, 'node_modules/.bin/tsc'), ['-p', path.join(root, 'packages/admin')], { stdio: 'inherit' })
} catch {
  process.exit(1)
}
console.log('@homielab/vui-admin → packages/admin/dist/')
