// Editor and terminal themes: syntax and ANSI colours stay readable.
import assert from 'node:assert/strict'
import { test } from 'node:test'

import { readFile } from 'node:fs/promises'

import { editorColors, helixScopes, helixTheme, nvimColorscheme, nvimHighlights, palette, syntax, tmuxOptions, tmuxTheme, useTokens, vscodeTheme, zedTheme } from '../../src/themes/themes.mjs'
import { contrast } from './tokens.test.mjs'

// Paint a #rrggbbaa fill over a solid #rrggbb background.
const over = (fill, bg) => {
  const a = fill.length === 9 ? parseInt(fill.slice(7), 16) / 255 : 1
  const ch = (h, i) => parseInt(h.slice(i, i + 2), 16)
  return '#' + [1, 3, 5].map((i) => Math.round(ch(fill, i) * a + ch(bg, i) * (1 - a)).toString(16).padStart(2, '0')).join('')
}

const tokens = JSON.parse(await readFile(new URL('../../dist/tokens.json', import.meta.url), 'utf8'))
useTokens(tokens)

// Men Ngọc lifts the editor above the chrome; Sơn Mài keeps both on the canvas.
test('editor background: raised in the light themes, the sidebar colour in the dark ones', () => {
  const zed = zedTheme().themes
  for (const [theme, style] of [['light', zed[0].style], ['dark', zed[1].style]]) {
    const { colors } = vscodeTheme(theme)
    const canvas = tokens.themes[theme]['vui-color-bg-canvas']
    const editor = theme === 'light' ? tokens.themes[theme]['vui-color-bg-raised'] : canvas
    assert.equal(colors['sideBar.background'], canvas)
    assert.equal(style['panel.background'], canvas)
    assert.equal(colors['editor.background'], editor)
    assert.equal(style['editor.background'], editor)
    assert.ok(contrast(colors['editor.foreground'], editor) >= 7)
  }
})

// With one colour for editor and chrome, the regions still have to part.
test('dark: current line, selection, active tab, widgets and inputs differ from the editor', () => {
  const { colors } = vscodeTheme('dark')
  const style = zedTheme().themes[1].style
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
const family = (theme, color) => {
  const hit = Object.entries(tokens.themes[theme]).find(([name, value]) => value === color && /^vui-color-[a-z]+-\d+$/.test(name))
  return hit?.[0].split('-')[2]
}

for (const theme of ['light', 'dark']) {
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

  test(`${theme}: syntax keeps its hues, and properties differ from functions`, () => {
    const s = syntax(theme)
    const hues = { keyword: 'son', tag: 'son', string: 'lua', number: 'vang', function: 'cham', property: 'cham', type: 'bich', regexp: 'sen' }
    for (const [role, hue] of Object.entries(hues)) assert.equal(family(theme, s[role]), hue, role)
    assert.notEqual(s.property, s.function)
    assert.notEqual(s.comment, s.operator)
    assert.ok(contrast(s.comment, s.variable) >= 1.5, 'comments are quieter than code')
  })

  // Line numbers, ignored files and secondary labels: 4.5:1 on what they sit on.
  test(`${theme}: line numbers and secondary chrome text reach 4.5:1`, () => {
    const { colors } = vscodeTheme(theme)
    const style = zedTheme().themes[theme === 'light' ? 0 : 1].style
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

  // You see what is selected (1.5:1 against the editor) and still read it.
  test(`${theme}: the selection stands out from the editor`, () => {
    const { colors } = vscodeTheme(theme)
    const style = zedTheme().themes[theme === 'light' ? 0 : 1].style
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
    const { appearance, style } = family.themes[theme === 'light' ? 0 : 1]
    assert.equal(appearance, theme)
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
    const decoration = /^(NonText|Whitespace|SpecialKey|EndOfBuffer|WinSeparator|FloatBorder|NvimTreeWinSeparator|NvimTreeIndentMarker)$/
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
      if (!spec.fg || /^ui\.(virtual$|window|menu\.scroll)/.test(scope)) continue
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
      assert.ok(ratio >= 4.5, `${option} ${value.fg} on ${value.bg}: ${ratio.toFixed(2)}`)
    }
  })
}
