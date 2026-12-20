// Writes the editor and terminal themes from dist/tokens.json (run after build):
//
//   themes/vscode/themes/*.json   VS Code colour themes (light + dark)
//   themes/zed/vietnam-ui.json  Zed theme family (light + dark)
//   themes/terminal/<app>/…       Ghostty, Kitty, Alacritty, WezTerm,
//                                 Windows Terminal, iTerm2
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

import { SLUGS, palette, terminals, useTokens, vscodeTheme, zedTheme } from '../src/themes/themes.mjs'

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)))
useTokens(JSON.parse(await readFile(path.join(root, 'dist/tokens.json'), 'utf8')))

let count = 0
for (const theme of ['light', 'dark']) {
  const vscode = path.join(root, 'themes/vscode/themes', `${SLUGS[theme]}-color-theme.json`)
  await mkdir(path.dirname(vscode), { recursive: true })
  await writeFile(vscode, JSON.stringify(vscodeTheme(theme), null, 2) + '\n')
  count++
  const p = palette(theme)
  for (const make of Object.values(terminals)) {
    const { file, text } = make(theme, p)
    const out = path.join(root, 'themes/terminal', file)
    await mkdir(path.dirname(out), { recursive: true })
    await writeFile(out, text)
    count++
  }
}
await mkdir(path.join(root, 'themes/zed'), { recursive: true })
await writeFile(path.join(root, 'themes/zed/vietnam-ui.json'), JSON.stringify(zedTheme(), null, 2) + '\n')
count++
console.log(`themes: ${count} files → themes/`)
