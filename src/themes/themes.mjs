// Editor and terminal themes of Vietnam UI, computed from the built tokens.
// Pure functions: call useTokens(tokens) with dist/tokens.json first.
//
// Syntax: keywords in đỏ son, strings in lúa, numbers in vàng, functions in
// chàm, types in ngọc bích. ANSI: normal colours stay readable (4.5:1) on
// the background; in the light theme terminal "white" is a mid grey.
//
// Two pairs: Men Ngọc and Sơn Mài ('light', 'dark'), and Đầm Sen, from the
// UI theme ('lotus-light', 'lotus-dark'): lotus leaf and young green rice for the
// interface; petal pink for keywords, the cursor and the selection; đỏ son only
// for errors.
export const NAMES = {
  light: 'Vietnam UI Men Ngọc',
  dark: 'Vietnam UI Sơn Mài',
  'lotus-light': 'Vietnam UI Đầm Sen Sớm Mai',
  'lotus-dark': 'Vietnam UI Đầm Sen Rạng Đông'
}
export const SLUGS = { light: 'vui-men-ngoc', dark: 'vui-son-mai', 'lotus-light': 'vui-dam-sen-som-mai', 'lotus-dark': 'vui-dam-sen-rang-dong' }
export const THEMES = Object.keys(NAMES)
const PAIRS = [['light', 'dark'], ['lotus-light', 'lotus-dark']]
/** 'light' or 'dark': what the editor calls the theme. */
export const modeOf = (theme) => (theme.endsWith('light') ? 'light' : 'dark')
const isLotus = (theme) => theme.startsWith('lotus')

/** Token value by short name: 'son-600' (primitive) or 'bg-canvas' (semantic). */
let themes = null
/** Give the module the built tokens (dist/tokens.json, dist/themes/dam-sen/tokens.json) before using it. */
export function useTokens(tokens, lotus) {
  themes = { ...tokens.themes, 'lotus-light': lotus.themes.light, 'lotus-dark': lotus.themes.dark }
}
const tok = (theme, name) => {
  const value = themes?.[theme]?.[`vui-color-${name}`]
  if (!value) throw new Error(`unknown token ${name}`)
  return value
}
// Token values for the editor and terminal themes.
// Sơn Mài's editor is darker and nearer neutral than the UI's canvas: black
// lacquer with a faint warmth, not red-brown (the sunken surface with half of
// its red taken out). Its surfaces and borders are the ink mixed into that
// ground, so they stay neutral too.
// Surfaces, borders and cinnabar start from the primitive scales, not the UI's
// semantic tokens, so retuning the UI leaves the editor themes as they are.
const editorTok = (theme) => {
  if (isLotus(theme)) return lotusTok(theme)
  // The seal: cursor, active tab and selection in the primary colour
  const shared = { mark: tok(theme, 'primary-default'), 'mark-on': tok(theme, 'primary-on'), selection: tok(theme, 'primary-default') }
  // Men Ngọc's editor is nearly white with a breath of celadon: more room for
  // vivid syntax colours at 7:1, and a clear step up from the sidebar.
  if (theme === 'light') {
    const light = {
      'bg-canvas': tok(theme, 'ngoc-100'),
      'bg-raised': mix('#ffffff', 0.8, tok(theme, 'ngoc-50')),
      'bg-sunken': tok(theme, 'ngoc-200'),
      'border-default': tok(theme, 'ngoc-300'),
      'border-region': tok(theme, 'ngoc-400'),
      // Status colours as vivid as the code; errors in red, not brick, so
      // they never pass for a warning.
      'danger-default': VIVID.son,
      'success-default': VIVID.lua,
      'accent-default': VIVID.vang,
      'info-default': VIVID.cham,
      'highlight-default': VIVID.sen,
      ...shared,
      // Line numbers, ignored files; guides
      dim: tok(theme, 'ngoc-600'),
      faint: tok(theme, 'ngoc-500'),
      'primary-text': tok(theme, 'primary-default'),
      'selection-fill': tok(theme, 'son-100')
    }
    return (n) => light[n] ?? tok(theme, n)
  }
  const ground = mix(tok(theme, 'then-950'), 0.5, '#0c0c0c')
  const ink = tok(theme, 'text-default')
  const over = {
    'bg-canvas': ground,
    'bg-raised': mix(ink, 0.07, ground),
    'bg-sunken': mix('#000000', 0.4, ground),
    'border-default': mix(ink, 0.16, ground),
    'border-strong': mix(ink, 0.42, ground),
    // Borders between editor, sidebar, panel and tab groups: 2:1
    'border-region': mix(ink, 0.27, ground),
    'primary-default': tok(theme, 'son-400'),
    'primary-hover': tok(theme, 'son-300'),
    // Errors in red: brick reads as a warning next to gold
    'danger-default': SON_DARK(theme),
    // The selected row: son-900 sinks into the black ground
    'primary-soft': mix(tok(theme, 'son-800'), 0.75, ground),
    mark: tok(theme, 'son-400'),
    selection: tok(theme, 'son-400'),
    'mark-on': tok(theme, 'primary-on'),
    dim: tok(theme, 'then-400'),
    faint: tok(theme, 'then-500'),
    // son-400 as small text is under 4.5:1 on a selected row
    'primary-text': SON_DARK(theme),
    'selection-fill': tok(theme, 'son-900')
  }
  return (n) => over[n] ?? tok(theme, n)
}
// Đầm Sen. The interface is the leaf, the petal marks where you are: cursor, active
// tab, selection.
const lotusTok = (theme) => {
  const t = (n) => tok(theme, n)
  if (theme === 'lotus-light') {
    const chrome = mix(t('bg-sunken'), 0.7, t('bg-canvas'))
    const light = {
      'bg-canvas': chrome,
      'bg-sunken': mix(t('border-default'), 0.12, t('bg-sunken')),
      'border-default': mix(t('border-default'), 0.6, chrome),
      'border-region': t('border-default'),
      'danger-default': VIVID.son,
      'success-default': VIVID.lua,
      'accent-default': VIVID.vang,
      'info-default': VIVID.cham,
      'highlight-default': VIVID.hong,
      mark: VIVID.hong,
      selection: VIVID.hong,
      'mark-on': '#ffffff',
      dim: mix(t('ngoc-700'), 0.3, t('ngoc-600')),
      faint: t('ngoc-500'),
      'primary-text': t('primary-default'),
      'primary-soft': mix(t('primary-default'), 0.1, chrome),
      'selection-fill': t('highlight-soft')
    }
    return (n) => light[n] ?? t(n)
  }
  // The pond before sunrise: darker than the UI's canvas, still green
  const ground = mix(t('bg-sunken'), 0.6, '#070908')
  const ink = t('text-default')
  const dark = {
    'bg-canvas': ground,
    'bg-raised': mix(ink, 0.07, ground),
    'bg-sunken': mix('#000000', 0.4, ground),
    'border-default': mix(ink, 0.16, ground),
    'border-strong': mix(ink, 0.42, ground),
    'border-region': mix(ink, 0.27, ground),
    'danger-default': SON_DARK(theme),
    // Rice green, away from the gold of warnings
    'success-default': t('lua-300'),
    'primary-soft': mix(t('primary-soft'), 0.6, ground),
    mark: PETAL_DARK(theme),
    // A stronger pink: the pale petal over this ground turns grey
    selection: '#d8437f',
    'mark-on': ground,
    dim: mix(ink, 0.62, ground),
    faint: mix(ink, 0.36, ground),
    'primary-text': t('primary-default'),
    'selection-fill': t('highlight-soft')
  }
  return (n) => dark[n] ?? t(n)
}
// Men Ngọc's syntax colours. At 7:1 on a light ground every colour is dark, so
// kinds of code only tell apart by hue and chroma, and the 700 / 800 steps are
// too muted for that: these are the same hues near the most vivid sRGB allows.
const VIVID = {
  son: '#a3000e', lua: '#1f5a00', vang: '#694800', cham: '#0048a8',
  bich: '#00565c', tim: '#7a12b0', gach: '#6b2400', sen: '#92005c',
  // Đầm Sen's petal: pinker than cinnabar, redder than the violet of properties
  hong: '#9c0049'
}
// Sơn Mài: son-300 is 6.3:1 on the current line and son-200 reads as pink;
// between them, a red that still reaches 7:1.
const SON_DARK = (theme) => mix(tok(theme, 'son-200'), isLotus(theme) ? 0.6 : 0.45, tok(theme, 'son-300'))
// Đầm Sen Rạng Đông: sen-300 lifted to 7:1 on the current line
const PETAL_DARK = (theme) => mix(tok(theme, 'sen-200'), 0.2, tok(theme, 'sen-300'))
// Share of the mark (đỏ son, or the petal in Đầm Sen) in the selection fill.
const SELECTION = { light: 0.26, dark: 0.32, 'lotus-light': 0.21, 'lotus-dark': 0.36 }
const alpha = (hex, a) => hex + Math.round(a * 255).toString(16).padStart(2, '0')

