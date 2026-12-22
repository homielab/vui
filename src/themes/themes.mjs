// Editor and terminal themes of Vietnam UI, computed from the built tokens.
// Pure functions: call useTokens(tokens) with dist/tokens.json first.
//
// Syntax: keywords in đỏ son, strings in lúa, numbers in vàng, functions in
// chàm, types in ngọc bích. ANSI: normal colours stay readable (4.5:1) on
// the background; in the light theme terminal "white" is a mid grey.
export const NAMES = { light: 'Vietnam UI Men Ngọc', dark: 'Vietnam UI Sơn Mài' }
export const SLUGS = { light: 'vui-men-ngoc', dark: 'vui-son-mai' }

/** Token value by short name: 'son-600' (primitive) or 'bg-canvas' (semantic). */
let themes = null
/** Give the module the built tokens (dist/tokens.json) before using it. */
export function useTokens(tokens) {
  themes = tokens.themes
}
const tok = (theme, name) => {
  const value = themes?.[theme]?.[`vui-color-${name}`]
  if (!value) throw new Error(`unknown token ${name}`)
  return value
}
// Token values for the editor themes (VS Code, Zed, Neovim, Helix, tmux).
// Sơn Mài's editor is darker and nearer neutral than the UI's canvas: black
// lacquer with a faint warmth, not red-brown (the sunken surface with half of
// its red taken out). Its surfaces and borders are the ink mixed into that
// ground, so they stay neutral too. Terminal themes (palette()) keep the UI
// tokens.
const editorTok = (theme) => {
  // Men Ngọc's editor is nearly white with a breath of celadon: more room for
  // vivid syntax colours at 7:1, and a clear step up from the sidebar.
  if (theme === 'light') {
    const light = { 'bg-raised': mix('#ffffff', 0.8, tok(theme, 'bg-raised')), 'border-region': tok(theme, 'ngoc-400') }
    return (n) => light[n] ?? tok(theme, n)
  }
  const ground = mix(tok(theme, 'bg-sunken'), 0.5, '#0c0c0c')
  const ink = tok(theme, 'text-default')
  const over = {
    'bg-canvas': ground,
    'bg-raised': mix(ink, 0.07, ground),
    'bg-sunken': mix('#000000', 0.4, ground),
    'border-default': mix(ink, 0.16, ground),
    'border-strong': mix(ink, 0.42, ground),
    // Borders between editor, sidebar, panel and tab groups: 2:1
    'border-region': mix(ink, 0.27, ground)
  }
  return (n) => over[n] ?? tok(theme, n)
}
// Men Ngọc's syntax colours. At 7:1 on a light ground every colour is dark, so
// kinds of code only tell apart by hue and chroma, and the 700 / 800 steps are
// too muted for that: these are the same hues near the most vivid sRGB allows.
const VIVID = {
  son: '#a3000e', lua: '#1f5a00', vang: '#694800', cham: '#0048a8',
  bich: '#00565c', tim: '#7a12b0', gach: '#6b2400'
}
// Share of đỏ son in the selection fill.
const SELECTION = { light: 0.26, dark: 0.32 }
const alpha = (hex, a) => hex + Math.round(a * 255).toString(16).padStart(2, '0')

// ── Palettes ──────────────────────────────────────────────────────────────
// ANSI colours: normal ones stay readable on the background (4.5:1 in the
// light theme, where terminal "white" is a mid grey, as in most light themes).
export function palette(theme) {
  const t = (n) => tok(theme, n)
  const light = theme === 'light'
  return {
    background: t('bg-canvas'),
    foreground: t('text-default'),
    cursor: t('primary-default'),
    cursorText: t('primary-on'),
    selectionBackground: light ? t('son-100') : t('son-900'),
    selectionForeground: t('text-default'),
    ansi: light
      ? {
          black: t('ngoc-900'), red: t('son-600'), green: t('lua-700'), yellow: t('vang-700'),
          blue: t('cham-700'), magenta: t('sen-700'), cyan: t('bich-700'), white: t('ngoc-600'),
          brightBlack: t('ngoc-700'), brightRed: t('son-700'), brightGreen: t('lua-800'),
          brightYellow: t('vang-800'), brightBlue: t('cham-800'), brightMagenta: t('sen-800'),
          brightCyan: t('bich-800'), brightWhite: t('ngoc-800')
        }
      : {
          black: t('then-800'), red: t('son-400'), green: t('lua-300'), yellow: t('vang-300'),
          blue: t('cham-300'), magenta: t('sen-300'), cyan: t('bich-300'), white: t('then-200'),
          brightBlack: t('then-400'), brightRed: t('son-300'), brightGreen: t('lua-200'),
          brightYellow: t('vang-200'), brightBlue: t('cham-200'), brightMagenta: t('sen-200'),
          brightCyan: t('bich-200'), brightWhite: t('then-50')
        }
  }
}

// Syntax: keywords in đỏ son, strings in lúa, numbers in vàng, functions in
// chàm, types in ngọc bích, properties in a violet mixed from sen and chàm,
// regexps in gạch; comments and
// punctuation in a cool grey, so no two kinds of code share a hue. Every
// colour reaches 7:1 on the editor and on the current line (comments 5.5:1),
// and 4.5:1 on a selection (tests/unit/themes.test.mjs).
export function syntax(theme) {
  const t = (n) => tok(theme, n)
  const light = theme === 'light'
  const s = (darkStep, hue) => (light ? VIVID[hue] : t(`${hue}-${darkStep}`))
  // Sơn Mài: son-300 is 6.3:1 on the current line and son-200 reads as pink;
  // between them, a red that still reaches 7:1.
  const keyword = light ? VIVID.son : mix(t('son-200'), 0.45, t('son-300'))
  return {
    // Sơn Mài: a neutral grey of the ink on the editor's ground, not beige
    comment: light ? mix(t('ngoc-600'), 0.4, t('ngoc-700')) : mix(t('text-default'), 0.65, editorTok(theme)('bg-canvas')),
    keyword,
    storage: keyword,
    string: s(300, 'lua'),
    number: s(300, 'vang'),
    constant: s(300, 'vang'),
    function: s(300, 'cham'),
    type: s(300, 'bich'),
    tag: keyword,
    attribute: s(300, 'vang'),
    property: light ? VIVID.tim : mix(t('sen-300'), 0.5, t('cham-300')),
    regexp: s(200, 'gach'),
    escape: s(200, 'gach'),
    operator: light ? t('ngoc-800') : t('ngoc-300'),
    punctuation: light ? t('ngoc-800') : t('ngoc-300'),
    variable: t('text-default'),
    heading: keyword,
    link: s(300, 'cham'),
    inserted: s(300, 'lua'),
    changed: s(300, 'vang'),
    deleted: t('danger-default'),
    invalid: t('danger-default')
  }
}

