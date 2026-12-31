// Draws the docs pictures of the Neovim, Helix, tmux and terminal themes,
// site/public/themes/<app>-<theme>.webp. The apps really run, in a throwaway
// container with the generated theme files; the screen they paint is read back
// from tmux and drawn with the terminal palette.
//
//   bun run build:all && bun install --cwd site   (theme files, fonts)
//   node scripts/tools/terminal-shots.mjs
//
// Needs Docker, and the Chrome on this machine through Playwright.
import { execFileSync } from 'node:child_process'
import { mkdirSync, readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

import { chromium } from '@playwright/test'

import { SLUGS, THEMES, palette, useTokens } from '../../src/themes/themes.mjs'

const root = fileURLToPath(new URL('../../', import.meta.url))
const sharp = createRequire(path.join(root, 'site/package.json'))('sharp')
const out = path.join(root, 'site/public/themes')
const IMAGE = 'vui-terminal-shots'
const COLS = 96
const ROWS = 27
const tokens = (file) => JSON.parse(readFileSync(path.join(root, 'dist', file), 'utf8'))
useTokens(tokens('tokens.json'), tokens('themes/dam-sen/tokens.json'))

const SAMPLE = `// Gia phả họ Vạn: mỗi đời một con triện
import { useMemo, useState } from 'react'
import { Seal } from './seal'

type Generation = { level: number; name: string; born?: number }

const MAX_LEVEL = 12
const lunarYear = /^(Giáp|Ất|Bính|Đinh|Mậu)\\s\\w+$/u

export function FamilyTree({ people }: { people: Generation[] }) {
  const [open, setOpen] = useState(true)
  const sorted = useMemo(
    () => people.filter((p) => p.level <= MAX_LEVEL),
    [people]
  )

  if (sorted.length === 0) return null

  return (
    <section className="vui-card" aria-label="Gia phả">
      {sorted.map((p) => (
        <Seal key={p.name} label={\`Đời thứ \${p.level}\`} />
      ))}
    </section>
  )
}
`
const ansi = (text) => text.replace(/<(\d+(?:;\d+)*)>/g, '\x1b[$1m').replaceAll('</>', '\x1b[0m')
const TESTS = ansi(`<32>➜</>  <36>gia-pha</> <34>git:(<31>main<34>)</> bun test
<32>✓</> sorts generations by level <90>[0.41ms]</>
<32>✓</> hides people past <33>MAX_LEVEL</> <90>[0.12ms]</>
<31>✗</> isLunar <35>"Giáp Thìn"</>: expected <32>true</>, received <31>false</>

 <1;32>2 pass</>  <1;31>1 fail</>  3 expect() calls  <1;34>Ran 3 tests</>
`)
const DIFF = ansi(`<32>➜</>  <36>gia-pha</> <34>git:(<31>main<34>)</> git diff
<1>--- a/src/origins.ts
+++ b/src/origins.ts</>
<36>@@ -1 +1,3 @@</>
<31>-export const origins = ["Lý", "Trần"]</>
<32>+export const origins = ["Lý", "Trần", "Lê"]
+
+export const since = 1010</>
`)
const SWATCHES = [0, 8].map((base) => ' ' + [...Array(8).keys()].map((i) => `\x1b[48;5;${base + i}m     `).join('') + '\x1b[0m').join('\n') + '\n'

// What runs in the container, one tmux server per picture
const script = (slug) => `
cd /root; mkdir -p gia-pha .config/helix
ln -s /themes/helix .config/helix/themes; ln -s /themes/nvim .config/nvim
printf 'theme = "%s"\\n[editor]\\ntrue-color = true\\ncolor-modes = true\\ncursorline = true\\nbufferline = "always"\\n[editor.indent-guides]\\nrender = true\\n[editor.lsp]\\nenable = false\\n' ${slug} > .config/helix/config.toml
cd gia-pha; printf %s "$SAMPLE" > family-tree.tsx
printf %s "$TESTS" > /tmp/tests; printf %s "$DIFF" > /tmp/diff; printf %s "$SWATCHES" > /tmp/swatches
printf 'set -g default-terminal tmux-256color\\nset -ga terminal-features ",*:RGB"\\nset -g status off\\n' > /tmp/outer.conf
printf 'set -g default-terminal tmux-256color\\nset -ga terminal-features ",*:RGB"\\nset -g status-right " vui  2026-12-22 "\\nset -g automatic-rename off\\nsource-file /themes/tmux/${slug}.conf\\n' > /tmp/inner.conf
outer() { name=$1; shift; tmux -L $name -f /tmp/outer.conf new -d -x ${COLS} -y ${ROWS} "$@"; }
outer nvim "nvim -c 'set number cursorline laststatus=2 showtabline=2 noshowcmd | syntax on | colorscheme ${slug} | call matchadd(\\"Search\\",\\"level\\") | normal! 10G' family-tree.tsx"
outer helix "hx family-tree.tsx:10"
outer terminal "cat /tmp/tests; echo; cat /tmp/diff; echo; cat /tmp/swatches; sleep 60"
outer tmux "TMUX= tmux -L inner -f /tmp/inner.conf new -s gia-pha -n code 'nvim -u NONE -c \\"set rtp+=/themes/nvim termguicolors number | syntax on | colorscheme ${slug}\\" family-tree.tsx' ';' split-window -h 'cat /tmp/tests; sleep 60' ';' split-window -v 'cat /tmp/diff; sleep 60' ';' new-window -d -n test 'sleep 60' ';' new-window -d -n docs 'sleep 60'"
sleep 3
for app in nvim helix terminal tmux; do printf '\\036%s\\036' $app; tmux -L $app display -p '#{cursor_x},#{cursor_y},#{cursor_flag}'; tmux -L $app capture-pane -e -p -N; done`

// 256-colour index → hex
const cube = (i) => {
  const hex = (...v) => '#' + v.map((x) => x.toString(16).padStart(2, '0')).join('')
  if (i >= 232) return hex(...Array(3).fill(8 + (i - 232) * 10))
  const step = (n) => (n ? 55 + n * 40 : 0)
  return hex(step(Math.floor((i - 16) / 36)), step(Math.floor((i - 16) / 6) % 6), step((i - 16) % 6))
}

// Cells of one screen, from the SGR codes tmux writes
function cells(screen, p) {
  const names = ['black', 'red', 'green', 'yellow', 'blue', 'magenta', 'cyan', 'white']
  const indexed = (i) => (i < 8 ? p.ansi[names[i]] : i < 16 ? p.ansi['bright' + names[i - 8][0].toUpperCase() + names[i - 8].slice(1)] : cube(i))
  let s = {}
  return screen.split('\n').slice(0, ROWS).map((line) => {
    const row = []
    for (const m of line.matchAll(/\x1b\[([\d;:]*)m|\x1b[()][AB0]|[\x0e\x0f]|(\P{M}\p{M}*)/gu)) {
      if (m[2] !== undefined) {
        row.push({ text: m[2], ...s })
        continue
      }
      if (m[1] === undefined) continue
      const codes = m[1].split(/[;]/).map((c) => c || '0')
      for (let i = 0; i < codes.length; i++) {
        const c = codes[i]
        const n = parseInt(c)
        if (n === 0) s = {}
        else if (n === 1) s = { ...s, bold: true }
        else if (n === 2) s = { ...s, dim: true }
        else if (n === 3) s = { ...s, italic: true }
        else if (n === 4) s = { ...s, underline: c !== '4:0' }
        else if (n === 7) s = { ...s, reverse: true }
        else if (n === 22) s = { ...s, bold: false, dim: false }
        else if (n === 23) s = { ...s, italic: false }
        else if (n === 24) s = { ...s, underline: false }
        else if (n === 27) s = { ...s, reverse: false }
        else if (n >= 30 && n <= 37) s = { ...s, fg: indexed(n - 30) }
        else if (n >= 90 && n <= 97) s = { ...s, fg: indexed(n - 82) }
        else if (n >= 40 && n <= 47) s = { ...s, bg: indexed(n - 40) }
        else if (n >= 100 && n <= 107) s = { ...s, bg: indexed(n - 92) }
        else if (n === 39) s = { ...s, fg: undefined }
        else if (n === 49) s = { ...s, bg: undefined }
        else if (n === 38 || n === 48) {
          const parts = c.includes(':') ? c.split(':').filter(Boolean) : codes.slice(i, i + (codes[i + 1] === '5' ? 3 : 5))
          if (!c.includes(':')) i += parts.length - 1
          const color = parts[1] === '5' ? indexed(+parts[2]) : '#' + parts.slice(-3).map((v) => (+v).toString(16).padStart(2, '0')).join('')
          s = { ...s, [n === 38 ? 'fg' : 'bg']: color }
        }
      }
    }
    return row
  })
}

const font = (file, weight, style, subset, range) =>
  `@font-face{font-family:code;font-weight:${weight};font-style:${style};unicode-range:${range};src:url(data:font/woff2;base64,${readFileSync(path.join(root, `site/node_modules/@fontsource/jetbrains-mono/files/jetbrains-mono-${subset}-${file}.woff2`)).toString('base64')})}`
const fonts = [['400-normal', 400, 'normal'], ['400-italic', 400, 'italic'], ['700-normal', 700, 'normal'], ['700-italic', 700, 'italic']]
  .flatMap((f) => [font(...f, 'vietnamese', 'U+0102-0103,U+0110-0111,U+01A0-01A1,U+01AF-01B0,U+0300-0309,U+0323,U+1EA0-1EF9'), font(...f, 'latin', 'U+0000-00FF,U+2000-206F,U+2190-21FF')])
  .join('')
const esc = (t) => t.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c])

