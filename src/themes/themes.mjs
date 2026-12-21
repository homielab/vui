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
// chàm, types in ngọc bích, comments in muted ink. Every colour reaches 7:1 on
// the editor and on the current line (comments 5.5:1), and 4.5:1 on a selection
// (tests/unit/themes.test.mjs). Properties sit one step from functions so the
// two differ.
export function syntax(theme) {
  const t = (n) => tok(theme, n)
  const light = theme === 'light'
  const s = (lightStep, darkStep, hue) => t(`${hue}-${light ? lightStep : darkStep}`)
  return {
    comment: light ? t('ngoc-700') : t('then-300'),
    keyword: s(700, 200, 'son'),
    storage: s(700, 200, 'son'),
    string: s(800, 300, 'lua'),
    number: s(800, 300, 'vang'),
    constant: s(800, 300, 'vang'),
    function: s(800, 300, 'cham'),
    type: s(800, 300, 'bich'),
    tag: s(700, 200, 'son'),
    attribute: s(800, 300, 'vang'),
    property: s(700, 200, 'cham'),
    regexp: s(800, 300, 'sen'),
    escape: s(800, 300, 'sen'),
    operator: light ? t('ngoc-800') : t('then-200'),
    punctuation: light ? t('ngoc-800') : t('then-200'),
    variable: t('text-default'),
    heading: s(700, 200, 'son'),
    link: s(800, 300, 'cham'),
    inserted: s(800, 300, 'lua'),
    changed: s(800, 300, 'vang'),
    deleted: t('danger-default'),
    invalid: t('danger-default')
  }
}

// ── VS Code ───────────────────────────────────────────────────────────────
export function vscodeTheme(theme) {
  const t = (n) => tok(theme, n)
  const p = palette(theme)
  const s = syntax(theme)
  const light = theme === 'light'
  const chrome = t('bg-canvas')
  // Men Ngọc lifts the editor onto the raised surface; Sơn Mài keeps it as dark
  // as the chrome, so text has the most contrast, and borders part the regions.
  const editorBg = light ? t('bg-raised') : chrome
  const deep = t('bg-sunken')
  // What sits on the dark editor (current line, hovered tab) is lit, not sunk.
  const lineBg = light ? alpha(deep, 0.6) : t('bg-raised')

  // Floating widgets share the dark editor's colour: a strong outline parts them.
  const widgetBorder = light ? t('border-default') : t('border-strong')
  // Borders between editor, sidebar, panel and tab groups: 2:1 in Sơn Mài,
  // where they are all that parts regions of one colour.
  const regionBorder = light ? t('border-default') : t('then-600')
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
    'inputValidation.errorBackground': t('danger-soft'),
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

    'gitDecoration.addedResourceForeground': t('success-default'),
    'gitDecoration.untrackedResourceForeground': t('success-default'),
    'gitDecoration.modifiedResourceForeground': t('accent-default'),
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
  const t = (n) => tok(theme, n)
  const p = palette(theme)
  const s = syntax(theme)
  const light = theme === 'light'
  const chrome = t('bg-canvas')
  // Men Ngọc lifts the editor onto the raised surface; Sơn Mài keeps it as dark
  // as the chrome, so text has the most contrast, and borders part the regions.
  const editorBg = light ? t('bg-raised') : chrome
  const deep = t('bg-sunken')
  // What sits on the dark editor (current line, hovered tab) is lit, not sunk.
  const lineBg = light ? alpha(deep, 0.6) : t('bg-raised')
  // Guides are decoration; line numbers and ignored files are text: 4.5:1.
  const faint = light ? t('ngoc-500') : t('then-500')
  const dim = light ? t('ngoc-600') : t('then-400')
  const regionBorder = light ? t('border-default') : t('then-600')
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
  }
}