// ── VS Code ───────────────────────────────────────────────────────────────
export function vscodeTheme(theme) {
  const t = editorTok(theme)
  const p = palette(theme)
  const s = syntax(theme)
  const light = theme === 'light'
  const chrome = t('bg-canvas')
  // Men Ngọc lifts the editor onto the raised surface; Sơn Mài keeps it as dark
  // as the chrome, so text has the most contrast, and borders part the regions.
  const editorBg = light ? t('bg-raised') : chrome
  const deep = t('bg-sunken')
  // What sits on the dark editor (current line, hovered tab) is lit, not sunk.
  const lineBg = light ? alpha(deep, 0.45) : t('bg-raised')

  // Floating widgets share the dark editor's colour: a strong outline parts them.
  const widgetBorder = light ? t('border-default') : t('border-strong')
  // Borders between editor, sidebar, panel and tab groups: 2:1 in Sơn Mài,
  // where they are all that parts regions of one colour.
  const regionBorder = t('border-region')
  // Line numbers and git-ignored files: quiet, still 4.5:1.
  const dim = light ? t('ngoc-600') : t('then-400')

  const colors = {
    focusBorder: t('focus'),
    foreground: t('text-default'),
    descriptionForeground: t('text-muted'),
    errorForeground: t('danger-default'),
    'icon.foreground': t('text-muted'),
    'selection.background': alpha(t('primary-default'), 0.3),
    'textLink.foreground': t('info-default'),
    'textLink.activeForeground': t('primary-default'),

    'editor.background': editorBg,
    'editor.foreground': t('text-default'),
    'editorLineNumber.foreground': dim,
    'editorLineNumber.activeForeground': t('primary-default'),
    'editorCursor.foreground': t('primary-default'),
    // The selection is 1.5:1 against the editor and syntax colours stay 4.5:1
    // on it; match fills stay faint (tests/unit/themes.test.mjs) and find
    // matches stand out by their border.
    'editor.selectionBackground': alpha(t('primary-default'), SELECTION[theme]),
    'editor.inactiveSelectionBackground': alpha(t('primary-default'), SELECTION[theme] / 2),
    'editor.selectionHighlightBackground': alpha(t('info-default'), light ? 0.14 : 0.12),
    'editor.wordHighlightBackground': alpha(t('info-default'), 0.1),
    'editor.wordHighlightStrongBackground': alpha(t('info-default'), light ? 0.14 : 0.12),
    'editor.findMatchBackground': alpha(t('gold'), light ? 0.22 : 0.1),
    'editor.findMatchBorder': t('gold'),
    'editor.findMatchHighlightBackground': alpha(t('gold'), light ? 0.14 : 0.08),
    'editor.findMatchHighlightBorder': alpha(t('gold'), 0.5),
    'editor.findRangeHighlightBackground': alpha(t('gold'), 0.08),
    'editor.rangeHighlightBackground': alpha(t('gold'), 0.08),
    'editor.hoverHighlightBackground': alpha(t('info-default'), 0.1),
    'editor.lineHighlightBackground': lineBg,
    'editor.lineHighlightBorder': '#00000000',
    'editorIndentGuide.background1': t('border-default'),
    'editorIndentGuide.activeBackground1': light ? t('ngoc-500') : t('then-500'),
    'editorWhitespace.foreground': t('border-default'),
    'editorRuler.foreground': t('border-default'),
    'editorBracketMatch.background': alpha(t('gold'), 0.25),
    'editorBracketMatch.border': t('gold'),
    'editorBracketHighlight.foreground1': s.number,
    'editorBracketHighlight.foreground2': s.function,
    'editorBracketHighlight.foreground3': s.regexp,
    'editorError.foreground': t('danger-default'),
    'editorWarning.foreground': t('accent-default'),
    'editorInfo.foreground': t('info-default'),
    'editorGutter.addedBackground': t('success-default'),
    'editorGutter.modifiedBackground': t('accent-default'),
    'editorGutter.deletedBackground': t('danger-default'),
    'editorOverviewRuler.border': '#00000000',
    'editorWidget.background': chrome,
    'editorWidget.border': widgetBorder,
    'editorHoverWidget.background': chrome,
    'editorHoverWidget.border': widgetBorder,
    'editorSuggestWidget.background': chrome,
    'editorSuggestWidget.border': widgetBorder,
    'editorSuggestWidget.selectedBackground': t('primary-soft'),
    'editorSuggestWidget.highlightForeground': t('primary-default'),
    'peekView.border': t('primary-default'),
    'peekViewEditor.background': chrome,
    'peekViewResult.background': deep,
    'peekViewTitle.background': deep,
    'minimap.background': editorBg,
    // Inlay hints and inline code default to badge / VS Code red; keep them quiet
    'editorInlayHint.foreground': t('text-muted'),
    'editorInlayHint.background': alpha(t('bg-sunken'), 0.6),
    'textPreformat.foreground': s.string,
    'textCodeBlock.background': deep,

    'activityBar.background': chrome,
    'activityBar.foreground': t('text-default'),
    'activityBar.inactiveForeground': t('text-muted'),
    'activityBar.border': regionBorder,
    'activityBar.activeBorder': t('primary-default'),
    'activityBarBadge.background': t('primary-default'),
    'activityBarBadge.foreground': t('primary-on'),
    'sideBar.background': chrome,
    'sideBar.foreground': t('text-default'),
    'sideBar.border': regionBorder,
    'sideBarTitle.foreground': t('text-default'),
    'sideBarSectionHeader.background': chrome,
    'sideBarSectionHeader.foreground': t('text-default'),
    'sideBarSectionHeader.border': regionBorder,
    'list.activeSelectionBackground': t('primary-soft'),
    'list.activeSelectionForeground': t('text-default'),
    'list.inactiveSelectionBackground': alpha(t('primary-soft'), 0.6),
    'list.hoverBackground': alpha(t('bg-sunken'), 0.7),
    'list.focusOutline': t('focus'),
    'list.highlightForeground': t('primary-default'),
    'list.errorForeground': t('danger-default'),
    'list.warningForeground': t('accent-default'),

    // The seal: a cinnabar stripe on the active tab
    'tab.activeBackground': editorBg,
    'tab.activeForeground': t('text-default'),
    'tab.activeBorderTop': t('primary-default'),
    'tab.inactiveBackground': chrome,
    'tab.inactiveForeground': t('text-muted'),
    'tab.border': regionBorder,
    'tab.hoverBackground': light ? editorBg : t('bg-raised'),
    'editorGroupHeader.tabsBackground': chrome,
    'editorGroupHeader.tabsBorder': regionBorder,
    'editorGroup.border': regionBorder,
    'breadcrumb.foreground': t('text-muted'),
    'breadcrumb.focusForeground': t('text-default'),

    'titleBar.activeBackground': chrome,
    'titleBar.activeForeground': t('text-default'),
    'titleBar.inactiveBackground': chrome,
    'titleBar.inactiveForeground': t('text-muted'),
    'titleBar.border': regionBorder,
    'statusBar.background': chrome,
    'statusBar.foreground': t('text-muted'),
    'statusBar.border': regionBorder,
    'statusBar.noFolderBackground': chrome,
    'statusBar.debuggingBackground': t('accent-default'),
    'statusBar.debuggingForeground': t('accent-on'),
    'statusBarItem.remoteBackground': t('primary-default'),
    'statusBarItem.remoteForeground': t('primary-on'),
    'statusBarItem.hoverBackground': alpha(t('bg-sunken'), 0.8),
    'panel.background': chrome,
    'panel.border': regionBorder,
    'panelTitle.activeBorder': t('primary-default'),
    'panelTitle.activeForeground': t('text-default'),
    'panelTitle.inactiveForeground': t('text-muted'),

    'button.background': t('primary-default'),
    'button.foreground': t('primary-on'),
    'button.hoverBackground': t('primary-hover'),
    'button.secondaryBackground': t('bg-sunken'),
    'button.secondaryForeground': t('text-default'),
    'badge.background': t('primary-soft'),
    'badge.foreground': t('primary-default'),
    'input.background': editorBg,
    'input.foreground': t('text-default'),
    'input.border': t('border-strong'),
    'input.placeholderForeground': t('text-muted'),
    'inputOption.activeBorder': t('focus'),
    'inputValidation.errorBorder': t('danger-default'),
    // Sơn Mài keeps the 900 step: the editor input is not on a raised card like the components' tint
    'inputValidation.errorBackground': light ? t('danger-soft') : t('gach-900'),
    'dropdown.background': editorBg,
    'dropdown.border': t('border-strong'),
    'checkbox.background': editorBg,
    'checkbox.border': t('border-strong'),
    'quickInput.background': chrome,
    'quickInputList.focusBackground': t('primary-soft'),
    'quickInputList.focusForeground': t('text-default'),
    'pickerGroup.foreground': t('primary-default'),
    'notifications.background': chrome,
    'notifications.border': widgetBorder,
    'notificationLink.foreground': t('info-default'),
    'progressBar.background': t('primary-default'),
    'scrollbarSlider.background': alpha(t('border-strong'), 0.35),
    'scrollbarSlider.hoverBackground': alpha(t('border-strong'), 0.55),
    'scrollbarSlider.activeBackground': alpha(t('border-strong'), 0.75),
    'widget.shadow': light ? '#1e211b22' : '#00000066',
    // Quick input and the find widget share the editor's colour in Sơn Mài
    ...(light ? {} : { 'widget.border': widgetBorder }),

    'gitDecoration.addedResourceForeground': light ? s.inserted : t('success-default'),
    'gitDecoration.untrackedResourceForeground': light ? s.inserted : t('success-default'),
    'gitDecoration.modifiedResourceForeground': light ? s.changed : t('accent-default'),
    'gitDecoration.deletedResourceForeground': t('danger-default'),
    'gitDecoration.conflictingResourceForeground': t('highlight-default'),
    'gitDecoration.ignoredResourceForeground': dim,
    'diffEditor.insertedTextBackground': alpha(t('success-default'), 0.16),
    'diffEditor.removedTextBackground': alpha(t('danger-default'), 0.16),

    'terminal.background': chrome,
    'terminal.foreground': p.foreground,
    'terminalCursor.foreground': p.cursor,
    'terminal.selectionBackground': p.selectionBackground
  }
  for (const [name, value] of Object.entries(p.ansi)) {
    colors[`terminal.ansi${name[0].toUpperCase()}${name.slice(1)}`] = value
  }

  const rule = (scope, foreground, fontStyle) => ({
    scope,
    settings: fontStyle ? { foreground, fontStyle } : { foreground }
  })
  const tokenColors = [
    rule(['comment', 'punctuation.definition.comment', 'string.comment'], s.comment, 'italic'),
    rule(['keyword', 'keyword.control', 'storage.modifier', 'keyword.operator.new', 'keyword.operator.expression'], s.keyword),
    rule(['storage', 'storage.type'], s.storage),
    rule(['string', 'string.template', 'punctuation.definition.string'], s.string),
    rule(['constant.numeric', 'constant.language', 'constant.character', 'support.constant'], s.number),
    rule(['variable.other.constant', 'variable.other.enummember'], s.constant),
    rule(['entity.name.function', 'support.function', 'meta.function-call.generic'], s.function),
    rule(['entity.name.type', 'entity.name.class', 'support.type', 'support.class', 'entity.other.inherited-class', 'storage.type.primitive'], s.type),
    rule(['entity.name.tag', 'punctuation.definition.tag'], s.tag),
    rule(['entity.other.attribute-name'], s.attribute),
    rule(['variable.other.property', 'variable.other.object.property', 'support.type.property-name', 'meta.object-literal.key'], s.property),
    rule(['string.regexp'], s.regexp),
    rule(['constant.character.escape'], s.escape),
    rule(['keyword.operator', 'punctuation.separator', 'punctuation.terminator', 'punctuation.accessor'], s.operator),
    rule(['punctuation', 'meta.brace'], s.punctuation),
    rule(['variable', 'variable.parameter', 'meta.definition.variable'], s.variable),
    rule(['markup.heading', 'entity.name.section'], s.heading, 'bold'),
    rule(['markup.bold'], s.variable, 'bold'),
    rule(['markup.italic'], s.variable, 'italic'),
    rule(['markup.underline.link', 'string.other.link'], s.link),
    rule(['markup.inline.raw', 'markup.fenced_code'], s.string),
    rule(['markup.inserted'], s.inserted),
    rule(['markup.deleted'], s.deleted),
    rule(['markup.changed'], s.changed),
    rule(['invalid', 'invalid.illegal'], s.invalid)
  ]

  return {
    $schema: 'vscode://schemas/color-theme',
    name: NAMES[theme],
    type: theme,
    semanticHighlighting: true,
    semanticTokenColors: {
      'class': s.type,
      'interface': s.type,
      'enum': s.type,
      'type': s.type,
      'typeParameter': s.type,
      'function': s.function,
      'method': s.function,
      'property': s.property,
      'enumMember': s.constant,
      'variable.readonly': s.constant,
      'parameter': s.variable,
      'namespace': s.type,
      'keyword': s.keyword
    },
    colors,
    tokenColors
  }
}

