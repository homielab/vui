// Editor and terminal themes: syntax and ANSI colours stay readable.
import assert from 'node:assert/strict'
import { test } from 'node:test'

import { readFile } from 'node:fs/promises'

import { palette, syntax, useTokens, vscodeTheme, zedTheme } from '../../src/themes/themes.mjs'
import { contrast } from './tokens.test.mjs'

// Paint a #rrggbbaa fill over a solid #rrggbb background.
const over = (fill, bg) => {
  const a = fill.length === 9 ? parseInt(fill.slice(7), 16) / 255 : 1
  const ch = (h, i) => parseInt(h.slice(i, i + 2), 16)
  return '#' + [1, 3, 5].map((i) => Math.round(ch(fill, i) * a + ch(bg, i) * (1 - a)).toString(16).padStart(2, '0')).join('')
}

const tokens = JSON.parse(await readFile(new URL('../../dist/tokens.json', import.meta.url), 'utf8'))
useTokens(tokens)

for (const theme of ['light', 'dark']) {
  test(`${theme}: every syntax colour reaches 4.5:1 on the editor`, () => {
    const editor = tokens.themes[theme]['vui-color-bg-raised']
    for (const [role, color] of Object.entries(syntax(theme))) {
      const ratio = contrast(color, editor)
      assert.ok(ratio >= 4.5, `${role} ${color} on ${editor}: ${ratio.toFixed(2)}`)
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

  // Find matches 4.5:1 (you read what you searched for); selection 4:1.
  test(`${theme}: syntax stays readable on find matches and selection`, () => {
    const { colors } = vscodeTheme(theme)
    const editor = colors['editor.background']
    const fills = {
      'editor.findMatchBackground': 4.5,
      'editor.findMatchHighlightBackground': 4.5,
      'editor.selectionHighlightBackground': 4,
      'editor.wordHighlightBackground': 4,
      'editor.selectionBackground': 4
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
      editor: [editor, 4.5],
      'search.match_background': [over(style['search.match_background'], editor), 4.5],
      'players[0].selection': [over(style.players[0].selection, editor), 4]
    }
    for (const [key, [bg, min]] of Object.entries(fills)) {
      for (const [role, { color }] of Object.entries(style.syntax)) {
        const ratio = contrast(color, bg)
        assert.ok(ratio >= min, `${role} ${color} on ${key} ${bg}: ${ratio.toFixed(2)}`)
      }
    }
    const names = Object.keys(palette(theme).ansi).map((n) => n.replace(/[A-Z]/g, (c) => `_${c.toLowerCase()}`))
    for (const name of names.filter((n) => n !== 'black')) {
      const ratio = contrast(style[`terminal.ansi.${name}`], style['terminal.background'])
      assert.ok(ratio >= 4.5, `${name}: ${ratio.toFixed(2)}`)
    }
    assert.ok(style.players.length >= 8)
  })
}
