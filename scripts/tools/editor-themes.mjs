// Draws .github/assets/editor-themes.png, the README picture of the editor
// themes: one window per theme (editor + terminal), every colour read from
// themes/vscode/themes/*.json, so the picture cannot drift from the themes.
//
//   bun run build && bun install --cwd site   (theme files, fonts)
//   node scripts/tools/editor-themes.mjs
//
// Uses the Chrome on this machine through Playwright.
import { readFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

import { chromium } from '@playwright/test'

const root = fileURLToPath(new URL('../../', import.meta.url))
const out = path.join(root, '.github/assets/editor-themes.png')
const themes = ['men-ngoc', 'son-mai', 'dam-sen-som-mai', 'dam-sen-rang-dong'].map((name) =>
  JSON.parse(readFileSync(path.join(root, `themes/vscode/themes/vui-${name}-color-theme.json`), 'utf8'))
)

const fontFace = (family, pkg, file, weight, style = 'normal') =>
  ['vietnamese', 'latin']
    .map((subset) => {
      const data = readFileSync(path.join(root, 'site/node_modules/@fontsource', pkg, 'files', `${pkg}-${subset}-${file}.woff2`))
      const range = subset === 'vietnamese' ? 'U+0102-0103,U+0110-0111,U+0128-0129,U+0168-0169,U+01A0-01A1,U+01AF-01B0,U+0300-0301,U+0303-0304,U+0308-0309,U+0323,U+0329,U+1EA0-1EF9,U+20AB' : 'U+0000-00FF,U+2000-206F,U+2190-21FF,U+2700-27BF'
      return `@font-face{font-family:${family};font-weight:${weight};font-style:${style};src:url(data:font/woff2;base64,${data.toString('base64')}) format('woff2');unicode-range:${range}}`
    })
    .join('')
const fonts =
  `@font-face{font-family:ui;font-weight:100 900;src:url(data:font/woff2;base64,${readFileSync(path.join(root, 'site/node_modules/@homielab/vietnam-ui-sans/fonts/web/files/vietnam-ui-sans.woff2')).toString('base64')}) format('woff2')}` +
  fontFace('code', 'jetbrains-mono', '400-normal', 400) +
  fontFace('code', 'jetbrains-mono', '400-italic', 400, 'italic')

const esc = (text) => text.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c])

// The file on screen, as [TextMate scope, text] pairs; a bare string takes the editor foreground
const CODE = [
  [['comment', '// Gia phả họ Vạn: mỗi đời một con triện']],
  [['keyword', 'import'], ['punctuation', ' { '], ['entity.name.type', 'Seal'], ['punctuation', ' } '], ['keyword', 'from'], ' ', ['string', "'@/components/ui/seal'"]],
  [],
  [['keyword', 'export'], ' ', ['storage.type', 'function'], ' ', ['entity.name.function', 'Generation'], ['punctuation', '({ '], 'level', ['punctuation', ' }: { '], ['variable.other.property', 'level'], ['punctuation', ': '], ['support.type', 'number'], ['punctuation', ' }) {']],
  ['  ', ['storage.type', 'const'], ' ', 'label', ['keyword.operator', ' = '], ['string', '`Đời thứ '], ['punctuation', '${'], 'level', ['punctuation', '}'], ['string', '`']],
  ['  ', ['keyword', 'if'], ['punctuation', ' ('], 'level', ['keyword.operator', ' < '], ['constant.numeric', '1'], ['punctuation', ') '], ['keyword', 'return'], ' ', ['constant.language', 'null']],
  ['  ', ['keyword', 'return'], ' ', ['punctuation.definition.tag', '<'], ['entity.name.tag', 'Seal'], ' ', ['entity.other.attribute-name', 'label'], ['keyword.operator', '='], ['punctuation', '{'], 'label', ['punctuation', '}'], ['punctuation.definition.tag', '>'], ['punctuation', '{'], ['entity.name.function', 'String'], ['punctuation', '('], 'level', ['punctuation', ')}'], ['punctuation.definition.tag', '</'], ['entity.name.tag', 'Seal'], ['punctuation.definition.tag', '>']],
  [['punctuation', '}']]
]
const CURRENT_LINE = 5