const ORDER = ['black', 'red', 'green', 'yellow', 'blue', 'magenta', 'cyan', 'white']

// ── Zed ───────────────────────────────────────────────────────────────────
// One theme family with both themes (schema v0.2.0). Same mapping as VS Code:
// editor on the raised surface in Men Ngọc and on the canvas, like the chrome,
// in Sơn Mài; a cinnabar accent.
function zedStyle(theme) {
  const t = editorTok(theme)
  const p = palette(theme)
  const s = syntax(theme)
  const light = theme === 'light'
  const chrome = t('bg-canvas')
  // Men Ngọc lifts the editor onto the raised surface; Sơn Mài keeps it as dark
  // as the chrome, so text has the most contrast, and borders part the regions.
  const editorBg = light ? t('bg-raised') : chrome
  const deep = t('bg-sunken')
  // What sits on the dark editor (current line, hovered tab) is lit, not sunk.
  const lineBg = light ? alpha(deep, 0.45) : t('bg-raised')
  // Guides are decoration; line numbers and ignored files are text: 4.5:1.
  const faint = light ? t('ngoc-500') : t('then-500')
  const dim = light ? t('ngoc-600') : t('then-400')
  const regionBorder = t('border-region')
  const clear = '#00000000'
  const status = (name, color) => ({
    [name]: color,
    [`${name}.background`]: alpha(color, 0.12),
    [`${name}.border`]: alpha(color, 0.4)
  })
  const hue = (lightStep, darkStep, name) => t(`${name}-${light ? lightStep : darkStep}`)
  const player = (color) => ({
    cursor: color,
    background: color,
    selection: alpha(color, SELECTION[theme])
  })
  const style = (color, extra) => ({ color, ...extra })

  const colors = {
    'background.appearance': 'opaque',
    accents: [s.keyword, s.number, s.string, s.type, s.function, s.regexp],

    background: chrome,
    'surface.background': chrome,
    'elevated_surface.background': chrome,
    'panel.background': chrome,
    'title_bar.background': chrome,
    'title_bar.inactive_background': chrome,
    'status_bar.background': chrome,
    'tab_bar.background': chrome,
    'tab.inactive_background': chrome,
    // Zed has no stripe for the active tab: in Sơn Mài it is lit instead
    'tab.active_background': light ? editorBg : t('bg-raised'),
    'toolbar.background': editorBg,
    'drop_target.background': alpha(t('primary-default'), 0.2),

    border: regionBorder,
    'border.variant': regionBorder,
    'border.focused': t('focus'),
    'border.selected': t('primary-default'),
    'border.transparent': clear,
    'border.disabled': t('border-default'),
    'pane.focused_border': t('primary-default'),
    'pane_group.border': regionBorder,
    'panel.focused_border': t('focus'),
    'panel.indent_guide': t('border-default'),
    'panel.indent_guide_hover': faint,
    'panel.indent_guide_active': faint,

    'element.background': deep,
    'element.hover': t('border-default'),
    'element.active': t('border-strong'),
    'element.selected': t('primary-soft'),
    'element.disabled': deep,
    'ghost_element.background': clear,
    'ghost_element.hover': alpha(deep, 0.7),
    'ghost_element.active': deep,
    'ghost_element.selected': t('primary-soft'),
    'ghost_element.disabled': clear,

    text: t('text-default'),
    'text.muted': t('text-muted'),
    'text.placeholder': t('text-muted'),
    'text.disabled': dim,
    'text.accent': t('primary-default'),
    icon: t('text-muted'),
    'icon.muted': t('text-muted'),
    'icon.disabled': dim,
    'icon.placeholder': t('text-muted'),
    'icon.accent': t('primary-default'),
    'link_text.hover': t('info-default'),

    'editor.background': editorBg,
    'editor.foreground': t('text-default'),
    'editor.gutter.background': editorBg,
    'editor.subheader.background': light ? chrome : t('bg-raised'),
    'editor.active_line.background': lineBg,
    'editor.highlighted_line.background': alpha(t('gold'), 0.08),
    'editor.line_number': dim,
    'editor.active_line_number': t('primary-default'),
    'editor.invisible': t('border-default'),
    'editor.wrap_guide': t('border-default'),
    'editor.active_wrap_guide': faint,
    'editor.indent_guide': t('border-default'),
    'editor.indent_guide_active': faint,
    // Fills stay faint so syntax colours stay readable on them
    'editor.document_highlight.read_background': alpha(t('info-default'), 0.1),
    'editor.document_highlight.write_background': alpha(t('info-default'), light ? 0.14 : 0.12),
    'editor.document_highlight.bracket_background': alpha(t('gold'), 0.25),
    'search.match_background': alpha(t('gold'), light ? 0.22 : 0.1),

    'scrollbar.thumb.background': alpha(t('border-strong'), 0.35),
    'scrollbar.thumb.hover_background': alpha(t('border-strong'), 0.55),
    'scrollbar.thumb.border': clear,
    'scrollbar.track.background': clear,
    'scrollbar.track.border': clear,

    'terminal.background': chrome,
    'terminal.foreground': p.foreground,
    'terminal.bright_foreground': p.foreground,
    'terminal.dim_foreground': t('text-muted'),
    'terminal.ansi.background': chrome,

    ...status('error', t('danger-default')),
    ...status('warning', t('accent-default')),
    ...status('success', t('success-default')),
    ...status('info', t('info-default')),
    ...status('hint', t('text-muted')),
    ...status('predictive', dim),
    ...status('created', t('success-default')),
    ...status('modified', t('accent-default')),
    ...status('deleted', t('danger-default')),
    ...status('renamed', t('info-default')),
    ...status('conflict', t('highlight-default')),
    ...status('ignored', dim),
    ...status('hidden', dim),
    ...status('unreachable', t('text-muted')),

    // You first, in cinnabar; collaborators in the other hues
    players: [
      player(t('primary-default')),
      player(hue(700, 300, 'cham')),
      player(hue(700, 300, 'lua')),
      player(hue(700, 300, 'vang')),
      player(hue(700, 300, 'sen')),
      player(hue(700, 300, 'bich')),
      player(light ? t('ngoc-700') : t('then-300')),
      player(hue(700, 400, 'son'))
    ],

    syntax: {
      attribute: style(s.attribute),
      boolean: style(s.constant),
      comment: style(s.comment, { font_style: 'italic' }),
      'comment.doc': style(s.comment, { font_style: 'italic' }),
      constant: style(s.constant),
      constructor: style(s.type),
      embedded: style(s.variable),
      emphasis: style(s.variable, { font_style: 'italic' }),
      'emphasis.strong': style(s.variable, { font_weight: 700 }),
      enum: style(s.type),
      function: style(s.function),
      hint: style(s.operator),
      keyword: style(s.keyword),
      label: style(s.function),
      link_text: style(s.link),
      link_uri: style(s.link),
      namespace: style(s.type),
      number: style(s.number),
      operator: style(s.operator),
      predictive: style(s.comment, { font_style: 'italic' }),
      preproc: style(s.keyword),
      primary: style(s.variable),
      property: style(s.property),
      punctuation: style(s.punctuation),
      'punctuation.bracket': style(s.punctuation),
      'punctuation.delimiter': style(s.punctuation),
      'punctuation.list_marker': style(s.keyword),
      'punctuation.special': style(s.escape),
      string: style(s.string),
      'string.escape': style(s.escape),
      'string.regex': style(s.regexp),
      'string.special': style(s.escape),
      'string.special.symbol': style(s.constant),
      tag: style(s.tag),
      'text.literal': style(s.string),
      title: style(s.heading, { font_weight: 700 }),
      type: style(s.type),
      variable: style(s.variable),
      'variable.special': style(s.constant),
      variant: style(s.constant)
    }
  }
  const snake = (name) => name.replace(/[A-Z]/g, (c) => `_${c.toLowerCase()}`)
  for (const [name, value] of Object.entries(p.ansi)) {
    colors[`terminal.ansi.${snake(name)}`] = value
  }
  // Dim colours: the normal ones at 70 %
  for (const name of ORDER) colors[`terminal.ansi.dim_${name}`] = alpha(p.ansi[name], 0.7)
  return colors
}