function html(app, theme, cursor, screen) {
  const p = palette(theme)
  const [cx, cy, visible] = cursor.split(',').map(Number)
  const rows = cells(screen, p)
  const cell = (c, x, y) => {
    let [fg, bg] = c.reverse ? [c.bg ?? p.background, c.fg ?? p.foreground] : [c.fg ?? p.foreground, c.bg]
    if (visible && x === cx && y === cy) [fg, bg] = [p.cursorText, p.cursor]
    return `<i style="color:${fg}${bg ? `;background:${bg}` : ''}${c.bold ? ';font-weight:700' : ''}${c.italic ? ';font-style:italic' : ''}${c.underline ? ';text-decoration:underline' : ''}${c.dim ? ';opacity:.7' : ''}">${esc(c.text)}</i>`
  }
  const body = Array.from({ length: ROWS }, (_, y) => {
    const row = rows[y] ?? []
    return `<div>${Array.from({ length: COLS }, (_, x) => cell(row[x] ?? { text: ' ' }, x, y)).join('')}</div>`
  }).join('')
  return `<!doctype html><meta charset="utf-8"><style>${fonts}
*{box-sizing:border-box;margin:0}body{background:transparent}
section{display:inline-block;border:1px solid ${p.border};border-radius:10px;overflow:hidden;background:${p.background}}
header{display:flex;align-items:center;gap:7px;height:32px;padding:0 13px;background:${p.bar};color:${p.muted};border-bottom:1px solid ${p.border};font:13px code}
header b{width:11px;height:11px;border-radius:50%;background:currentColor;opacity:.35}header span{margin-left:9px}
pre{padding:10px 12px;font:14px/20px code,monospace}pre div{display:flex;height:20px}i{width:8.4px;height:20px;flex:none;font-style:normal;white-space:pre}
</style><section><header><b></b><b></b><b></b><span>gia-pha: ${app}</span></header><pre>${body}</pre></section>`
}

