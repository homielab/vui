// Editor and terminal themes: syntax and ANSI colours stay readable.
import assert from 'node:assert/strict'
import { test } from 'node:test'

import { spawnSync } from 'node:child_process'
import { chmod, mkdir, mkdtemp, readFile, readdir, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'

import { GNOME_TERMINAL_IDS, THEMES, editorColors, helixScopes, helixTheme, modeOf, nvimColorscheme, nvimHighlights, palette, syntax, terminalShared, terminals, tmuxOptions, tmuxTheme, useTokens, vscodeTheme, zedTheme } from '../../src/themes/themes.mjs'
import { contrast } from './tokens.test.mjs'

// Paint a #rrggbbaa fill over a solid #rrggbb background.
const over = (fill, bg) => {
  const a = fill.length === 9 ? parseInt(fill.slice(7), 16) / 255 : 1
  const ch = (h, i) => parseInt(h.slice(i, i + 2), 16)
  return '#' + [1, 3, 5].map((i) => Math.round(ch(fill, i) * a + ch(bg, i) * (1 - a)).toString(16).padStart(2, '0')).join('')
}

const read = async (file) => JSON.parse(await readFile(new URL(`../../dist/${file}`, import.meta.url), 'utf8'))
const tokens = await read('tokens.json')
useTokens(tokens, await read('themes/dam-sen/tokens.json'))
const zedStyle = (theme) => zedTheme().themes[THEMES.indexOf(theme)].style
const isLight = (theme) => modeOf(theme) === 'light'

// Men Ngọc lifts the editor above the chrome; Sơn Mài keeps editor and chrome
// on one ground, black lacquer: darker and nearer neutral than its canvas, still warm.
test('editor background: nearly white in the light themes, the sidebar colour in the dark ones', () => {
  const zed = zedTheme().themes
  for (const [theme, style] of [['light', zed[0].style], ['dark', zed[1].style]]) {
    const { colors } = vscodeTheme(theme)
    const canvas = theme === 'light' ? tokens.themes[theme]['vui-color-ngoc-100'] : colors['editor.background']
    if (theme === 'dark') {
      const [r, g, b] = [1, 3, 5].map((i) => parseInt(canvas.slice(i, i + 2), 16))
      assert.ok(contrast(canvas, tokens.themes.dark['vui-color-then-900']) > 1.02, 'darker than black lacquer')
      assert.ok(r >= g && g >= b && r - b <= 6, `warm, near neutral: ${canvas}`)
    }
    const editor = theme === 'light' ? colors['editor.background'] : canvas
    if (theme === 'light') assert.ok(contrast(editor, canvas) >= 1.2, `the editor stands out from the sidebar: ${editor} on ${canvas}`)
    assert.equal(colors['sideBar.background'], canvas)
    assert.equal(style['panel.background'], canvas)
    assert.equal(colors['editor.background'], editor)
    assert.equal(style['editor.background'], editor)
    assert.ok(contrast(colors['editor.foreground'], editor) >= 7)
  }
})

// Đầm Sen: a clear step up from the sidebar in the light theme; a green, very dark ground in the dark one.
test('Đầm Sen: editor and sidebar grounds', () => {
  const light = vscodeTheme('lotus-light').colors
  assert.ok(contrast(light['editor.background'], light['sideBar.background']) >= 1.2)
  assert.equal(zedStyle('lotus-light')['editor.background'], light['editor.background'])
  const dark = vscodeTheme('lotus-dark').colors
  const ground = dark['editor.background']
  assert.equal(dark['sideBar.background'], ground)
  assert.equal(zedStyle('lotus-dark')['editor.background'], ground)
  assert.ok(contrast(ground, '#000000') <= 1.2, `very dark: ${ground}`)
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(ground.slice(i, i + 2), 16))
  assert.ok(g > r && g >= b, `green: ${ground}`)
})

// Red is left for errors: no code is written in it.
for (const theme of ['lotus-light', 'lotus-dark']) test(`${theme}: keywords and errors tell apart`, () => {
  const { colors } = vscodeTheme(theme)
  const d = distance(syntax(theme).keyword, colors['editorError.foreground'])
  assert.ok(d >= 0.065, d.toFixed(3))
})