export function zedTheme() {
  return {
    $schema: 'https://zed.dev/schema/themes/v0.2.0.json',
    name: 'Vietnam UI',
    author: 'HomieLab',
    themes: ['light', 'dark'].map((theme) => ({
      name: NAMES[theme],
      appearance: theme,
      style: zedStyle(theme)
    }))
  }
}

// ── Terminals ─────────────────────────────────────────────────────────────
const all16 = (p) => [...ORDER.map((n) => p.ansi[n]), ...ORDER.map((n) => p.ansi[`bright${n[0].toUpperCase()}${n.slice(1)}`])]
const header = (theme, c = '#') => `${c} ${NAMES[theme]}: Vietnam UI (vui) terminal theme. Generated by scripts/build-themes.mjs.\n`

export const terminals = {
  ghostty: (theme, p) => ({
    file: `ghostty/${SLUGS[theme]}`,
    text:
      header(theme) +
      `background = ${p.background}\nforeground = ${p.foreground}\ncursor-color = ${p.cursor}\ncursor-text = ${p.cursorText}\nselection-background = ${p.selectionBackground}\nselection-foreground = ${p.selectionForeground}\n` +
      all16(p).map((c, i) => `palette = ${i}=${c}`).join('\n') + '\n'
  }),
  kitty: (theme, p) => ({
    file: `kitty/${SLUGS[theme]}.conf`,
    text:
      header(theme) +
      `background ${p.background}\nforeground ${p.foreground}\ncursor ${p.cursor}\ncursor_text_color ${p.cursorText}\nselection_background ${p.selectionBackground}\nselection_foreground ${p.selectionForeground}\n` +
      all16(p).map((c, i) => `color${i} ${c}`).join('\n') + '\n'
  }),
  alacritty: (theme, p) => ({
    file: `alacritty/${SLUGS[theme]}.toml`,
    text:
      header(theme) +
      `[colors.primary]\nbackground = "${p.background}"\nforeground = "${p.foreground}"\n\n[colors.cursor]\ncursor = "${p.cursor}"\ntext = "${p.cursorText}"\n\n[colors.selection]\nbackground = "${p.selectionBackground}"\ntext = "${p.selectionForeground}"\n\n[colors.normal]\n` +
      ORDER.map((n) => `${n} = "${p.ansi[n]}"`).join('\n') +
      '\n\n[colors.bright]\n' +
      ORDER.map((n) => `${n} = "${p.ansi[`bright${n[0].toUpperCase()}${n.slice(1)}`]}"`).join('\n') + '\n'
  }),
  wezterm: (theme, p) => ({
    file: `wezterm/${SLUGS[theme]}.toml`,
    text:
      header(theme) +
      `[colors]\nbackground = "${p.background}"\nforeground = "${p.foreground}"\ncursor_bg = "${p.cursor}"\ncursor_border = "${p.cursor}"\ncursor_fg = "${p.cursorText}"\nselection_bg = "${p.selectionBackground}"\nselection_fg = "${p.selectionForeground}"\nansi = [${all16(p).slice(0, 8).map((c) => `"${c}"`).join(', ')}]\nbrights = [${all16(p).slice(8).map((c) => `"${c}"`).join(', ')}]\n\n[metadata]\nname = "${NAMES[theme]}"\n`
  }),
  'windows-terminal': (theme, p) => ({
    file: `windows-terminal/${SLUGS[theme]}.json`,
    text:
      JSON.stringify(
        {
          name: NAMES[theme],
          background: p.background,
          foreground: p.foreground,
          cursorColor: p.cursor,
          selectionBackground: p.selectionBackground,
          ...Object.fromEntries(
            Object.entries(p.ansi).map(([k, v]) => [k === 'magenta' ? 'purple' : k === 'brightMagenta' ? 'brightPurple' : k, v])
          )
        },
        null,
        2
      ) + '\n'
  }),
  iterm2: (theme, p) => {
    const comp = (hex) => [1, 3, 5].map((i) => (parseInt(hex.slice(i, i + 2), 16) / 255).toFixed(6))
    const entry = (key, hex) => {
      const [r, g, b] = comp(hex)
      return `\t<key>${key}</key>\n\t<dict>\n\t\t<key>Color Space</key>\n\t\t<string>sRGB</string>\n\t\t<key>Red Component</key>\n\t\t<real>${r}</real>\n\t\t<key>Green Component</key>\n\t\t<real>${g}</real>\n\t\t<key>Blue Component</key>\n\t\t<real>${b}</real>\n\t\t<key>Alpha Component</key>\n\t\t<real>1</real>\n\t</dict>\n`
    }
    let body = all16(p).map((c, i) => entry(`Ansi ${i} Color`, c)).join('')
    body += entry('Background Color', p.background) + entry('Foreground Color', p.foreground)
    body += entry('Bold Color', p.foreground) + entry('Cursor Color', p.cursor) + entry('Cursor Text Color', p.cursorText)
    body += entry('Selection Color', p.selectionBackground) + entry('Selected Text Color', p.selectionForeground)
    return {
      file: `iterm2/${SLUGS[theme]}.itermcolors`,
      text: `<?xml version="1.0" encoding="UTF-8"?>\n<!-- ${NAMES[theme]}: Vietnam UI (vui). Generated by scripts/build-themes.mjs. -->\n<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">\n<plist version="1.0">\n<dict>\n${body}</dict>\n</plist>\n`
    }
  },
  // GNOME Terminal keeps profiles in dconf, not in files: one key file per
  // theme for `dconf load`, under a profile id of its own (GNOME_TERMINAL_IDS).
  'gnome-terminal': (theme, p) => ({
    file: `gnome-terminal/${SLUGS[theme]}.dconf`,
    text:
      header(theme) +
      `# Profile ${GNOME_TERMINAL_IDS[theme]}; install.sh loads it.\n[/]\nvisible-name='${NAMES[theme]}'\nuse-theme-colors=false\nbackground-color='${p.background}'\nforeground-color='${p.foreground}'\nbold-color-same-as-fg=true\nbold-is-bright=false\ncursor-colors-set=true\ncursor-background-color='${p.cursor}'\ncursor-foreground-color='${p.cursorText}'\nhighlight-colors-set=true\nhighlight-background-color='${p.selectionBackground}'\nhighlight-foreground-color='${p.selectionForeground}'\npalette=[${all16(p).map((c) => `'${c}'`).join(', ')}]\n`
  })
}

