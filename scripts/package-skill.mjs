// Packs skills/vui/ into dist/vui.skill (a zip with vui/SKILL.md at the top)
// for the Claude app. Claude Code reads the folder directly.
import { execFileSync } from 'node:child_process'
import { mkdirSync, rmSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)))
const out = path.join(root, 'dist/vui.skill')
mkdirSync(path.join(root, 'dist'), { recursive: true })
rmSync(out, { force: true })
execFileSync('zip', ['-qr', out, 'vui', '-x', '*.DS_Store'], { cwd: path.join(root, 'skills') })
console.log(`skill → dist/vui.skill`)