// With one colour for editor and chrome, the regions still have to part.
for (const theme of ['dark', 'lotus-dark']) test(`${theme}: current line, selection, active tab, widgets and inputs differ from the editor`, () => {
  const { colors } = vscodeTheme(theme)
  const style = zedStyle(theme)
  const editor = colors['editor.background']
  const differs = (name, color, bg = editor) => {
    const ratio = contrast(over(color, bg), bg)
    assert.ok(ratio >= 1.1, `${name} ${color} on ${bg}: ${ratio.toFixed(2)}`)
  }
  differs('editor.lineHighlightBackground', colors['editor.lineHighlightBackground'])
  differs('editor.selectionBackground', colors['editor.selectionBackground'])
  differs('tab.activeBorderTop', colors['tab.activeBorderTop'])
  differs('tab.hoverBackground', colors['tab.hoverBackground'])
  differs('editor.active_line.background', style['editor.active_line.background'])
  differs('players[0].selection', style.players[0].selection)
  differs('tab.active_background', style['tab.active_background'], style['tab.inactive_background'])
  for (const key of ['editorWidget.border', 'editorHoverWidget.border', 'editorSuggestWidget.border', 'widget.border', 'input.border', 'dropdown.border']) {
    const ratio = contrast(colors[key], editor)
    assert.ok(ratio >= 3, `${key} ${colors[key]} on ${editor}: ${ratio.toFixed(2)}`)
  }
  // Borders are all that parts the editor from the sidebar, panel and tab groups.
  const parts = (name, color) => {
    const ratio = contrast(color, editor)
    assert.ok(ratio >= 2, `${name} ${color} on ${editor}: ${ratio.toFixed(2)}`)
  }
  for (const key of ['sideBar.border', 'panel.border', 'editorGroup.border', 'editorGroupHeader.tabsBorder', 'tab.border', 'activityBar.border', 'statusBar.border', 'titleBar.border']) parts(key, colors[key])
  for (const key of ['border', 'border.variant', 'pane_group.border']) parts(key, style[key])
})