// Fixed profile ids, so installing again updates the two profiles instead of
// adding two more.
export const GNOME_TERMINAL_IDS = { light: '9a59b605-42fb-4b12-93df-5218c98dc187', dark: 'ac4b7851-facc-4c36-918e-88197d1421b8' }

// Files that hold both themes: [{ file, text, mode? }] under themes/terminal/.
export function terminalShared() {
  // Ptyxis: one palette with a light and a dark face; it follows the system style.
  const face = (theme) => {
    const p = palette(theme)
    return `[${theme === 'light' ? 'Light' : 'Dark'}]\nBackground=${p.background}\nForeground=${p.foreground}\nCursor=${p.cursor}\nCursorForeground=${p.cursorText}\n` + all16(p).map((c, i) => `Color${i}=${c}`).join('\n') + '\n'
  }
  const ptyxis = `# Vietnam UI: ${NAMES.light} (light) and ${NAMES.dark} (dark). Generated by scripts/build-themes.mjs.\n[Palette]\nName=Vietnam UI\n\n${face('light')}\n${face('dark')}`
  const install = `#!/bin/sh
# Adds ${NAMES.light} and ${NAMES.dark} to GNOME Terminal as two
# profiles. Generated by scripts/build-themes.mjs.
# Other profiles and the default profile stay as they are; running it again
# updates the colours of these two.
set -eu

command -v dconf >/dev/null 2>&1 || { echo "install.sh: dconf not found" >&2; exit 1; }
dir=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)
root=/org/gnome/terminal/legacy/profiles:

add() {
  dconf load "$root/:$1/" < "$dir/$2"
  list=$(dconf read "$root/list")
  case $list in
    *"'$1'"*) return ;;
  esac
  # No list stored yet: GNOME Terminal is on its built-in one, which must stay in.
  case $list in
    '' | '[]' | '@as []')
      list=$(gsettings get org.gnome.Terminal.ProfilesList list 2>/dev/null || true)
      case $list in
        "['"*"']") ;;
        *) list="['b1dcc9dd-5262-4d8d-a863-c897e6d979b9']" ;;
      esac
      ;;
  esac
  dconf write "$root/list" "\${list%]}, '$1']"
}

add ${GNOME_TERMINAL_IDS.light} ${SLUGS.light}.dconf
add ${GNOME_TERMINAL_IDS.dark} ${SLUGS.dark}.dconf
echo "Added ${NAMES.light} and ${NAMES.dark}: pick one under Profile in the GNOME Terminal menu."
`
  return [
    { file: 'gnome-terminal/install.sh', text: install, mode: 0o755 },
    { file: 'ptyxis/vietnam-ui.palette', text: ptyxis }
  ]
}