function editorWindow(theme) {
  const c = (key) => {
    if (!theme.colors[key]) throw new Error(`${theme.name} has no ${key}`)
    return theme.colors[key]
  }
  const rule = (scope) => theme.tokenColors.find((r) => [r.scope].flat().includes(scope))?.settings
  const token = (part) => {
    if (typeof part === 'string') return esc(part)
    const settings = rule(part[0])
    if (!settings) throw new Error(`${theme.name} has no colour for ${part[0]}`)
    return `<span style="color:${settings.foreground}${settings.fontStyle === 'italic' ? ';font-style:italic' : ''}">${esc(part[1])}</span>`
  }
  const ansi = ['Black', 'Red', 'Green', 'Yellow', 'Blue', 'Magenta', 'Cyan', 'White'].flatMap((n) => [n, `Bright${n}`]).sort((a, b) => a.startsWith('Bright') - b.startsWith('Bright'))
  const t = (name, text) => `<span style="color:${c(`terminal.ansi${name}`)}">${esc(text)}</span>`
  const file = (name, style = '') => `<div class="file" style="${style}">${name}</div>`

  return `<section style="background:${c('editor.background')};color:${c('editor.foreground')};border-color:${c('titleBar.border')}">
  <header style="background:${c('titleBar.activeBackground')};color:${c('titleBar.inactiveForeground')};border-color:${c('titleBar.border')}">
    <i></i><i></i><i></i><span>generation.tsx — ${esc(theme.name)}</span>
  </header>
  <div class="body">
    <nav style="background:${c('activityBar.background')};border-color:${c('activityBar.border')}">
      <b style="background:${c('activityBar.foreground')};box-shadow:-5px 0 0 -3.5px ${c('activityBar.activeBorder')}"></b>
      <b style="background:${c('activityBar.inactiveForeground')}"></b><b style="background:${c('activityBar.inactiveForeground')}"></b>
    </nav>
    <aside style="background:${c('sideBar.background')};color:${c('sideBar.foreground')};border-color:${c('sideBar.border')}">
      <div class="file title" style="color:${c('sideBarTitle.foreground')}">GIAPHA-OS</div>
      ${file('components')}
      ${file('generation.tsx', `background:${c('list.activeSelectionBackground')};color:${c('list.activeSelectionForeground')}`)}
      ${file('seal.tsx')}
      ${file('family-tree.tsx', `color:${c('gitDecoration.untrackedResourceForeground')}`)}
    </aside>
    <main>
      <div class="tabs" style="background:${c('editorGroupHeader.tabsBackground')};border-color:${c('editorGroupHeader.tabsBorder')}">
        <span style="background:${c('tab.activeBackground')};color:${c('tab.activeForeground')};border-color:${c('tab.border')};box-shadow:inset 0 1px ${c('tab.activeBorderTop')}">generation.tsx</span>
        <span style="background:${c('tab.inactiveBackground')};color:${c('tab.inactiveForeground')};border-color:${c('tab.border')}">seal.tsx</span>
      </div>
      <pre>${CODE.map((parts, i) => {
        const current = i + 1 === CURRENT_LINE
        return `<div${current ? ` style="background:${c('editor.lineHighlightBackground')}"` : ''}><span class="no" style="color:${c(current ? 'editorLineNumber.activeForeground' : 'editorLineNumber.foreground')}">${i + 1}</span>${parts.map(token).join('')}</div>`
      }).join('')}</pre>
    </main>
  </div>
  <pre class="terminal" style="background:${c('terminal.background')};color:${c('terminal.foreground')};border-color:${c('panel.border')}">${[
    `${t('Green', '➜')} ${t('Cyan', 'giapha-os')} ${t('Blue', 'git:(')}${t('Red', 'main')}${t('Blue', ')')} bun test`,
    `${t('Green', '✓')} tokens: 26 passed ${t('Yellow', '(1.2s)')}`,
    `${t('Red', '✗ seal.test.tsx')} expected 'Đời thứ 3'`,
    `<span class="ansi">${ansi.map((n) => `<i style="background:${c(`terminal.ansi${n}`)}"></i>`).join('')}</span>`
  ]
    .map((l) => `<div>${l}</div>`)
    .join('')}</pre>
</section>`
}

const html = `<!doctype html><meta charset="utf-8"><style>${fonts}
*{box-sizing:border-box;margin:0}
body{display:grid;grid-template-columns:1fr 1fr;gap:10px;width:800px;font:400 8.5px/1 ui,sans-serif;background:transparent}
section{min-width:0;height:227px;display:flex;flex-direction:column;border:1px solid;border-radius:6px;overflow:hidden}
header{display:flex;align-items:center;gap:5px;height:25px;padding:0 9px;border-bottom:1px solid;flex:none}
header i{width:6px;height:6px;border-radius:50%;background:currentColor;opacity:.35}
header span{margin-left:9px}
.body{flex:1;display:flex;min-height:0}
nav{width:24px;padding-top:9px;display:flex;flex-direction:column;align-items:center;gap:9px;border-right:1px solid;flex:none}
nav b{width:9px;height:9px;border-radius:2px}
aside{width:93px;padding-top:5px;border-right:1px solid;flex:none}
.file{height:16px;padding:0 0 0 12px;display:flex;align-items:center}
.title{font-weight:500;font-size:7.5px;padding-left:7px;letter-spacing:.02em;margin-bottom:2px}
main{flex:1;min-width:0;display:flex;flex-direction:column}
.tabs{display:flex;height:23px;border-bottom:1px solid;flex:none}
.tabs span{display:flex;align-items:center;padding:0 9px;border-right:1px solid}
pre{font:400 8px/1.6 code,monospace;padding-top:8px;white-space:pre;overflow:hidden}
pre>div{height:12.8px}
.no{display:inline-block;width:17px;margin-right:7px;text-align:right}
.terminal{flex:none;height:62px;padding:7px 9px 0;border-top:1px solid}
.ansi{display:inline-flex;gap:2px;vertical-align:middle}
.ansi i{width:11px;height:6px;border-radius:1px}
</style>${themes.map(editorWindow).join('')}`

const browser = await chromium.launch({ channel: 'chrome' })
try {
  const page = await browser.newPage({ viewport: { width: 800, height: 464 }, deviceScaleFactor: 2 })
  await page.setContent(html)
  await page.evaluate(() => document.fonts.ready)
  await page.screenshot({ path: out, omitBackground: true })
  console.log(`wrote ${path.relative(root, out)}`)
} finally {
  await browser.close()
}