// ── Palettes ──────────────────────────────────────────────────────────────
// ANSI colours: normal ones stay readable on the background (4.5:1 in the
// light theme, where terminal "white" is a mid grey, as in most light themes).
export function palette(theme) {
  const t = editorTok(theme)
  const light = modeOf(theme) === 'light'
  const lotus = isLotus(theme)
  return {
    // The editors' background, so Neovim or Helix in a terminal shows no seam
    background: light ? t('bg-raised') : t('bg-canvas'),
    foreground: t('text-default'),
    cursor: t('mark'),
    cursorText: t('mark-on'),
    selectionBackground: t('selection-fill'),
    selectionForeground: t('text-default'),
    // Around the grid: tab bar, splits, links, search. Each terminal takes the
    // ones it has a setting for.
    muted: t('text-muted'),
    bar: light ? t('bg-canvas') : t('bg-raised'),
    border: t('border-region'),
    link: light ? VIVID.cham : t('cham-300'),
    match: light ? t('vang-100') : t('vang-800'),
    focusedMatch: t('gold'),
    focusedMatchText: light ? t('text-default') : t('bg-canvas'),
    ansi: light
      ? {
          // Vivid for the same reason as the syntax colours; bright ones are the
          // darker, stronger step (7:1), since bold text uses them.
          black: t('ngoc-900'), red: '#b3141f', green: '#2a6b00', yellow: '#7d5500',
          blue: '#0b56b5', magenta: '#a3206c', cyan: '#00666c', white: t('ngoc-600'),
          brightBlack: t('ngoc-700'), brightRed: VIVID.son, brightGreen: VIVID.lua,
          brightYellow: VIVID.vang, brightBlue: VIVID.cham, brightMagenta: VIVID.sen,
          brightCyan: VIVID.bich, brightWhite: t('ngoc-800')
        }
      : {
          black: lotus ? t('bg-fill') : t('then-800'), red: t('son-400'), green: t('lua-300'), yellow: t('vang-300'),
          blue: t('cham-300'), magenta: t('sen-300'), cyan: t('bich-300'), white: lotus ? t('text-muted') : t('then-200'),
          brightBlack: t('dim'), brightRed: t('son-300'), brightGreen: t('lua-200'),
          brightYellow: t('vang-200'), brightBlue: t('cham-200'), brightMagenta: t('sen-200'),
          brightCyan: t('bich-200'), brightWhite: lotus ? t('text-default') : t('then-50')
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
  const light = modeOf(theme) === 'light'
  const s = (darkStep, hue) => (light ? VIVID[hue] : t(`${hue}-${darkStep}`))
  const red = light ? VIVID.son : SON_DARK(theme)
  // Đầm Sen: the petal, so red is left for errors
  const keyword = isLotus(theme) ? (light ? VIVID.hong : PETAL_DARK(theme)) : red
  return {
    // Sơn Mài: a neutral grey of the ink on the editor's ground, not beige
    comment: light ? mix(t('ngoc-600'), 0.4, t('ngoc-700')) : mix(t('text-default'), isLotus(theme) ? 0.68 : 0.65, editorTok(theme)('bg-canvas')),
    keyword,
    storage: keyword,
    string: s(300, 'lua'),
    number: s(300, 'vang'),
    constant: s(300, 'vang'),
    function: s(300, 'cham'),
    type: s(300, 'bich'),
    tag: keyword,
    attribute: s(300, 'vang'),
    property: light ? VIVID.tim : mix(t(isLotus(theme) ? 'sen-200' : 'sen-300'), 0.5, t('cham-300')),
    regexp: s(200, 'gach'),
    escape: s(200, 'gach'),
    operator: light ? t('ngoc-800') : t('ngoc-300'),
    punctuation: light ? t('ngoc-800') : t('ngoc-300'),
    variable: t('text-default'),
    heading: keyword,
    link: s(300, 'cham'),
    inserted: s(300, 'lua'),
    changed: s(300, 'vang'),
    deleted: red,
    invalid: red
  }
}

// The parts of VS Code beyond the editor and its frame: debugging, tests, merges,
// source control, charts, chat, notebooks, settings. Left out, each falls back
// to VS Code's own blue, orange and grey. Check against the installed VS Code
// with scripts/tools/vscode-colors.mjs.
function vscodeDetails(theme) {
  const t = editorTok(theme)
  const s = syntax(theme)
  const light = modeOf(theme) === 'light'
  const chrome = t('bg-canvas')
  const editorBg = light ? t('bg-raised') : chrome
  const ink = t('text-default')
  const muted = t('text-muted')
  const dim = t('dim')
  const primary = t('primary-default')
  const onPrimary = t('primary-on')
  const [error, warning, info, ok, gold] = ['danger', 'accent', 'info', 'success'].map((n) => t(`${n}-default`)).concat(t('gold'))
  const purple = s.property
  const shadow = light ? '#1e211b33' : '#000000aa'
  const rail = t('border-default')
  // Text on a filled badge
  const on = (color) => (color === primary ? onPrimary : light ? '#ffffff' : chrome)
  const all = (value, ...keys) => Object.fromEntries(keys.map((k) => [k, value]))
  return {
    // Text
    ...all(ink, 'strongForeground', 'dropdown.foreground', 'checkbox.foreground', 'menu.foreground', 'settings.headerForeground', 'walkthrough.stepTitle.foreground', 'keybindingLabel.foreground', 'peekViewTitleLabel.foreground', 'peekViewResult.fileForeground', 'peekViewResult.selectionForeground', 'activityBarTop.foreground', 'activityBarTop.activeBorder', 'list.hoverForeground', 'list.inactiveSelectionForeground', 'list.activeSelectionIconForeground', 'tab.hoverForeground', 'inputOption.activeForeground', 'notificationCenterHeader.foreground', 'panelSectionHeader.foreground'),
    ...all(muted, 'peekViewResult.lineForeground', 'peekViewTitleDescription.foreground', 'activityBarTop.inactiveForeground', 'editorHint.foreground', 'editor.inlineValuesForeground', 'editor.foldPlaceholderForeground', 'extensionIcon.privateForeground', 'testing.iconSkipped', 'testing.iconUnset', 'debugIcon.breakpointDisabledForeground', 'debugIcon.breakpointUnverifiedForeground'),
    ...all(dim, 'disabledForeground', 'list.deemphasizedForeground', 'editorCodeLens.foreground', 'editorGhostText.foreground', 'terminal.initialHintForeground', 'chat.checkpointSeparator'),
    'activityBarTop.activeBorder': t('mark'),
    'editorActiveLineNumber.foreground': primary,
    'agentSessionNeedsInput.foreground': warning,

    // Lines and shadows
    ...all(rail, 'tree.indentGuidesStroke', 'tree.tableColumnsBorder', 'textSeparator.foreground', 'welcomePage.tileBorder', 'pickerGroup.border', 'chat.requestBorder', 'simpleFindWidget.sashBorder', 'notebook.cellToolbarSeparator', 'chart.guide', 'keybindingLabel.border', 'keybindingLabel.bottomBorder', 'menu.border', 'panelSectionHeader.border', 'radio.inactiveBorder', 'panelInput.border', 'multiDiffEditor.border'),
    'chart.axis': t('border-strong'),
    'chart.line': info,
    'scrollbar.shadow': shadow,
    'diffEditor.unchangedRegionShadow': shadow,

    // Hover, press, drag and drop
    ...all(alpha(ink, 0.09), 'toolbar.hoverBackground', 'inputOption.hoverBackground', 'commandCenter.activeBackground', 'notebook.cellStatusBarItemHoverBackground', 'statusBarItem.compactHoverBackground'),
    ...all(alpha(ink, 0.05), 'commandCenter.background', 'keybindingLabel.background', 'panelSectionHeader.background', 'quickInputTitle.background', 'diffEditor.unchangedCodeBackground', 'notebook.symbolHighlightBackground', 'textPreformat.background'),
    ...all(alpha(ink, 0.16), 'toolbar.activeBackground', 'statusBarItem.activeBackground'),
    ...all(alpha(primary, 0.16), 'editorGroup.dropBackground', 'list.dropBackground'),
    'activityBarTop.dropBorder': primary,
    ...all(t('bg-raised'), 'editorStickyScrollHover.background', 'terminalStickyScrollHover.background', 'multiDiffEditor.headerBackground'),
    ...all(t('bg-sunken'), 'textBlockQuote.background', 'walkThrough.embeddedEditorBackground', 'chat.avatarBackground'),
    'textBlockQuote.border': primary,
    'debugToolBar.background': chrome,
    'listFilterWidget.outline': primary,
    'listFilterWidget.noMatchesOutline': error,

    // Status: error, warning, info
    ...all(error, 'activityErrorBadge.background', 'statusBarItem.offlineBackground', 'statusBarItem.errorBackground', 'terminalCommandDecoration.errorBackground', 'editorOverviewRuler.errorForeground', 'minimap.errorHighlight', 'editorBracketHighlight.unexpectedBracket.foreground', 'debugExceptionWidget.border', 'testing.iconFailed', 'testing.iconErrored'),
    ...all(on(error), 'activityErrorBadge.foreground', 'statusBarItem.errorForeground', 'statusBarItem.offlineForeground'),
    ...all(warning, 'activityWarningBadge.background', 'statusBarItem.warningBackground', 'inputValidation.warningBorder', 'list.invalidItemForeground', 'chat.mcpCompatibilityWarningForeground', 'chat.editedFileForeground', 'tab.activeModifiedBorder', 'settings.modifiedItemIndicator', 'testing.iconQueued'),
    ...all(on(warning), 'activityWarningBadge.foreground', 'statusBarItem.warningForeground'),
    'inputValidation.infoBorder': info,
    'inputValidation.infoBackground': t(light ? 'cham-100' : 'cham-900'),
    'inputValidation.warningBackground': t(light ? 'vang-100' : 'vang-900'),
    'debugExceptionWidget.background': t(light ? 'son-100' : 'son-900'),
    'debugView.exceptionLabelBackground': error,
    'debugView.exceptionLabelForeground': on(error),
    'debugView.stateLabelBackground': alpha(ink, 0.12),
    'debugView.stateLabelForeground': ink,
    'debugView.valueChangedHighlight': alpha(info, 0.4),
    'statusBarItem.prominentBackground': alpha(ink, 0.1),
    'statusBarItem.prominentForeground': ink,
    'profileBadge.background': primary,
    'profileBadge.foreground': onPrimary,
    ...Object.fromEntries([['Error', error], ['Warning', warning], ['Info', info]].map(([n, c]) => [`editorMarkerNavigation${n}.background`, c])),
    'editorLightBulb.foreground': warning,
    'editorLightBulbAutoFix.foreground': info,
    'editorLink.activeForeground': info,
    'editorHoverWidget.linkForeground': info,
    // Unused code fades, but stays readable
    'editorUnnecessaryCode.opacity': '#000000aa',

    // Editing
    'editor.linkedEditingBackground': alpha(primary, 0.16),
    'editor.compositionBorder': ink,
    'inlineEdit.gutterIndicator.background': alpha(ink, 0.09),
    'editor.inlineValuesBackground': alpha(gold, 0.14),
    'editor.snippetTabstopHighlightBackground': alpha(ink, 0.12),
    'editor.snippetFinalTabstopHighlightBorder': t('border-strong'),
    'editorSuggestWidget.focusHighlightForeground': t('primary-text'),
    'peekViewEditor.matchHighlightBackground': alpha(gold, 0.3),
    'peekViewResult.matchHighlightBackground': alpha(gold, 0.3),
    'peekViewResult.selectionBackground': t('primary-soft'),
    'editorOverviewRuler.findMatchForeground': alpha(gold, 0.8),
    'editorOverviewRuler.rangeHighlightForeground': alpha(gold, 0.5),
    ...all(alpha(info, 0.5), 'editorOverviewRuler.selectionHighlightForeground', 'editorOverviewRuler.wordHighlightForeground', 'editorOverviewRuler.wordHighlightStrongForeground'),
    'editorOverviewRuler.bracketMatchForeground': gold,
    'terminalOverviewRuler.cursorForeground': alpha(primary, 0.7),
    'terminalCommandDecoration.defaultBackground': t('border-strong'),
    'terminalCommandDecoration.successBackground': ok,

    // Diffs and merges: yours in lúa, theirs in chàm, the base in grey
    'diffEditor.insertedLineBackground': alpha(ok, 0.08),
    'diffEditor.removedLineBackground': alpha(error, 0.08),
    'diffEditor.diagonalFill': alpha(ink, 0.14),
    'diffEditor.move.border': alpha(info, 0.5),
    'diffEditor.moveActive.border': info,
    'merge.currentHeaderBackground': alpha(ok, 0.34),
    'merge.currentContentBackground': alpha(ok, 0.12),
    'merge.incomingHeaderBackground': alpha(info, 0.34),
    'merge.incomingContentBackground': alpha(info, 0.12),
    'merge.commonHeaderBackground': alpha(ink, 0.24),
    'merge.commonContentBackground': alpha(ink, 0.08),
    'mergeEditor.change.background': alpha(ok, 0.12),
    'mergeEditor.change.word.background': alpha(ok, 0.24),
    'mergeEditor.changeBase.background': alpha(error, 0.12),
    'mergeEditor.changeBase.word.background': alpha(error, 0.24),
    'mergeEditor.conflictingLines.background': alpha(gold, 0.18),
    'mergeEditor.conflict.unhandledFocused.border': warning,
    'mergeEditor.conflict.unhandledUnfocused.border': alpha(warning, 0.5),
    'mergeEditor.conflict.unhandled.minimapOverViewRuler': warning,
    'mergeEditor.conflict.handledFocused.border': t('border-strong'),
    'mergeEditor.conflict.handledUnfocused.border': alpha(t('border-strong'), 0.5),
    'mergeEditor.conflict.handled.minimapOverViewRuler': t('border-strong'),

    // Debugging and tests: the seal is the breakpoint, gold the line it stopped at
    'debugIcon.breakpointForeground': primary,
    ...all(gold, 'debugIcon.breakpointCurrentStackframeForeground', 'extensionIcon.starForeground', 'mcpIcon.starForeground'),
    ...all(ok, 'debugIcon.breakpointStackframeForeground', 'debugIcon.startForeground', 'debugIcon.restartForeground', 'testing.iconPassed', 'chat.linesAddedForeground', 'scmGraph.historyItemHoverAdditionsForeground', 'extensionIcon.preReleaseForeground'),
    ...all(error, 'debugIcon.stopForeground', 'debugIcon.disconnectForeground', 'debugTokenExpression.error', 'chat.linesRemovedForeground', 'scmGraph.historyItemHoverDeletionsForeground'),
    ...all(info, 'debugIcon.continueForeground', 'debugIcon.pauseForeground', 'debugIcon.stepBackForeground', 'debugIcon.stepIntoForeground', 'debugIcon.stepOutForeground', 'debugIcon.stepOverForeground'),
    'editor.stackFrameHighlightBackground': alpha(gold, 0.2),
    'editor.focusedStackFrameHighlightBackground': alpha(ok, 0.18),
    'debugTokenExpression.name': s.property,
    'debugTokenExpression.type': s.type,
    'debugTokenExpression.value': ink,
    'debugTokenExpression.string': s.string,
    'debugTokenExpression.number': s.number,
    'debugTokenExpression.boolean': s.constant,

    // Charts and the source control graph
    'charts.foreground': ink,
    'charts.lines': t('border-strong'),
    'charts.red': error,
    'charts.blue': info,
    'charts.yellow': warning,
    'charts.orange': s.regexp,
    'charts.green': ok,
    'charts.purple': purple,
    ...Object.fromEntries([ok, info, warning, purple, s.type].map((c, i) => [`scmGraph.foreground${i + 1}`, c])),
    'scmGraph.historyItemRefColor': info,
    'scmGraph.historyItemRemoteRefColor': purple,
    'scmGraph.historyItemBaseRefColor': warning,
    'scmGraph.historyItemHoverLabelForeground': on(info),

    // Symbols in the outline, breadcrumbs and suggestions: the colour they have in code
    ...all(s.type, ...['class', 'constructor', 'enumerator', 'interface', 'struct', 'module', 'namespace', 'package', 'typeParameter'].map((n) => `symbolIcon.${n}Foreground`)),
    ...all(s.function, 'symbolIcon.functionForeground', 'symbolIcon.methodForeground', 'symbolIcon.eventForeground'),
    ...all(s.property, 'symbolIcon.fieldForeground', 'symbolIcon.propertyForeground', 'symbolIcon.keyForeground'),
    ...all(s.constant, 'symbolIcon.constantForeground', 'symbolIcon.enumeratorMemberForeground', 'symbolIcon.numberForeground', 'symbolIcon.booleanForeground', 'symbolIcon.nullForeground', 'symbolIcon.unitForeground'),
    'symbolIcon.stringForeground': s.string,
    'symbolIcon.keywordForeground': s.keyword,
    'symbolIcon.operatorForeground': s.operator,
    'symbolIcon.variableForeground': ink,

    // Chat and agents
    'chat.slashCommandBackground': alpha(info, 0.14),
    'chat.slashCommandForeground': info,
    'chat.requestBackground': alpha(ink, 0.05),
    'chat.requestCodeBorder': rail,
    'chat.avatarForeground': ink,
    'chat.thinkingShimmer': ink,
    ...all(primary, 'chat.workingProgressStableIconForeground', 'chat.workingProgressInsidersIconForeground', 'chat.fusionBadgeGradientStart'),
    'chat.fusionBadgeGradientEnd': gold,
    'agentsCIBanner.border': warning,
    'agentsCIBanner.buttonBackground': primary,
    'agentsCIBanner.buttonHoverBackground': t('primary-hover'),
    'agentsCIBanner.buttonForeground': onPrimary,
    'agentsWindowGraphic.orange': primary,
    'extensionIcon.sponsorForeground': t('highlight-default'),
    'notebook.focusedCellBorder': primary,
    'notebook.selectedCellBackground': alpha(primary, 0.08),
    'notebook.cellBorderColor': rail,
    'notebook.cellEditorBackground': light ? alpha(t('bg-canvas'), 0.4) : t('bg-raised')
  }
}

// ── VS Code ───────────────────────────────────────────────────────────────
export function vscodeTheme(theme) {
  const t = editorTok(theme)
  const p = palette(theme)
  const s = syntax(theme)
  const light = modeOf(theme) === 'light'
  const chrome = t('bg-canvas')
  // Men Ngọc lifts the editor onto the raised surface; Sơn Mài keeps it as dark
  // as the chrome, so text has the most contrast, and borders part the regions.
  const editorBg = light ? t('bg-raised') : chrome
  const deep = t('bg-sunken')
  // What sits on the dark editor (current line, hovered tab) is lit, not sunk.
  const lineBg = light ? alpha(deep, 0.45) : t('bg-raised')

  // Floating widgets share the dark editor's colour: a strong outline parts them.
  const widgetBorder = t(light ? 'border-region' : 'border-strong')
  // Borders between editor, sidebar, panel and tab groups: 2:1 in Sơn Mài,
  // where they are all that parts regions of one colour.
  const regionBorder = t('border-region')
  // Line numbers and git-ignored files: quiet, still 4.5:1.
  const dim = t('dim')

  const colors = {
    ...vscodeDetails(theme),
    focusBorder: t('focus'),
    foreground: t('text-default'),
    descriptionForeground: t('text-muted'),
    errorForeground: t('danger-default'),
    'icon.foreground': t('text-muted'),
    'selection.background': alpha(t('mark'), 0.3),
    'textLink.foreground': t('info-default'),
    'textLink.activeForeground': t('primary-default'),

    'editor.background': editorBg,
    'editor.foreground': t('text-default'),
    'editorLineNumber.foreground': dim,
    'editorLineNumber.activeForeground': t('primary-default'),
    'editorCursor.foreground': t('mark'),
    // The selection is 1.5:1 against the editor and syntax colours stay 4.5:1
    // on it; match fills stay faint (tests/unit/themes.test.mjs) and find
    // matches stand out by their border.
    'editor.selectionBackground': alpha(t('selection'), SELECTION[theme]),
    'editor.inactiveSelectionBackground': alpha(t('selection'), SELECTION[theme] / 2),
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
    'editorIndentGuide.activeBackground1': t('faint'),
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
    'editorSuggestWidget.highlightForeground': t('primary-text'),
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
    'activityBar.activeBorder': t('mark'),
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
    'list.highlightForeground': t('primary-text'),
    'list.errorForeground': t('danger-default'),
    'list.warningForeground': t('accent-default'),

    // The seal: a stripe on the active tab, cinnabar (a petal in Đầm Sen)
    'tab.activeBackground': editorBg,
    'tab.activeForeground': t('text-default'),
    'tab.activeBorderTop': t('mark'),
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
    'panelTitle.activeBorder': t('mark'),
    'panelTitle.activeForeground': t('text-default'),
    'panelTitle.inactiveForeground': t('text-muted'),

    'button.background': t('primary-default'),
    'button.foreground': t('primary-on'),
    'button.hoverBackground': t('primary-hover'),
    'button.secondaryBackground': t('bg-sunken'),
    'button.secondaryForeground': t('text-default'),
    'badge.background': t('primary-soft'),
    'badge.foreground': t('primary-text'),
    'input.background': editorBg,
    'input.foreground': t('text-default'),
    'input.border': t('border-strong'),
    'input.placeholderForeground': t('text-muted'),
    'inputOption.activeBorder': t('focus'),
    'inputValidation.errorBorder': t('danger-default'),
    'inputValidation.errorBackground': light ? t('son-100') : t('son-900'),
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
    'diffEditor.insertedTextBackground': alpha(t('success-default'), 0.14),
    'diffEditor.removedTextBackground': alpha(t('danger-default'), 0.14),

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
    type: modeOf(theme),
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
// One theme family with every theme (schema v0.2.0). Same mapping as VS Code:
// editor on the raised surface in Men Ngọc and on the canvas, like the chrome,
// in Sơn Mài; a cinnabar accent.
function zedStyle(theme) {
  const t = editorTok(theme)
  const p = palette(theme)
  const s = syntax(theme)
  const light = modeOf(theme) === 'light'
  const chrome = t('bg-canvas')
  // Men Ngọc lifts the editor onto the raised surface; Sơn Mài keeps it as dark
  // as the chrome, so text has the most contrast, and borders part the regions.
  const editorBg = light ? t('bg-raised') : chrome
  const deep = t('bg-sunken')
  // What sits on the dark editor (current line, hovered tab) is lit, not sunk.
  const lineBg = light ? alpha(deep, 0.45) : t('bg-raised')
  // Guides are decoration; line numbers and ignored files are text: 4.5:1.
  const faint = t('faint')
  const dim = t('dim')
  const regionBorder = t('border-region')
  const clear = '#00000000'
  const status = (name, color) => ({
    [name]: color,
    [`${name}.background`]: alpha(color, 0.12),
    [`${name}.border`]: alpha(color, 0.4)
  })
  const hue = (lightStep, darkStep, name) => t(`${name}-${light ? lightStep : darkStep}`)
  const player = (color, fill = color) => ({
    cursor: color,
    background: color,
    selection: alpha(fill, SELECTION[theme])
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
    'editor.code_lens.foreground': dim,
    'editor.hover_line_number': t('text-default'),
    'editor.debugger_active_line.background': alpha(t('gold'), 0.2),
    'debugger.accent': t('primary-default'),
    'search.active_match_background': alpha(t('gold'), light ? 0.4 : 0.24),
    'element.selection_background': alpha(t('selection'), SELECTION[theme]),
    'drop_target.border': t('primary-default'),
    'panel.overlay_background': chrome,
    'panel.overlay_hover': light ? deep : t('bg-raised'),
    ...Object.fromEntries([['added', 'success'], ['deleted', 'danger']].flatMap(([k, n]) => [
      [`editor.diff_hunk.${k}.background`, alpha(t(`${n}-default`), 0.12)],
      [`editor.diff_hunk.${k}.hollow_background`, alpha(t(`${n}-default`), 0.05)],
      [`editor.diff_hunk.${k}.hollow_border`, alpha(t(`${n}-default`), 0.4)],
      [`version_control.word_${k}`, alpha(t(`${n}-default`), 0.24)]
    ])),
    'version_control.added': t('success-default'),
    'version_control.modified': t('accent-default'),
    'version_control.deleted': t('danger-default'),
    'version_control.renamed': t('info-default'),
    'version_control.conflict': t('highlight-default'),
    'version_control.ignored': dim,
    'version_control.conflict_marker.ours': alpha(t('success-default'), 0.12),
    'version_control.conflict_marker.theirs': alpha(t('info-default'), 0.12),
    // Vim and Helix modes: normal in cinnabar, like the seal
    ...Object.fromEntries(Object.entries({
      normal: t('primary-default'), helix_normal: t('primary-default'), insert: t('success-default'), replace: t('danger-default'),
      visual: t('accent-default'), visual_line: t('accent-default'), visual_block: t('accent-default'), helix_select: t('accent-default')
    }).flatMap(([mode, color]) => [
      [`vim.${mode}.background`, color],
      [`vim.${mode}.foreground`, color === t('primary-default') ? t('primary-on') : light ? '#ffffff' : chrome]
    ])),
    'vim.yank.background': alpha(t('gold'), 0.3),
    'vim.helix_jump_label.foreground': t('primary-default'),

    'scrollbar.thumb.active_background': alpha(t('border-strong'), 0.75),
    'minimap.thumb.background': alpha(t('border-strong'), 0.25),
    'minimap.thumb.hover_background': alpha(t('border-strong'), 0.4),
    'minimap.thumb.active_background': alpha(t('border-strong'), 0.55),
    'minimap.thumb.border': clear,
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

    // You first, in the colour of the cursor; collaborators in the other hues
    players: [
      player(t('mark'), t('selection')),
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
      class: style(s.type),
      comment: style(s.comment, { font_style: 'italic' }),
      'comment.doc': style(s.comment, { font_style: 'italic' }),
      constant: style(s.constant),
      'constant.builtin': style(s.constant),
      constructor: style(s.type),
      'diff.minus': style(s.deleted),
      'diff.plus': style(s.inserted),
      embedded: style(s.variable),
      emphasis: style(s.variable, { font_style: 'italic' }),
      'emphasis.strong': style(s.variable, { font_weight: 700 }),
      enum: style(s.type),
      function: style(s.function),
      'function.builtin': style(s.function),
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
      'punctuation.markup': style(s.punctuation),
      'punctuation.list_marker': style(s.keyword),
      'punctuation.special': style(s.escape),
      string: style(s.string),
      'string.escape': style(s.escape),
      'string.regex': style(s.regexp),
      'string.special': style(s.escape),
      'string.special.symbol': style(s.constant),
      tag: style(s.tag),
      'tag.doctype': style(s.keyword),
      'text.literal': style(s.string),
      title: style(s.heading, { font_weight: 700 }),
      type: style(s.type),
      'type.builtin': style(s.type),
      variable: style(s.variable),
      'variable.parameter': style(s.variable),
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
    themes: THEMES.map((theme) => ({
      name: NAMES[theme],
      appearance: modeOf(theme),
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
      `background = ${p.background}\nforeground = ${p.foreground}\ncursor-color = ${p.cursor}\ncursor-text = ${p.cursorText}\nselection-background = ${p.selectionBackground}\nselection-foreground = ${p.selectionForeground}\nsearch-background = ${p.match}\nsearch-foreground = ${p.foreground}\nsearch-selected-background = ${p.focusedMatch}\nsearch-selected-foreground = ${p.focusedMatchText}\nsplit-divider-color = ${p.border}\n` +
      all16(p).map((c, i) => `palette = ${i}=${c}`).join('\n') + '\n'
  }),
  kitty: (theme, p) => ({
    file: `kitty/${SLUGS[theme]}.conf`,
    text:
      header(theme) +
      `background ${p.background}\nforeground ${p.foreground}\ncursor ${p.cursor}\ncursor_text_color ${p.cursorText}\nselection_background ${p.selectionBackground}\nselection_foreground ${p.selectionForeground}\n` +
      Object.entries({
        url_color: p.link, visual_bell_color: p.selectionBackground,
        active_border_color: p.cursor, inactive_border_color: p.border, bell_border_color: p.ansi.yellow,
        active_tab_foreground: p.foreground, active_tab_background: p.background, inactive_tab_foreground: p.muted, inactive_tab_background: p.bar,
        tab_bar_background: p.bar, tab_bar_margin_color: p.bar, macos_titlebar_color: p.bar, wayland_titlebar_color: p.bar,
        mark1_foreground: p.background, mark1_background: p.ansi.blue, mark2_foreground: p.background, mark2_background: p.ansi.yellow, mark3_foreground: p.background, mark3_background: p.ansi.magenta
      }).map(([key, value]) => `${key} ${value}\n`).join('') +
      all16(p).map((c, i) => `color${i} ${c}`).join('\n') + '\n'
  }),
  alacritty: (theme, p) => ({
    file: `alacritty/${SLUGS[theme]}.toml`,
    text:
      header(theme) +
      `[colors.primary]\nbackground = "${p.background}"\nforeground = "${p.foreground}"\n\n[colors.cursor]\ncursor = "${p.cursor}"\ntext = "${p.cursorText}"\n\n[colors.vi_mode_cursor]\ncursor = "${p.ansi.blue}"\ntext = "${p.background}"\n\n[colors.selection]\nbackground = "${p.selectionBackground}"\ntext = "${p.selectionForeground}"\n\n` +
      Object.entries({
        'search.matches': [p.foreground, p.match], 'search.focused_match': [p.focusedMatchText, p.focusedMatch],
        'hints.start': [p.cursorText, p.cursor], 'hints.end': [p.foreground, p.selectionBackground],
        line_indicator: [p.cursorText, p.cursor], footer_bar: [p.foreground, p.bar]
      }).map(([key, [fg, bg]]) => `[colors.${key}]\nforeground = "${fg}"\nbackground = "${bg}"\n\n`).join('') +
      `[colors.normal]\n` +
      ORDER.map((n) => `${n} = "${p.ansi[n]}"`).join('\n') +
      '\n\n[colors.bright]\n' +
      ORDER.map((n) => `${n} = "${p.ansi[`bright${n[0].toUpperCase()}${n.slice(1)}`]}"`).join('\n') + '\n'
  }),
  wezterm: (theme, p) => ({
    file: `wezterm/${SLUGS[theme]}.toml`,
    text:
      header(theme) +
      `[colors]\nbackground = "${p.background}"\nforeground = "${p.foreground}"\ncursor_bg = "${p.cursor}"\ncursor_border = "${p.cursor}"\ncursor_fg = "${p.cursorText}"\nselection_bg = "${p.selectionBackground}"\nselection_fg = "${p.selectionForeground}"\nansi = [${all16(p).slice(0, 8).map((c) => `"${c}"`).join(', ')}]\nbrights = [${all16(p).slice(8).map((c) => `"${c}"`).join(', ')}]\nsplit = "${p.border}"\nscrollbar_thumb = "${p.border}"\nvisual_bell = "${p.selectionBackground}"\ncompose_cursor = "${p.ansi.yellow}"\n` +
      Object.entries({
        copy_mode_active_highlight: [p.focusedMatchText, p.focusedMatch], copy_mode_inactive_highlight: [p.foreground, p.match],
        quick_select_label: [p.cursorText, p.cursor], quick_select_match: [p.foreground, p.selectionBackground]
      }).map(([key, [fg, bg]]) => `${key}_fg = { Color = "${fg}" }\n${key}_bg = { Color = "${bg}" }\n`).join('') +
      `\n[colors.tab_bar]\nbackground = "${p.bar}"\ninactive_tab_edge = "${p.border}"\n` +
      Object.entries({ active_tab: [p.foreground, p.background], inactive_tab: [p.muted, p.bar], inactive_tab_hover: [p.foreground, p.background], new_tab: [p.muted, p.bar], new_tab_hover: [p.foreground, p.background] })
        .map(([key, [fg, bg]]) => `\n[colors.tab_bar.${key}]\nfg_color = "${fg}"\nbg_color = "${bg}"\n`).join('') +
      `\n[metadata]\nname = "${NAMES[theme]}"\n`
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
    const entry = (key, hex, a = 1) => {
      const [r, g, b] = comp(hex)
      return `\t<key>${key}</key>\n\t<dict>\n\t\t<key>Color Space</key>\n\t\t<string>sRGB</string>\n\t\t<key>Red Component</key>\n\t\t<real>${r}</real>\n\t\t<key>Green Component</key>\n\t\t<real>${g}</real>\n\t\t<key>Blue Component</key>\n\t\t<real>${b}</real>\n\t\t<key>Alpha Component</key>\n\t\t<real>${a}</real>\n\t</dict>\n`
    }
    let body = all16(p).map((c, i) => entry(`Ansi ${i} Color`, c)).join('')
    body += entry('Background Color', p.background) + entry('Foreground Color', p.foreground)
    body += entry('Bold Color', p.foreground) + entry('Cursor Color', p.cursor) + entry('Cursor Text Color', p.cursorText)
    body += entry('Selection Color', p.selectionBackground) + entry('Selected Text Color', p.selectionForeground)
    body += entry('Link Color', p.link) + entry('Tab Color', p.bar) + entry('Badge Color', p.cursor, 0.5) + entry('Cursor Guide Color', p.cursor, 0.12)
    return {
      file: `iterm2/${SLUGS[theme]}.itermcolors`,
      text: `<?xml version="1.0" encoding="UTF-8"?>\n<!-- ${NAMES[theme]}: Vietnam UI (vui). Generated by scripts/build-themes.mjs. -->\n<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">\n<plist version="1.0">\n<dict>\n${body}</dict>\n</plist>\n`
    }
  },
  // Terminal, the app of macOS: each colour is an archived NSColor, here as an XML archive.
  // Space 1 with NSID 7 is sRGB; without it the app takes the numbers for another RGB and shifts them.
  'macos-terminal': (theme, p) => {
    const uid = (n) => `<dict><key>CF$UID</key><integer>${n}</integer></dict>`
    const classes = (name) => `<dict><key>$classes</key><array><string>${name}</string><string>NSObject</string></array><key>$classname</key><string>${name}</string></dict>`
    const base64 = (text) => Buffer.from(text).toString('base64')
    const color = (hex) => {
      const rgb = base64([1, 3, 5].map((i) => (parseInt(hex.slice(i, i + 2), 16) / 255).toFixed(6)).join(' ') + ' 1')
      return base64(
        `<?xml version="1.0" encoding="UTF-8"?><plist version="1.0"><dict><key>$archiver</key><string>NSKeyedArchiver</string><key>$objects</key><array><string>$null</string>` +
          `<dict><key>$class</key>${uid(4)}<key>NSColorSpace</key><integer>1</integer><key>NSComponents</key><data>${rgb}</data><key>NSCustomColorSpace</key>${uid(2)}<key>NSRGB</key><data>${rgb}</data></dict>` +
          `<dict><key>$class</key>${uid(3)}<key>NSID</key><integer>7</integer></dict>${classes('NSColorSpace')}${classes('NSColor')}</array>` +
          `<key>$top</key><dict><key>root</key>${uid(1)}</dict><key>$version</key><integer>100000</integer></dict></plist>`
      )
    }
    const ansi = [...ORDER, ...ORDER.map((n) => `bright${n[0].toUpperCase()}${n.slice(1)}`)]
    const colors = {
      ...Object.fromEntries(ansi.map((n) => [`ANSI${n[0].toUpperCase()}${n.slice(1)}Color`, p.ansi[n]])),
      BackgroundColor: p.background, TextColor: p.foreground, TextBoldColor: p.foreground,
      CursorColor: p.cursor, SelectionColor: p.selectionBackground
    }
    return {
      file: `macos-terminal/${SLUGS[theme]}.terminal`,
      text:
        `<?xml version="1.0" encoding="UTF-8"?>\n<!-- ${NAMES[theme]}: Vietnam UI (vui). Generated by scripts/build-themes.mjs. -->\n<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">\n<plist version="1.0">\n<dict>\n` +
        Object.entries(colors).map(([key, hex]) => `\t<key>${key}</key>\n\t<data>${color(hex)}</data>\n`).join('') +
        `\t<key>ProfileCurrentVersion</key>\n\t<real>2.07</real>\n\t<key>name</key>\n\t<string>${NAMES[theme]}</string>\n\t<key>type</key>\n\t<string>Window Settings</string>\n</dict>\n</plist>\n`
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

// Fixed profile ids, so installing again updates the profiles instead of
// adding them twice.
export const GNOME_TERMINAL_IDS = {
  light: '9a59b605-42fb-4b12-93df-5218c98dc187',
  dark: 'ac4b7851-facc-4c36-918e-88197d1421b8',
  'lotus-light': '7d1f0c52-6a3e-4f0b-9c58-2be1a64f7a10',
  'lotus-dark': 'e2b86f94-13d7-4c69-a5f1-90c37d58be26'
}

// Files that hold several themes: [{ file, text, mode? }] under themes/terminal/.
export function terminalShared() {
  // Ptyxis: one palette per pair, with a light and a dark face; it follows the system style.
  const face = (theme) => {
    const p = palette(theme)
    return `[${modeOf(theme) === 'light' ? 'Light' : 'Dark'}]\nBackground=${p.background}\nForeground=${p.foreground}\nCursor=${p.cursor}\nCursorForeground=${p.cursorText}\n` + all16(p).map((c, i) => `Color${i}=${c}`).join('\n') + '\n'
  }
  const ptyxis = (name, [light, dark]) => `# ${name}: ${NAMES[light]} (light) and ${NAMES[dark]} (dark). Generated by scripts/build-themes.mjs.\n[Palette]\nName=${name}\n\n${face(light)}\n${face(dark)}`
  const install = `#!/bin/sh
# Adds the ${THEMES.length} Vietnam UI themes to GNOME Terminal, one profile each.
# Generated by scripts/build-themes.mjs.
# Other profiles and the default profile stay as they are; running it again
# updates the colours of these.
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

${THEMES.map((theme) => `add ${GNOME_TERMINAL_IDS[theme]} ${SLUGS[theme]}.dconf`).join('\n')}
echo "Added ${THEMES.map((theme) => NAMES[theme]).join(', ')}: pick one under Profile in the GNOME Terminal menu."
`
  return [
    { file: 'gnome-terminal/install.sh', text: install, mode: 0o755 },
    { file: 'ptyxis/vietnam-ui.palette', text: ptyxis('Vietnam UI', PAIRS[0]) },
    { file: 'ptyxis/vietnam-ui-dam-sen.palette', text: ptyxis('Vietnam UI Đầm Sen', PAIRS[1]) }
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
  const light = modeOf(theme) === 'light'
  const chrome = t('bg-canvas')
  const bg = light ? t('bg-raised') : chrome
  const deep = t('bg-sunken')
  const line = light ? mix(deep, 0.45, bg) : t('bg-raised')
  return {
    bg,
    fg: t('text-default'),
    muted: t('text-muted'),
    // Line numbers and ignored files: quiet, still 4.5:1. Guides are decoration.
    dim: t('dim'),
    faint: t('faint'),
    line,
    // Status line, tab line, popups and side panels: the chrome in Men Ngọc; in
    // Sơn Mài the chrome is the editor's own colour, so they are lit instead.
    bar: light ? chrome : line,
    deep,
    selection: mix(t('selection'), SELECTION[theme], bg),
    search: mix(t('gold'), light ? 0.3 : 0.22, bg),
    word: mix(t('info-default'), light ? 0.14 : 0.12, bg),
    border: t('border-region'),
    widgetBorder: t('border-strong'),
    primary: t('primary-default'),
    primaryOn: t('primary-on'),
    // The cursor: the primary colour, or the petal in Đầm Sen
    mark: t('mark'),
    markOn: t('mark-on'),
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
    ['Cursor', { fg: c.markOn, bg: c.mark }],
    ['lCursor', link('Cursor')],
    ['CursorIM', link('Cursor')],
    ['TermCursor', link('Cursor')],
    ['FloatFooter', { fg: c.muted, bg: c.bar }],
    ['CursorLineSign', { fg: c.dim, bg: c.line }],
    ['CursorLineFold', { fg: c.dim, bg: c.line }],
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
    ['PmenuKind', { fg: s.type, bg: c.bar }],
    ['PmenuKindSel', { fg: s.type, bg: c.primarySoft }],
    ['PmenuExtra', { fg: c.muted, bg: c.bar }],
    ['PmenuExtraSel', { fg: c.muted, bg: c.primarySoft }],
    ['PmenuMatch', { fg: c.primary, bg: c.bar, bold: true }],
    ['PmenuMatchSel', { fg: s.keyword, bg: c.primarySoft, bold: true }],
    ['PmenuBorder', link('FloatBorder')],
    ['ComplHint', { fg: c.dim }],
    ['ComplHintMore', { fg: c.info }],
    ['SnippetTabstop', { bg: c.word }],
    ['SnippetTabstopActive', { bg: c.search }],
    ['StatusLineTerm', link('StatusLine')],
    ['StatusLineTermNC', link('StatusLineNC')],
    ['MsgArea', { fg: c.fg }],
    ['MsgSeparator', { fg: c.border, bg: c.bar }],
    ['OkMsg', { fg: c.ok }],
    ['StderrMsg', { fg: c.error }],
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
    ['DiffTextAdd', { bg: tint(c.ok, 0.24) }],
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

    // Vim's own TypeScript, JSX and CSS syntax, for a Neovim without Treesitter
    // parsers: it links names, braces and arguments to keyword groups.
    ...Object.entries({
      Identifier: ['typescriptCall', 'typescriptFuncCallArg', 'typescriptArrowFuncArg', 'typescriptDestructureVariable', 'typescriptParamImpl', 'typescriptIdentifierName', 'cssPseudoClassId'],
      Delimiter: ['typescriptBraces', 'typescriptParens', 'typescriptEndColons', 'typescriptTypeBrackets', 'typescriptOptionalMark', 'typescriptTemplateSB', 'cssBraces', 'htmlTag', 'htmlEndTag'],
      Operator: ['typescriptArrowFunc', 'typescriptFuncTypeArrow'],
      '@property': ['typescriptMember', 'typescriptObjectLabel', 'typescriptDestructureLabel', 'cssProp', ...['Array', 'String', 'Number', 'Function', 'RegExp', 'ES6Map', 'ES6Set'].map((n) => `typescript${n}Prop`), 'typescriptMathStaticProp', 'typescriptNumberStaticProp', 'typescriptDOMElemAttrs', ...['BOMWindow', 'BOMNavigator', 'BOMLocation', 'BOMHistory', 'DOMNode', 'DOMDoc', 'DOMEvent', 'DOMForm', 'DOMStorage', 'FileReader', 'Request', 'Response', 'XHR', 'URLUtils'].map((n) => `typescript${n}Prop`)],
      Function: ['Array', 'String', 'Number', 'Object', 'Function', 'RegExp', 'Date', 'Promise', 'Console', 'ES6Map', 'ES6Set', 'ArrayStatic', 'StringStatic', 'NumberStatic', 'ObjectStatic', 'DateStatic', 'JSONStatic', 'MathStatic', 'PromiseStatic', 'Global', 'BOMWindow', 'DOMNode', 'DOMDoc', 'DOMEvent', 'DOMEventTarget', 'DOMForm', 'DOMStorage', 'Headers', 'Request', 'Response', 'XHR'].map((n) => `typescript${n}Method`),
      Type: ['typescriptTypeReference', 'typescriptAliasDeclaration', 'typescriptInterfaceName', 'typescriptTypeParameter', 'typescriptClassName', 'cssClassName', 'cssClassNameDot'],
      Statement: ['typescriptVariable', 'typescriptEnumKeyword', 'cssImportant'],
      Constant: ['typescriptIdentifier'],
      Tag: ['tsxTagName', 'tsxIntrinsicTagName', 'htmlTagName', 'cssTagName'],
      '@tag.attribute': ['tsxAttrib', 'htmlArg'],
      '@string.regexp': ['typescriptRegexpString']
    }).flatMap(([to, groups]) => groups.map((group) => [group, link(to)])),

    // Treesitter
    ['@variable', { fg: s.variable }],
    ['@variable.builtin', { fg: s.constant }],
    ['@variable.parameter', { fg: s.variable }],
    ['@variable.member', { fg: s.property }],
    ['@property', { fg: s.property }],
    ['@constant', { fg: s.constant }],
    ['@constant.builtin', { fg: s.constant }],
    ['@module', { fg: s.type }],
    ['@module.builtin', { fg: s.type }],
    ['@attribute.builtin', { fg: s.attribute }],
    ['@character.special', { fg: s.escape }],
    ['@constant.macro', { fg: s.constant }],
    ['@number.float', { fg: s.number }],
    ['@type.definition', { fg: s.type }],
    ['@function.macro', { fg: s.function }],
    ['@variable.parameter.builtin', { fg: s.constant }],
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
    ['@comment.error', { fg: c.error, bold: true }],
    ['@comment.warning', { fg: c.warning, bold: true }],
    ['@comment.note', { fg: c.info, bold: true }],
    ['@comment.todo', link('Todo')],
    ['@tag', { fg: s.tag }],
    ['@tag.builtin', { fg: s.tag }],
    ['@tag.attribute', { fg: s.attribute }],
    ['@tag.delimiter', { fg: s.punctuation }],
    ['@markup.heading', { fg: s.heading, bold: true }],
    ['@markup.strong', { bold: true }],
    ['@markup.italic', { italic: true }],
    ['@markup.underline', { underline: true }],
    ['@markup.strikethrough', { strikethrough: true }],
    ['@markup.math', { fg: s.number }],
    ['@markup.link.label', { fg: s.link }],
    ['@markup.raw.block', { fg: s.variable }],
    ['@markup.list.checked', { fg: c.ok }],
    ['@markup.list.unchecked', { fg: s.comment }],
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
    // Language server tokens add to Treesitter's: read-only names are constants
    ['@lsp.typemod.variable.readonly', { fg: s.constant }],
    ['@lsp.typemod.variable.defaultLibrary', { fg: s.constant }],
    ['@lsp.mod.deprecated', link('DiagnosticDeprecated')],
    ['DiagnosticDeprecated', { strikethrough: true, sp: c.muted }],
    ['DiagnosticUnnecessary', { fg: c.muted }],
    ['LspCodeLens', { fg: c.dim }],
    ['LspCodeLensSeparator', { fg: c.dim }],
    ['LspReferenceTarget', { bg: c.word }],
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
    ['TelescopeSelectionCaret', { fg: s.keyword, bg: c.primarySoft }],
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
    `vim.o.background = '${modeOf(theme)}'\n` +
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

    'markup.strikethrough': { modifiers: ['crossed_out'] },
    'markup.list.checked': fg(c.ok),
    'markup.list.unchecked': fg(c.muted),
    'markup.raw.block': fg(s.variable),
    'diff.delta.conflict': fg(s.deleted),
    'diff.delta.moved': fg(s.link),
    'string.special.url': { fg: s.link, underline: { style: 'line' } },
    embedded: fg(s.variable),
    tabstop: { bg: c.word },

    'ui.background': { fg: c.fg, bg: c.bg },
    'ui.background.separator': fg(c.border),
    'ui.text': fg(c.fg),
    'ui.text.focus': fg(c.primary, ['bold']),
    'ui.text.inactive': fg(c.muted),
    'ui.text.directory': fg(s.function),
    'ui.cursor': { fg: c.markOn, bg: c.mark },
    'ui.cursor.insert': { fg: c.bg, bg: c.ok },
    'ui.cursor.select': { fg: c.bg, bg: c.warning },
    'ui.cursor.primary': { fg: c.markOn, bg: c.mark },
    'ui.cursor.primary.insert': { fg: c.bg, bg: c.ok },
    'ui.cursor.primary.select': { fg: c.bg, bg: c.warning },
    'ui.cursor.match': { bg: c.search, modifiers: ['bold'] },
    'ui.selection': { bg: c.selection },
    'ui.cursorline.primary': { bg: c.line },
    'ui.cursorline.secondary': { bg: c.line },
    'ui.cursorcolumn.secondary': { bg: c.line },
    'ui.cursorcolumn.primary': { bg: c.line },
    'ui.linenr': fg(c.dim),
    'ui.linenr.selected': fg(c.primary, ['bold']),
    'ui.gutter': { bg: c.bg },
    'ui.gutter.selected': { bg: c.line },
    'ui.debug.breakpoint': fg(c.primary),
    'ui.debug.active': fg(c.warning),
    'ui.highlight.frameline': { bg: c.search },
    'ui.text.info': fg(c.fg),
    'ui.text.symlink': fg(s.type),
    'ui.picker.header.column': fg(c.muted, ['bold']),
    'ui.picker.header.column.active': fg(c.primary, ['bold']),
    'ui.statusline.separator': fg(c.border),
    'ui.bufferline.background': { bg: c.bar },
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
    'ui.virtual.indent-guide': fg(c.border),
    'ui.virtual.whitespace': fg(c.border),
    'ui.virtual.wrap': fg(c.faint),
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
    'diagnostic.unnecessary': { modifiers: ['dim'] },
    'diagnostic.deprecated': { modifiers: ['crossed_out'] }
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
    // Newer than 3.2; -q skips the ones a tmux does not know
    ['window-status-last-style', { fg: c.fg, bg: c.bar }],
    ['copy-mode-mark-style', { fg: c.fg, bg: c.word }],
    ['copy-mode-line-number-style', { fg: c.dim }],
    ['copy-mode-current-line-number-style', { fg: c.primary, bold: true }],
    ['menu-style', { fg: c.fg, bg: c.bar }],
    ['menu-selected-style', { fg: c.primaryOn, bg: c.primary }],
    ['menu-border-style', { fg: c.widgetBorder, bg: c.bar }],
    ['popup-style', { fg: c.fg, bg: c.bg }],
    ['popup-border-style', { fg: c.widgetBorder, bg: c.bg }],
    ['pane-scrollbars-style', { fg: c.faint, bg: c.deep }],
    ['tree-mode-border-style', { fg: c.widgetBorder, bg: c.bg }],
    ['switch-mode-match-style', { fg: c.primary, bold: true }],
    ['display-panes-border-style', { fg: c.widgetBorder, bg: c.bg }],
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
    tmuxOptions(theme).map(([option, value]) => `set -gq ${option} "${style(value)}"`).join('\n') +
    '\nset -g status-left " #S "\n'
  )
}