// ── Neovim, Helix, tmux ───────────────────────────────────────────────────
// Editors in a terminal have no alpha: fills are mixed with the editor
// background here (the share in 1/255 steps, as an alpha channel has). Same
// mapping as VS Code and Zed.
function mix(fill, share, bg) {
  const a = Math.round(share * 255) / 255
  return '#' + [1, 3, 5].map((i) => Math.round(parseInt(fill.slice(i, i + 2), 16) * a + parseInt(bg.slice(i, i + 2), 16) * (1 - a)).toString(16).padStart(2, '0')).join('')
}

/** Solid interface colours shared by the Neovim, Helix and tmux themes. */
export function editorColors(theme) {
  const t = editorTok(theme)
  const s = syntax(theme)
  const light = theme === 'light'
  const chrome = t('bg-canvas')
  const bg = light ? t('bg-raised') : chrome
  const deep = t('bg-sunken')
  const line = light ? mix(deep, 0.45, bg) : t('bg-raised')
  return {
    bg,
    fg: t('text-default'),
    muted: t('text-muted'),
    // Line numbers and ignored files: quiet, still 4.5:1. Guides are decoration.
    dim: light ? t('ngoc-600') : t('then-400'),
    faint: light ? t('ngoc-500') : t('then-500'),
    line,
    // Status line, tab line, popups and side panels: the chrome in Men Ngọc; in
    // Sơn Mài the chrome is the editor's own colour, so they are lit instead.
    bar: light ? chrome : line,
    deep,
    selection: mix(t('primary-default'), SELECTION[theme], bg),
    search: mix(t('gold'), light ? 0.3 : 0.22, bg),
    word: mix(t('info-default'), light ? 0.14 : 0.12, bg),
    border: t('border-region'),
    widgetBorder: light ? t('border-default') : t('border-strong'),
    primary: t('primary-default'),
    primaryOn: t('primary-on'),
    primarySoft: t('primary-soft'),
    gold: t('gold'),
    // Text on a gold fill: ink in Men Ngọc, the black lacquer in Sơn Mài.
    goldOn: light ? t('text-default') : bg,
    // Status as text: the syntax steps of each hue, 7:1 on the editor.
    error: s.deleted,
    warning: s.changed,
    info: s.link,
    ok: s.inserted
  }
}