// Hue family of a colour: 'son' for son-700.
// OKLab of a #rrggbb colour
const oklab = (hex) => {
  const lin = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)
  const [r, g, b] = [1, 3, 5].map((i) => lin(parseInt(hex.slice(i, i + 2), 16) / 255))
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b)
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b)
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b)
  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s]
}
const distance = (x, y) => Math.hypot(...oklab(x).map((v, i) => v - oklab(y)[i]))
// The colour scale a syntax colour is (or is mixed from): the nearest primitive step.
const family = (theme, color) => {
  const steps = Object.entries(tokens.themes[modeOf(theme)]).filter(([name, value]) => /^vui-color-[a-z]+-\d+$/.test(name) && /^#[0-9a-f]{6}$/i.test(value))
  return steps.reduce((best, step) => (distance(step[1], color) < distance(best[1], color) ? step : best))[0].split('-')[2]
}

for (const theme of THEMES) {
  // Code 7:1 (AAA); comments are quieter on purpose, still 5.5:1.
  test(`${theme}: every syntax colour reaches 7:1 on the editor and on the current line`, () => {
    const { colors } = vscodeTheme(theme)
    const editor = colors['editor.background']
    for (const bg of [editor, over(colors['editor.lineHighlightBackground'], editor)]) {
      for (const [role, color] of Object.entries(syntax(theme))) {
        const ratio = contrast(color, bg)
        assert.ok(ratio >= (role === 'comment' ? 5.5 : 7), `${role} ${color} on ${bg}: ${ratio.toFixed(2)}`)
      }
    }
    for (const { scope, settings } of vscodeTheme(theme).tokenColors) {
      assert.ok(Object.values(syntax(theme)).includes(settings.foreground), `${scope[0]} ${settings.foreground} is not a syntax colour`)
    }
  })

  test(`${theme}: syntax keeps its hues, and each kind of code has its own colour`, () => {
    const s = syntax(theme)
    const mark = theme.startsWith('lotus') ? 'sen' : 'son'
    const hues = { keyword: mark, tag: mark, string: 'lua', number: 'vang', function: 'cham', type: 'bich', regexp: 'gach' }
    for (const [role, hue] of Object.entries(hues)) assert.equal(family(theme, s[role]), hue, role)
    // Kinds of code tell apart at a glance: each pair this far apart in OKLab.
    // At 7:1 on a light ground every colour is dark, so in Men Ngọc hue and
    // chroma do the work: colours of code are vivid, not just dark.
    const apart = isLight(theme) ? 0.075 : 0.065
    if (isLight(theme)) {
      const vivid = { keyword: 0.16, string: 0.11, number: 0.08, function: 0.14, type: 0.06, property: 0.18, regexp: 0.09 }
      for (const [role, min] of Object.entries(vivid)) {
        const [, a, b] = oklab(s[role])
        assert.ok(Math.hypot(a, b) >= min, `${role} ${s[role]} is muted: ${Math.hypot(a, b).toFixed(3)}`)
      }
    }
    const kinds = ['keyword', 'string', 'number', 'function', 'type', 'property', 'regexp', 'comment', 'variable']
    for (const [i, x] of kinds.entries()) {
      for (const y of kinds.slice(i + 1)) {
        const d = distance(s[x], s[y])
        assert.ok(d >= apart, `${x} ${s[x]} and ${y} ${s[y]}: ${d.toFixed(3)}`)
      }
    }
    assert.notEqual(s.comment, s.operator)
    assert.ok(contrast(s.comment, s.variable) >= 1.5, 'comments are quieter than code')
  })

  // Line numbers, ignored files and secondary labels: 4.5:1 on what they sit on.
  test(`${theme}: line numbers and secondary chrome text reach 4.5:1`, () => {
    const { colors } = vscodeTheme(theme)
    const style = zedStyle(theme)
    const pairs = [
      ['editorLineNumber.foreground', 'editor.background'],
      ['gitDecoration.ignoredResourceForeground', 'sideBar.background'],
      ['gitDecoration.ignoredResourceForeground', 'list.activeSelectionBackground'],
      ['tab.inactiveForeground', 'tab.inactiveBackground'],
      ['activityBar.inactiveForeground', 'activityBar.background'],
      ['titleBar.inactiveForeground', 'titleBar.inactiveBackground'],
      ['statusBar.foreground', 'statusBar.background'],
      ['panelTitle.inactiveForeground', 'panel.background'],
      ['breadcrumb.foreground', 'editor.background'],
      ['descriptionForeground', 'sideBar.background'],
      ['descriptionForeground', 'editor.background'],
      ['icon.foreground', 'sideBar.background'],
      ['input.placeholderForeground', 'input.background'],
      ['editorInlayHint.foreground', 'editor.background']
    ]
    for (const [fg, bg] of pairs) {
      const ratio = contrast(colors[fg], colors[bg])
      assert.ok(ratio >= 4.5, `${fg} ${colors[fg]} on ${bg} ${colors[bg]}: ${ratio.toFixed(2)}`)
    }
    const zed = [
      ['editor.line_number', 'editor.background'],
      ['ignored', 'panel.background'],
      ['hidden', 'panel.background'],
      ['predictive', 'editor.background'],
      ['text.disabled', 'background'],
      ['text.muted', 'background'],
      ['text.muted', 'editor.background'],
      ['text.placeholder', 'editor.background'],
      ['icon.muted', 'background'],
      ['terminal.dim_foreground', 'terminal.background']
    ]
    for (const [fg, bg] of zed) {
      const ratio = contrast(style[fg], style[bg])
      assert.ok(ratio >= 4.5, `zed ${fg} ${style[fg]} on ${bg} ${style[bg]}: ${ratio.toFixed(2)}`)
    }
  })

  // Badges, buttons, banners, mode labels: text on its own fill.
  test(`${theme}: text on filled labels and notices reaches 4.5:1`, () => {
    const { colors } = vscodeTheme(theme)
    const style = zedStyle(theme)
    const check = (name, fg, bg, ground) => {
      const ratio = contrast(fg, over(bg, ground))
      assert.ok(ratio >= 4.5, `${name} ${fg} on ${bg}: ${ratio.toFixed(2)}`)
    }
    for (const key of ['activityErrorBadge', 'activityWarningBadge', 'activityBarBadge', 'badge', 'button', 'profileBadge', 'statusBarItem.error', 'statusBarItem.warning', 'statusBarItem.prominent', 'statusBarItem.remote', 'statusBarItem.offline', 'chat.slashCommand', 'keybindingLabel', 'debugView.exceptionLabel', 'debugView.stateLabel']) {
      const [fg, bg] = key.includes('.') ? [`${key}Foreground`, `${key}Background`] : [`${key}.foreground`, `${key}.background`]
      check(key, colors[fg], colors[bg], colors['sideBar.background'])
    }
    for (const kind of ['error', 'warning', 'info']) check(`inputValidation.${kind}`, colors['input.foreground'], colors[`inputValidation.${kind}Background`], colors['editor.background'])
    for (const key of ['disabledForeground', 'list.deemphasizedForeground', 'editorCodeLens.foreground', 'editorGhostText.foreground', 'debugIcon.startForeground', 'debugIcon.stopForeground', 'charts.orange', 'charts.purple', 'symbolIcon.classForeground', 'symbolIcon.functionForeground', 'testing.iconPassed']) {
      check(key, colors[key], colors['sideBar.background'], colors['sideBar.background'])
    }
    for (const mode of ['normal', 'insert', 'replace', 'visual', 'visual_line', 'visual_block', 'helix_normal', 'helix_select']) check(`vim.${mode}`, style[`vim.${mode}.foreground`], style[`vim.${mode}.background`], style.background)
  })

  // A changed word sits on two fills: its line's and its own.
  test(`${theme}: code stays readable in diffs, and the selected row stands out`, () => {
    const { colors } = vscodeTheme(theme)
    const editor = colors['editor.background']
    for (const kind of ['inserted', 'removed']) {
      const bg = over(colors[`diffEditor.${kind}TextBackground`], over(colors[`diffEditor.${kind}LineBackground`], editor))
      for (const [role, color] of Object.entries(syntax(theme))) assert.ok(contrast(color, bg) >= 4.5, `${role} ${color} on ${kind} ${bg}: ${contrast(color, bg).toFixed(2)}`)
    }
    const row = colors['list.activeSelectionBackground']
    assert.ok(contrast(row, colors['sideBar.background']) >= (isLight(theme) ? 1.1 : 1.25), `selected row ${row}`)
    for (const key of ['list.highlightForeground', 'gitDecoration.modifiedResourceForeground', 'gitDecoration.untrackedResourceForeground', 'list.errorForeground']) {
      assert.ok(contrast(colors[key], row) >= 4.5, `${key} ${colors[key]} on ${row}: ${contrast(colors[key], row).toFixed(2)}`)
    }
  })

  // An error never looks like a warning.
  test(`${theme}: error, warning, info and success tell apart`, () => {
    const { colors } = vscodeTheme(theme)
    const status = [colors['editorError.foreground'], colors['editorWarning.foreground'], colors['editorInfo.foreground'], colors['testing.iconPassed']]
    for (const [i, x] of status.entries()) for (const y of status.slice(i + 1)) assert.ok(distance(x, y) >= 0.1, `${x} and ${y}: ${distance(x, y).toFixed(3)}`)
  })

  test(`${theme}: terminal tabs, search matches and links stay readable`, () => {
    const p = palette(theme)
    for (const [name, fg, bg, min] of [
      ['active tab', p.foreground, p.background, 7], ['inactive tab', p.muted, p.bar, 4.5], ['link', p.link, p.background, 4.5],
      ['match', p.foreground, p.match, 4.5], ['focused match', p.focusedMatchText, p.focusedMatch, 4.5], ['cursor', p.cursorText, p.cursor, 4.5], ['selection', p.selectionForeground, p.selectionBackground, 7]
    ]) assert.ok(contrast(fg, bg) >= min, `${name} ${fg} on ${bg}: ${contrast(fg, bg).toFixed(2)}`)
    for (const make of Object.values(terminals)) assert.doesNotMatch(make(theme, p).text, /undefined|\[object|NaN/)
  })

  // You see what is selected (1.5:1 against the editor) and still read it.
  test(`${theme}: the selection stands out from the editor`, () => {
    const { colors } = vscodeTheme(theme)
    const style = zedStyle(theme)
    const editor = colors['editor.background']
    for (const [name, fill] of [['editor.selectionBackground', colors['editor.selectionBackground']], ['players[0].selection', style.players[0].selection]]) {
      const ratio = contrast(over(fill, editor), editor)
      assert.ok(ratio >= 1.5, `${name} ${fill} on ${editor}: ${ratio.toFixed(2)}`)
    }
  })

  test(`${theme}: ANSI colours reach 4.5:1 on the terminal background`, () => {
    const p = palette(theme)
    const readable = ['black', 'red', 'green', 'yellow', 'blue', 'magenta', 'cyan', 'white', 'brightBlack', 'brightRed', 'brightGreen', 'brightYellow', 'brightBlue', 'brightMagenta', 'brightCyan', 'brightWhite'].filter((n) => n !== 'black')
    for (const name of readable) {
      const ratio = contrast(p.ansi[name], p.background)
      assert.ok(ratio >= 4.5, `${name} ${p.ansi[name]}: ${ratio.toFixed(2)}`)
    }
    assert.ok(contrast(p.foreground, p.background) >= 7)
  })

  // Find matches and the selection 4.5:1; passing word highlights 4:1.
  test(`${theme}: syntax stays readable on find matches and selection`, () => {
    const { colors } = vscodeTheme(theme)
    const editor = colors['editor.background']
    const fills = {
      'editor.findMatchBackground': 4.5,
      'editor.findMatchHighlightBackground': 4.5,
      'editor.selectionHighlightBackground': 4,
      'editor.wordHighlightBackground': 4,
      'editor.selectionBackground': 4.5,
      'editor.lineHighlightBackground': 5.5
    }
    for (const [key, min] of Object.entries(fills)) {
      const bg = over(colors[key], editor)
      for (const [role, color] of Object.entries(syntax(theme))) {
        const ratio = contrast(color, bg)
        assert.ok(ratio >= min, `${role} ${color} on ${key} ${bg}: ${ratio.toFixed(2)}`)
      }
    }
  })

  test(`${theme}: Zed theme text, syntax and terminal colours stay readable`, () => {
    const family = zedTheme()
    const { appearance, style } = family.themes[THEMES.indexOf(theme)]
    assert.equal(appearance, modeOf(theme))
    const editor = style['editor.background']
    assert.ok(contrast(style['editor.foreground'], editor) >= 7)
    assert.ok(contrast(style.text, style.background) >= 7)
    assert.ok(contrast(style['text.muted'], style.background) >= 4.5)
    // Syntax on the editor, on a search match and on your own selection
    const fills = {
      editor: [editor, 5.5],
      'search.match_background': [over(style['search.match_background'], editor), 4.5],
      'players[0].selection': [over(style.players[0].selection, editor), 4.5],
      'editor.active_line.background': [over(style['editor.active_line.background'], editor), 5.5]
    }
    for (const [key, [bg, min]] of Object.entries(fills)) {
      for (const [role, { color }] of Object.entries(style.syntax)) {
        const ratio = contrast(color, bg)
        const floor = min === 5.5 && !/^(comment|predictive)/.test(role) ? 7 : min
        assert.ok(ratio >= floor, `${role} ${color} on ${key} ${bg}: ${ratio.toFixed(2)}`)
      }
    }
    const names = Object.keys(palette(theme).ansi).map((n) => n.replace(/[A-Z]/g, (c) => `_${c.toLowerCase()}`))
    for (const name of names.filter((n) => n !== 'black')) {
      const ratio = contrast(style[`terminal.ansi.${name}`], style['terminal.background'])
      assert.ok(ratio >= 4.5, `${name}: ${ratio.toFixed(2)}`)
    }
    assert.ok(style.players.length >= 8)
  })

  // Neovim, Helix and tmux have no alpha: every colour is solid, and text is
  // measured on the background its own group paints.
  test(`${theme}: Neovim, Helix and tmux use the VS Code editor colours, all solid`, () => {
    const { colors } = vscodeTheme(theme)
    const c = editorColors(theme)
    const editor = colors['editor.background']
    assert.equal(c.bg, editor)
    assert.equal(c.fg, colors['editor.foreground'])
    assert.equal(c.line, over(colors['editor.lineHighlightBackground'], editor))
    assert.equal(c.selection, over(colors['editor.selectionBackground'], editor))
    assert.equal(c.dim, colors['editorLineNumber.foreground'])
    for (const cursor of [c.mark, helixScopes(theme)['ui.cursor.primary'].bg, palette(theme).cursor, zedStyle(theme).players[0].cursor]) assert.equal(cursor, colors['editorCursor.foreground'])
    for (const [name, color] of Object.entries(c)) assert.match(color, /^#[0-9a-f]{6}$/, name)
    for (const text of [nvimColorscheme(theme), helixTheme(theme), tmuxTheme(theme)]) {
      assert.doesNotMatch(text, /#[0-9a-f]{8}\b|undefined|\[object/)
    }
  })

  test(`${theme}: Neovim groups stay readable, syntax 7:1 and 4.5:1 on a selection or a match`, () => {
    const c = editorColors(theme)
    const groups = new Map(nvimHighlights(theme))
    assert.equal(groups.size, nvimHighlights(theme).length, 'a group is defined twice')
    // Guides, borders and filler are decoration.
    const decoration = /^(NonText|Whitespace|SpecialKey|EndOfBuffer|WinSeparator|FloatBorder|NvimTreeWinSeparator|NvimTreeIndentMarker|MsgSeparator)$/
    const roles = new Set(Object.values(syntax(theme)))
    for (const [group, spec] of groups) {
      if (spec.link) {
        assert.ok(groups.has(spec.link), `${group} links to ${spec.link}, which is not defined`)
        continue
      }
      if (!spec.fg || decoration.test(group)) continue
      const bg = spec.bg ?? c.bg
      const ratio = contrast(spec.fg, bg)
      assert.ok(ratio >= 4.5, `${group} ${spec.fg} on ${bg}: ${ratio.toFixed(2)}`)
      if (/^@|^(Constant|String|Number|Identifier|Function|Statement|Operator|PreProc|Type|StorageClass|Special|Tag|Delimiter)$/.test(group)) {
        assert.ok(roles.has(spec.fg), `${group} ${spec.fg} is not a syntax colour`)
      }
    }
    for (const fill of ['Visual', 'Search', 'MatchParen', 'LspReferenceText', 'DiffAdd', 'DiffChange', 'DiffDelete', 'DiffText']) {
      const bg = groups.get(fill).bg
      for (const [role, color] of Object.entries(syntax(theme))) {
        const ratio = contrast(color, bg)
        assert.ok(ratio >= 4.5, `${role} ${color} on ${fill} ${bg}: ${ratio.toFixed(2)}`)
      }
    }
    assert.ok(contrast(groups.get('Visual').bg, c.bg) >= 1.5)
    assert.ok(contrast(groups.get('Search').bg, c.bg) >= 1.2)
  })

  test(`${theme}: Helix scopes and tmux styles stay readable`, () => {
    const c = editorColors(theme)
    const scopes = helixScopes(theme)
    for (const [scope, spec] of Object.entries(scopes)) {
      if (!spec.fg || /^ui\.(virtual($|\.(indent-guide|whitespace|wrap))|window|menu\.scroll|background\.separator|statusline\.separator)/.test(scope)) continue
      const bg = spec.bg ?? c.bg
      const ratio = contrast(spec.fg, bg)
      assert.ok(ratio >= 4.5, `${scope} ${spec.fg} on ${bg}: ${ratio.toFixed(2)}`)
    }
    for (const fill of ['ui.selection', 'ui.cursor.match', 'ui.cursorline.primary']) {
      for (const [role, color] of Object.entries(syntax(theme))) {
        const ratio = contrast(color, scopes[fill].bg)
        assert.ok(ratio >= 4.5, `${role} ${color} on ${fill}: ${ratio.toFixed(2)}`)
      }
    }
    for (const [option, value] of tmuxOptions(theme)) {
      if (typeof value === 'string' || !value.bg) continue
      const ratio = contrast(value.fg, value.bg)
      if (option === 'pane-scrollbars-style') continue
      assert.ok(ratio >= (option.includes('border') ? 3 : 4.5), `${option} ${value.fg} on ${value.bg}: ${ratio.toFixed(2)}`)
    }
  })
}

// \u2500\u2500 GNOME Terminal and Ptyxis \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500
const ANSI = ['black', 'red', 'green', 'yellow', 'blue', 'magenta', 'cyan', 'white']
const sixteen = (p) => [...ANSI.map((n) => p.ansi[n]), ...ANSI.map((n) => p.ansi['bright' + n[0].toUpperCase() + n.slice(1)])]
// Key files: { group: { key: value } }, comments and blank lines dropped.
const keyFile = (text) => {
  const groups = {}
  let group
  for (const line of text.split('\n')) {
    if (!line || line.startsWith('#')) continue
    const head = line.match(/^\[(.+)\]$/)
    if (head) group = groups[head[1]] = {}
    else {
      const at = line.indexOf('=')
      assert.ok(group && at > 0, 'a key=value line inside a group: ' + line)
      group[line.slice(0, at)] = line.slice(at + 1)
    }
  }
  return groups
}
const readable = (colors, background, foreground) => {
  colors.slice(1).forEach((c, i) => assert.ok(contrast(c, background) >= 4.5, 'colour ' + (i + 1) + ' ' + c + ' on ' + background))
  assert.ok(contrast(foreground, background) >= 7)
}

for (const theme of THEMES) {
  test(theme + ': the GNOME Terminal profile carries the palette', () => {
    const p = palette(theme)
    const { file, text } = terminals['gnome-terminal'](theme, p)
    assert.match(file, /^gnome-terminal\/vui-[a-z-]+\.dconf$/)
    const groups = keyFile(text)
    assert.deepEqual(Object.keys(groups), ['/'])
    const profile = groups['/']
    const str = (key) => profile[key].match(/^'(.*)'$/)[1]
    assert.equal(str('background-color'), p.background)
    assert.equal(str('foreground-color'), p.foreground)
    assert.equal(str('cursor-background-color'), p.cursor)
    assert.equal(str('cursor-foreground-color'), p.cursorText)
    assert.equal(str('highlight-background-color'), p.selectionBackground)
    assert.equal(str('highlight-foreground-color'), p.selectionForeground)
    // Without these three the colours above are ignored.
    assert.equal(profile['use-theme-colors'], 'false')
    assert.equal(profile['cursor-colors-set'], 'true')
    assert.equal(profile['highlight-colors-set'], 'true')
    const colors = JSON.parse(profile.palette.replaceAll("'", '"'))
    assert.deepEqual(colors, sixteen(p))
    readable(colors, str('background-color'), str('foreground-color'))
    assert.ok(contrast(str('highlight-foreground-color'), str('highlight-background-color')) >= 7)
    assert.ok(contrast(str('cursor-foreground-color'), str('cursor-background-color')) >= 4.5)
  })

  test(theme + ': the macOS Terminal profile carries the palette', () => {
    const p = palette(theme)
    const { file, text } = terminals['macos-terminal'](theme, p)
    assert.match(file, /^macos-terminal\/vui-[a-z-]+\.terminal$/)
    const plain = (data) => Buffer.from(data, 'base64').toString()
    const colors = Object.fromEntries(
      [...text.matchAll(/<key>(\w+)<\/key>\s*<data>([^<]+)<\/data>/g)].map(([, key, data]) => {
        const archive = plain(data)
        assert.match(archive, /<key>NSID<\/key><integer>7<\/integer>/) // sRGB
        const rgb = plain(archive.match(/<key>NSComponents<\/key><data>([^<]+)/)[1]).split(' ').slice(0, 3)
        return [key, '#' + rgb.map((c) => Math.round(c * 255).toString(16).padStart(2, '0')).join('')]
      })
    )
    const names = ANSI.map((n) => n[0].toUpperCase() + n.slice(1))
    assert.deepEqual([...names, ...names.map((n) => 'Bright' + n)].map((n) => colors[`ANSI${n}Color`]), sixteen(p).map((c) => c.toLowerCase()))
    assert.equal(colors.BackgroundColor, p.background.toLowerCase())
    assert.equal(colors.TextColor, p.foreground.toLowerCase())
    assert.equal(colors.CursorColor, p.cursor.toLowerCase())
    assert.equal(colors.SelectionColor, p.selectionBackground.toLowerCase())
    // Terminal keeps the colour of selected text
    assert.ok(contrast(colors.TextColor, colors.SelectionColor) >= 4.5)
  })

  test(theme + ': the Ptyxis palette carries the palette', () => {
    const p = palette(theme)
    const { text } = terminalShared().find((f) => f.file === `ptyxis/vietnam-ui${theme.startsWith('lotus') ? '-dam-sen' : ''}.palette`)
    const groups = keyFile(text)
    assert.deepEqual(Object.keys(groups), ['Palette', 'Light', 'Dark'])
    assert.ok(groups.Palette.Name)
    const face = groups[isLight(theme) ? 'Light' : 'Dark']
    assert.equal(face.Background, p.background)
    assert.equal(face.Foreground, p.foreground)
    assert.equal(face.Cursor, p.cursor)
    assert.equal(face.CursorForeground, p.cursorText)
    const colors = sixteen(p).map((_, i) => face['Color' + i])
    assert.deepEqual(colors, sixteen(p))
    readable(colors, face.Background, face.Foreground)
  })
}

// install.sh against a stand-in dconf that keeps each key in a file.
test('GNOME Terminal install.sh adds its profiles once and leaves the rest alone', async (t) => {
  const dir = await mkdtemp(path.join(tmpdir(), 'vui-gnome-terminal-'))
  t.after(() => rm(dir, { recursive: true, force: true }))
  const bin = path.join(dir, 'bin')
  const theme = path.join(dir, 'theme')
  await mkdir(bin)
  await mkdir(theme)
  for (const mode of THEMES) {
    const { file, text } = terminals['gnome-terminal'](mode, palette(mode))
    await writeFile(path.join(theme, path.basename(file)), text)
  }
  const install = terminalShared().find((f) => f.file.endsWith('install.sh'))
  assert.equal(install.mode, 0o755)
  const script = path.join(theme, 'install.sh')
  await writeFile(script, install.text)
  for (const shell of ['sh', 'bash']) assert.equal(spawnSync(shell, ['-n', script]).status, 0, shell + ' -n')
  await writeFile(
    path.join(bin, 'dconf'),
    '#!/bin/sh\nkey=$DB/$(printf %s "$2" | tr "/:" "__")\ncase $1 in\n  read) [ -f "$key" ] && cat "$key" ;;\n  write) printf "%s\\n" "$3" > "$key" ;;\n  load) cat > "$key" ;;\n  *) exit 2 ;;\nesac\n[ "$1" = read ] || echo "$1 $2" >> "$DB/log"\nexit 0\n'
  )
  // No schema installed: the script falls back to GNOME Terminal's built-in list.
  await writeFile(path.join(bin, 'gsettings'), '#!/bin/sh\nexit 1\n')
  await chmod(path.join(bin, 'dconf'), 0o755)
  await chmod(path.join(bin, 'gsettings'), 0o755)

  const root = '/org/gnome/terminal/legacy/profiles:'
  const flat = (key) => key.replace(/[/:]/g, '_')
  const ids = THEMES.map((theme) => GNOME_TERMINAL_IDS[theme])
  assert.ok(ids.every((id) => /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(id)) && new Set(ids).size === ids.length)
  const cases = [
    ["['11111111-aaaa-4aaa-8aaa-111111111111', '22222222-bbbb-4bbb-8bbb-222222222222']", ['11111111-aaaa-4aaa-8aaa-111111111111', '22222222-bbbb-4bbb-8bbb-222222222222']],
    [null, ['b1dcc9dd-5262-4d8d-a863-c897e6d979b9']]
  ]
  for (const [stored, kept] of cases) {
    const db = await mkdtemp(path.join(dir, 'db-'))
    if (stored) await writeFile(path.join(db, flat(root + '/list')), stored + '\n')
    const env = { PATH: bin + ':/usr/bin:/bin', DB: db }
    for (let run = 0; run < 2; run++) {
      const out = spawnSync('sh', [script], { env, encoding: 'utf8' })
      assert.equal(out.status, 0, out.stderr)
    }
    const list = JSON.parse((await readFile(path.join(db, flat(root + '/list')), 'utf8')).replaceAll("'", '"'))
    assert.deepEqual(list, [...kept, ...ids])
    // Written: the list and the profiles, nothing else (not "default", no other profile).
    const files = (await readdir(db)).filter((f) => f !== 'log').sort()
    assert.deepEqual(files, [flat(root + '/list'), ...ids.map((id) => flat(root + '/:' + id + '/'))].sort())
    const log = (await readFile(path.join(db, 'log'), 'utf8')).trim().split('\n')
    assert.equal(log.filter((l) => l.startsWith('write ')).length, ids.length, 'the second run writes no list')
    assert.match(await readFile(path.join(db, flat(root + '/:' + ids[1] + '/')), 'utf8'), /^palette=\[/m)
  }
})