mkdirSync(out, { recursive: true })
execFileSync('docker', ['build', '-q', '-t', IMAGE, '-'], {
  input: 'FROM alpine:3\nRUN apk add --no-cache neovim helix helix-tree-sitter-vendor tmux ncurses-terminfo\n',
  stdio: ['pipe', 'ignore', 'inherit']
})
const browser = await chromium.launch({ channel: 'chrome' })
try {
  // Names of themes as arguments draw only those: node … lotus-light lotus-dark
  const wanted = process.argv.slice(2)
  await Promise.all((wanted.length ? wanted : THEMES).map(async (theme) => {
    const env = Object.entries({ SAMPLE, TESTS, DIFF, SWATCHES, LANG: 'C.UTF-8', TERM: 'xterm-256color' }).flatMap(([k, v]) => ['-e', `${k}=${v}`])
    const text = execFileSync('docker', ['run', '--rm', ...env, '-v', `${path.join(root, 'themes')}:/themes:ro`, IMAGE, 'sh', '-c', script(SLUGS[theme])], { encoding: 'utf8' })
    const parts = text.split('\x1e').slice(1)
    const page = await browser.newPage({ viewport: { width: 900, height: 640 }, deviceScaleFactor: 2 })
    for (let i = 0; i < parts.length; i += 2) {
      const [cursor, ...screen] = parts[i + 1].split('\n')
      await page.setContent(html(parts[i], theme, cursor, screen.join('\n')))
      await page.evaluate(() => document.fonts.ready)
      const png = await page.locator('section').screenshot({ omitBackground: true })
      const file = path.join(out, `${parts[i]}-${SLUGS[theme].slice(4)}.webp`)
      await sharp(png).webp({ quality: 88 }).toFile(file)
      console.log(`wrote ${path.relative(root, file)}`)
    }
  }))
} finally {
  await browser.close()
  execFileSync('docker', ['rmi', IMAGE], { stdio: 'ignore' })
}