/** Neovim highlight groups, in order: [group, { fg, bg, sp, bold, italic, underline, undercurl, link }]. */
export function nvimHighlights(theme) {
  const c = editorColors(theme)
  const s = syntax(theme)
  const tint = (color, a = 0.14) => mix(color, a, c.bg)
  const link = (to) => ({ link: to })
  const status = [['Error', c.error], ['Warn', c.warning], ['Info', c.info], ['Hint', c.muted], ['Ok', c.ok]]
  return [
    // Editor
    ['Normal', { fg: c.fg, bg: c.bg }],
    ['NormalNC', { fg: c.fg, bg: c.bg }],
    ['NormalFloat', { fg: c.fg, bg: c.bar }],
    ['FloatBorder', { fg: c.widgetBorder, bg: c.bar }],
    ['FloatTitle', { fg: c.primary, bg: c.bar, bold: true }],
    ['Cursor', { fg: c.primaryOn, bg: c.primary }],
    ['CursorLine', { bg: c.line }],
    ['CursorColumn', { bg: c.line }],
    ['ColorColumn', { bg: c.line }],
    ['LineNr', { fg: c.dim }],
    ['CursorLineNr', { fg: c.primary, bold: true }],
    ['SignColumn', { fg: c.dim, bg: c.bg }],
    ['FoldColumn', { fg: c.dim, bg: c.bg }],
    ['Folded', { fg: c.muted, bg: c.line }],
    ['WinSeparator', { fg: c.border }],
    ['VertSplit', link('WinSeparator')],
    ['StatusLine', { fg: c.fg, bg: c.bar }],
    ['StatusLineNC', { fg: c.muted, bg: c.bar }],
    ['TabLine', { fg: c.muted, bg: c.bar }],
    ['TabLineFill', { bg: c.bar }],
    // The seal: the open tab is the editor's colour, its name in bold
    ['TabLineSel', { fg: c.fg, bg: c.bg, bold: true }],
    ['WinBar', { fg: c.fg, bg: c.bg, bold: true }],
    ['WinBarNC', { fg: c.muted, bg: c.bg }],
    ['Pmenu', { fg: c.fg, bg: c.bar }],
    ['PmenuSel', { fg: c.fg, bg: c.primarySoft }],
    ['PmenuSbar', { bg: c.deep }],
    ['PmenuThumb', { bg: c.faint }],
    ['WildMenu', link('PmenuSel')],
    ['Visual', { bg: c.selection }],
    ['VisualNOS', link('Visual')],
    ['Search', { fg: c.fg, bg: c.search }],
    ['CurSearch', { fg: c.goldOn, bg: c.gold, bold: true }],
    ['IncSearch', link('CurSearch')],
    ['Substitute', link('CurSearch')],
    ['MatchParen', { bg: c.search, bold: true }],
    ['NonText', { fg: c.faint }],
    ['Whitespace', { fg: c.faint }],
    ['SpecialKey', { fg: c.faint }],
    ['EndOfBuffer', { fg: c.faint }],
    ['Conceal', { fg: c.dim }],
    ['Directory', { fg: s.function }],
    ['Title', { fg: s.heading, bold: true }],
    ['ErrorMsg', { fg: c.error }],
    ['WarningMsg', { fg: c.warning }],
    ['MoreMsg', { fg: c.ok }],
    ['ModeMsg', { fg: c.fg, bold: true }],
    ['Question', { fg: c.info }],
    ['QuickFixLine', { bg: c.line, bold: true }],
    ['SpellBad', { undercurl: true, sp: c.error }],
    ['SpellCap', { undercurl: true, sp: c.warning }],
    ['SpellRare', { undercurl: true, sp: c.info }],
    ['SpellLocal', { undercurl: true, sp: c.ok }],
    ['DiffAdd', { bg: tint(c.ok) }],
    ['DiffChange', { bg: tint(c.warning) }],
    ['DiffDelete', { fg: c.error, bg: tint(c.error) }],
    ['DiffText', { bg: tint(c.warning, 0.24) }],
    ['Added', { fg: s.inserted }],
    ['Changed', { fg: s.changed }],
    ['Removed', { fg: s.deleted }],

    // Syntax
    ['Comment', { fg: s.comment, italic: true }],
    ['SpecialComment', link('Comment')],
    ['Constant', { fg: s.constant }],
    ['String', { fg: s.string }],
    ['Character', link('String')],
    ['Number', { fg: s.number }],
    ['Float', link('Number')],
    ['Boolean', link('Constant')],
    ['Identifier', { fg: s.variable }],
    ['Function', { fg: s.function }],
    ['Statement', { fg: s.keyword }],
    ['Conditional', link('Statement')],
    ['Repeat', link('Statement')],
    ['Label', link('Statement')],
    ['Keyword', link('Statement')],
    ['Exception', link('Statement')],
    ['Operator', { fg: s.operator }],
    ['PreProc', { fg: s.keyword }],
    ['Include', link('PreProc')],
    ['Define', link('PreProc')],
    ['Macro', link('PreProc')],
    ['PreCondit', link('PreProc')],
    ['Type', { fg: s.type }],
    ['StorageClass', { fg: s.storage }],
    ['Structure', link('Type')],
    ['Typedef', link('Type')],
    ['Special', { fg: s.escape }],
    ['SpecialChar', link('Special')],
    ['Tag', { fg: s.tag }],
    ['Delimiter', { fg: s.punctuation }],
    ['Debug', { fg: s.escape }],
    ['Underlined', { fg: s.link, underline: true }],
    ['Error', { fg: s.invalid }],
    ['Todo', { fg: c.primary, bold: true }],

    // Treesitter
    ['@variable', { fg: s.variable }],
    ['@variable.builtin', { fg: s.constant }],
    ['@variable.parameter', { fg: s.variable }],
    ['@variable.member', { fg: s.property }],
    ['@property', { fg: s.property }],
    ['@constant', { fg: s.constant }],
    ['@constant.builtin', { fg: s.constant }],
    ['@module', { fg: s.type }],
    ['@label', { fg: s.function }],
    ['@string', { fg: s.string }],
    ['@string.regexp', { fg: s.regexp }],
    ['@string.escape', { fg: s.escape }],
    ['@string.special', { fg: s.escape }],
    ['@string.special.symbol', { fg: s.constant }],
    ['@string.special.url', { fg: s.link, underline: true }],
    ['@character', { fg: s.string }],
    ['@number', { fg: s.number }],
    ['@boolean', { fg: s.constant }],
    ['@type', { fg: s.type }],
    ['@type.builtin', { fg: s.type }],
    ['@attribute', { fg: s.attribute }],
    ['@function', { fg: s.function }],
    ['@function.builtin', { fg: s.function }],
    ['@function.method', { fg: s.function }],
    ['@constructor', { fg: s.type }],
    ['@operator', { fg: s.operator }],
    ['@keyword', { fg: s.keyword }],
    ['@punctuation.delimiter', { fg: s.punctuation }],
    ['@punctuation.bracket', { fg: s.punctuation }],
    ['@punctuation.special', { fg: s.escape }],
    ['@comment', link('Comment')],
    ['@tag', { fg: s.tag }],
    ['@tag.attribute', { fg: s.attribute }],
    ['@tag.delimiter', { fg: s.punctuation }],
    ['@markup.heading', { fg: s.heading, bold: true }],
    ['@markup.strong', { bold: true }],
    ['@markup.italic', { italic: true }],
    ['@markup.link', { fg: s.link }],
    ['@markup.link.url', { fg: s.link, underline: true }],
    ['@markup.raw', { fg: s.string }],
    ['@markup.list', { fg: s.keyword }],
    ['@markup.quote', { fg: s.comment, italic: true }],
    ['@diff.plus', link('Added')],
    ['@diff.minus', link('Removed')],
    ['@diff.delta', link('Changed')],

    // LSP and diagnostics
    ...status.flatMap(([name, color]) => [
      [`Diagnostic${name}`, { fg: color }],
      [`DiagnosticVirtualText${name}`, { fg: color, bg: tint(color, 0.08) }],
      [`DiagnosticUnderline${name}`, { undercurl: true, sp: color }]
    ]),
    ['DiagnosticUnnecessary', { fg: c.muted }],
    ['LspReferenceText', { bg: c.word }],
    ['LspReferenceRead', { bg: c.word }],
    ['LspReferenceWrite', { bg: c.word }],
    ['LspInlayHint', { fg: c.muted, bg: c.line }],
    ['LspSignatureActiveParameter', { bold: true, underline: true }],

    // telescope.nvim
    ['TelescopeNormal', link('NormalFloat')],
    ['TelescopeBorder', link('FloatBorder')],
    ['TelescopeTitle', link('FloatTitle')],
    ['TelescopeSelection', { fg: c.fg, bg: c.primarySoft }],
    ['TelescopeSelectionCaret', { fg: c.primary, bg: c.primarySoft }],
    ['TelescopeMatching', { fg: c.primary, bold: true }],
    ['TelescopePromptPrefix', { fg: c.primary }],

    // gitsigns.nvim
    ['GitSignsAdd', { fg: c.ok }],
    ['GitSignsChange', { fg: c.warning }],
    ['GitSignsDelete', { fg: c.error }],
    ['GitSignsCurrentLineBlame', { fg: c.dim, italic: true }],

    // nvim-tree.lua
    ['NvimTreeNormal', { fg: c.fg, bg: c.bar }],
    ['NvimTreeWinSeparator', { fg: c.border, bg: c.bar }],
    ['NvimTreeRootFolder', { fg: c.primary, bold: true }],
    ['NvimTreeFolderName', { fg: s.function }],
    ['NvimTreeOpenedFolderName', { fg: s.function, bold: true }],
    ['NvimTreeFolderIcon', { fg: c.muted }],
    ['NvimTreeIndentMarker', { fg: c.faint }],
    ['NvimTreeSpecialFile', { fg: s.link, underline: true }],
    ['NvimTreeGitDirty', { fg: c.warning }],
    ['NvimTreeGitNew', { fg: c.ok }],
    ['NvimTreeGitDeleted', { fg: c.error }],
    ['NvimTreeGitIgnored', { fg: c.dim }]
  ]
}

/** colors/<slug>.lua: a Neovim colorscheme. */
export function nvimColorscheme(theme) {
  const lua = (spec) =>
    '{ ' + Object.entries(spec).map(([k, v]) => `${k} = ${typeof v === 'string' ? `'${v}'` : v}`).join(', ') + ' }'
  return (
    `-- ${NAMES[theme]}: Vietnam UI (vui) colorscheme for Neovim 0.9 or later.\n` +
    '-- Generated by scripts/build-themes.mjs from the design tokens; do not edit.\n' +
    "vim.cmd('highlight clear')\n" +
    "if vim.fn.exists('syntax_on') == 1 then vim.cmd('syntax reset') end\n" +
    'vim.o.termguicolors = true\n' +
    `vim.o.background = '${theme}'\n` +
    `vim.g.colors_name = '${SLUGS[theme]}'\n\n` +
    'local hl = vim.api.nvim_set_hl\n' +
    nvimHighlights(theme).map(([group, spec]) => `hl(0, '${group}', ${lua(spec)})`).join('\n') +
    '\n\n' +
    all16(palette(theme)).map((color, i) => `vim.g.terminal_color_${i} = '${color}'`).join('\n') +
    '\n'
  )
}

/** Helix scopes: { scope: { fg, bg, modifiers, underline } }. */
export function helixScopes(theme) {
  const c = editorColors(theme)
  const s = syntax(theme)
  const fg = (color, modifiers) => (modifiers ? { fg: color, modifiers } : { fg: color })
  const curl = (color) => ({ underline: { color, style: 'curl' } })
  return {
    attribute: fg(s.attribute),
    type: fg(s.type),
    constructor: fg(s.type),
    constant: fg(s.constant),
    'constant.numeric': fg(s.number),
    'constant.character.escape': fg(s.escape),
    string: fg(s.string),
    'string.regexp': fg(s.regexp),
    'string.special': fg(s.escape),
    'string.special.symbol': fg(s.constant),
    comment: fg(s.comment, ['italic']),
    variable: fg(s.variable),
    'variable.builtin': fg(s.constant),
    'variable.other.member': fg(s.property),
    label: fg(s.function),
    punctuation: fg(s.punctuation),
    'punctuation.special': fg(s.escape),
    keyword: fg(s.keyword),
    operator: fg(s.operator),
    function: fg(s.function),
    tag: fg(s.tag),
    namespace: fg(s.type),
    special: fg(s.escape),
    'markup.heading': fg(s.heading, ['bold']),
    'markup.list': fg(s.keyword),
    'markup.bold': { modifiers: ['bold'] },
    'markup.italic': { modifiers: ['italic'] },
    'markup.link.url': { fg: s.link, underline: { style: 'line' } },
    'markup.link.text': fg(s.link),
    'markup.quote': fg(s.comment, ['italic']),
    'markup.raw': fg(s.string),
    'diff.plus': fg(s.inserted),
    'diff.minus': fg(s.deleted),
    'diff.delta': fg(s.changed),

    'ui.background': { bg: c.bg },
    'ui.text': fg(c.fg),
    'ui.text.focus': fg(c.primary, ['bold']),
    'ui.text.inactive': fg(c.muted),
    'ui.text.directory': fg(s.function),
    'ui.cursor': { fg: c.primaryOn, bg: c.primary },
    'ui.cursor.match': { bg: c.search, modifiers: ['bold'] },
    'ui.selection': { bg: c.selection },
    'ui.cursorline.primary': { bg: c.line },
    'ui.cursorcolumn.primary': { bg: c.line },
    'ui.linenr': fg(c.dim),
    'ui.linenr.selected': fg(c.primary, ['bold']),
    'ui.gutter': { bg: c.bg },
    'ui.statusline': { fg: c.fg, bg: c.bar },
    'ui.statusline.inactive': { fg: c.muted, bg: c.bar },
    // The seal: the mode in cinnabar
    'ui.statusline.normal': { fg: c.primaryOn, bg: c.primary, modifiers: ['bold'] },
    'ui.statusline.insert': { fg: c.bg, bg: c.ok, modifiers: ['bold'] },
    'ui.statusline.select': { fg: c.bg, bg: c.warning, modifiers: ['bold'] },
    'ui.bufferline': { fg: c.muted, bg: c.bar },
    'ui.bufferline.active': { fg: c.fg, bg: c.bg, modifiers: ['bold'] },
    'ui.popup': { fg: c.fg, bg: c.bar },
    'ui.popup.info': { fg: c.fg, bg: c.bar },
    'ui.help': { fg: c.fg, bg: c.bar },
    'ui.window': fg(c.border),
    'ui.menu': { fg: c.fg, bg: c.bar },
    'ui.menu.selected': { fg: c.fg, bg: c.primarySoft },
    'ui.menu.scroll': { fg: c.faint, bg: c.deep },
    'ui.highlight': { bg: c.line },
    'ui.virtual': fg(c.faint),
    'ui.virtual.ruler': { bg: c.line },
    'ui.virtual.inlay-hint': { fg: c.muted, bg: c.line },
    'ui.virtual.jump-label': fg(c.primary, ['bold']),

    error: fg(c.error),
    warning: fg(c.warning),
    info: fg(c.info),
    hint: fg(c.muted),
    'diagnostic.error': curl(c.error),
    'diagnostic.warning': curl(c.warning),
    'diagnostic.info': curl(c.info),
    'diagnostic.hint': curl(c.muted),
    'diagnostic.unnecessary': { modifiers: ['dim'] }
  }
}

/** <slug>.toml: a Helix theme. */
export function helixTheme(theme) {
  const toml = (v) =>
    typeof v === 'string'
      ? `"${v}"`
      : Array.isArray(v)
        ? `[${v.map(toml).join(', ')}]`
        : '{ ' + Object.entries(v).map(([k, x]) => `${k} = ${toml(x)}`).join(', ') + ' }'
  return (
    `# ${NAMES[theme]}: Vietnam UI (vui) theme for Helix.\n` +
    '# Generated by scripts/build-themes.mjs from the design tokens; do not edit.\n' +
    Object.entries(helixScopes(theme)).map(([scope, spec]) => `"${scope}" = ${toml(spec)}`).join('\n') +
    '\n'
  )
}

/** tmux options: [option, { fg, bg, bold }] for styles, [option, colour] for colours. */
export function tmuxOptions(theme) {
  const c = editorColors(theme)
  return [
    ['status-style', { fg: c.fg, bg: c.bar }],
    // The seal: the session name in cinnabar
    ['status-left-style', { fg: c.primaryOn, bg: c.primary, bold: true }],
    ['status-right-style', { fg: c.muted, bg: c.bar }],
    ['window-status-style', { fg: c.muted, bg: c.bar }],
    ['window-status-current-style', { fg: c.primary, bg: c.bar, bold: true }],
    ['window-status-activity-style', { fg: c.warning, bg: c.bar }],
    ['window-status-bell-style', { fg: c.error, bg: c.bar, bold: true }],
    ['pane-border-style', { fg: c.border }],
    ['pane-active-border-style', { fg: c.primary }],
    ['message-style', { fg: c.primaryOn, bg: c.primary }],
    ['message-command-style', { fg: c.fg, bg: c.bar }],
    ['mode-style', { fg: c.fg, bg: c.selection }],
    ['copy-mode-match-style', { fg: c.fg, bg: c.search }],
    ['copy-mode-current-match-style', { fg: c.goldOn, bg: c.gold, bold: true }],
    ['display-panes-colour', c.border],
    ['display-panes-active-colour', c.primary],
    ['clock-mode-colour', c.primary]
  ]
}

/** <slug>.conf: a tmux theme (tmux 3.2 or later), loaded with source-file. */
export function tmuxTheme(theme) {
  const style = (v) => (typeof v === 'string' ? v : [`fg=${v.fg}`, v.bg && `bg=${v.bg}`, v.bold && 'bold'].filter(Boolean).join(','))
  return (
    `# ${NAMES[theme]}: Vietnam UI (vui) theme for tmux 3.2 or later.\n` +
    '# Generated by scripts/build-themes.mjs from the design tokens; do not edit.\n' +
    tmuxOptions(theme).map(([option, value]) => `set -g ${option} "${style(value)}"`).join('\n') +
    '\nset -g status-left " #S "\n'
  )
}
