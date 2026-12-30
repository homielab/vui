// Native and design-tool outputs from the resolved tokens, for apps that can't read CSS:
//
//   dist/swift/VuiTokens.swift                  SwiftUI: Color.vuiBgCanvas (light / dark), Vui.space4, …
//   dist/android/values/vui_colors.xml          Android views: @color/vui_bg_canvas, …
//   dist/android/values-night/vui_colors.xml    the same names, dark values
//   dist/android/values/vui_dimens.xml          @dimen/vui_space_4 (dp), @dimen/vui_font_size_body (sp)
//   dist/android/VuiTokens.kt                   Jetpack Compose: VuiLightColors / VuiDarkColors, Vui.space4, …
//   dist/tokens.js + tokens.d.ts                JavaScript / React Native: colors.light.bgCanvas, space[4], …
//   dist/figma/<light mode>.tokens.json         Figma variables (W3C DTCG), e.g. men-ngoc
//   dist/figma/<dark mode>.tokens.json          the same variables, e.g. son-mai
//
// Colours (semantic per theme, primitive hues the same in both), spacing, radius, font size.
// Names are the CSS names without "vui-color-" / "vui-", in each platform's case.

const camel = (s) => s.replace(/-([a-z0-9])/g, (_, c) => c.toUpperCase())
const snake = (s) => s.replaceAll('-', '_')
const px = (v) => Number.parseFloat(v)

const GROUPS = {
  space: 'vui-space-',
  radius: 'vui-radius-',
  fontSize: 'vui-font-size-'
}

/** The tokens these outputs carry, by kind: { semantic: [name], palette: [name], space: [[key, px]], … }. */
export function nativeSet(allTokens, isPrimitive) {
  const colour = allTokens.filter((t) => t.$type === 'color')
  const pick = (prefix) =>
    allTokens.filter((t) => t.name.startsWith(prefix)).map((t) => [t.name.slice(prefix.length), px(t.$value ?? t.value)])
  return {
    semantic: colour.filter((t) => !isPrimitive(t)).map((t) => t.name),
    palette: colour.filter((t) => isPrimitive(t)).map((t) => t.name),
    space: pick(GROUPS.space),
    radius: pick(GROUPS.radius),
    fontSize: pick(GROUPS.fontSize)
  }
}

/** The colour's short name: 'vui-color-bg-canvas' → 'bg-canvas'. */
export const colourKey = (name) => name.replace(/^vui-color-/, '')

const hex6 = (v) => v.slice(1).toLowerCase()
const header = (comment, version) => `${comment} Vietnam UI (vui) ${version} | MIT | github.com/homielab/vui
${comment} Generated from src/tokens/ by scripts/build.mjs. Do not edit.
`

function swift({ set, light, dark, modes, version }) {
  const colour = (name) =>
    light[name] === dark[name]
      ? `Color(vuiHex: 0x${hex6(light[name])})`
      : `Color(vuiLight: 0x${hex6(light[name])}, dark: 0x${hex6(dark[name])})`
  const line = (name) => `    static let vui${camel('-' + colourKey(name)).replace(/^./, (c) => c.toUpperCase())} = ${colour(name)}`
  const dims = (group, prefix) => set[group].map(([k, v]) => `    static let ${camel(`${prefix}-${k}`)}: CGFloat = ${v}`).join('\n')
  return `${header('//', version)}
import SwiftUI
#if canImport(UIKit)
import UIKit
#elseif canImport(AppKit)
import AppKit
#endif

public extension Color {
    // Semantic: follow the system's light / dark appearance
${set.semantic.map(line).join('\n')}

    // Primitive hues
${set.palette.map(line).join('\n')}
}

/// Spacing, radius and font size in points.
public enum Vui {
${dims('space', 'space')}

${dims('radius', 'radius')}

${dims('fontSize', 'font-size')}
}

extension Color {
    init(vuiHex hex: UInt32) {
        self.init(.sRGB, red: Double((hex >> 16) & 0xff) / 255, green: Double((hex >> 8) & 0xff) / 255, blue: Double(hex & 0xff) / 255, opacity: 1)
    }

    init(vuiLight light: UInt32, dark: UInt32) {
        #if canImport(UIKit)
        self.init(uiColor: UIColor { $0.userInterfaceStyle == .dark ? UIColor(vuiHex: dark) : UIColor(vuiHex: light) })
        #elseif canImport(AppKit)
        self.init(nsColor: NSColor(name: nil) { $0.bestMatch(from: [.darkAqua, .aqua]) == .darkAqua ? NSColor(vuiHex: dark) : NSColor(vuiHex: light) })
        #else
        self.init(vuiHex: light)
        #endif
    }
}

#if canImport(UIKit)
extension UIColor {
    convenience init(vuiHex hex: UInt32) {
        self.init(red: CGFloat((hex >> 16) & 0xff) / 255, green: CGFloat((hex >> 8) & 0xff) / 255, blue: CGFloat(hex & 0xff) / 255, alpha: 1)
    }
}
#elseif canImport(AppKit)
extension NSColor {
    convenience init(vuiHex hex: UInt32) {
        self.init(srgbRed: CGFloat((hex >> 16) & 0xff) / 255, green: CGFloat((hex >> 8) & 0xff) / 255, blue: CGFloat(hex & 0xff) / 255, alpha: 1)
    }
}
#endif
`
}

function androidColours({ names, values, version }) {
  return `<?xml version="1.0" encoding="utf-8"?>
<!-- Vietnam UI (vui) ${version} | MIT | github.com/homielab/vui. Generated from src/tokens/ by scripts/build.mjs. Do not edit. -->
<resources>
${names.map((name) => `    <color name="vui_${snake(colourKey(name))}">${values[name].toUpperCase().replace('#', '#FF')}</color>`).join('\n')}
</resources>
`
}

function androidDimens({ set, version }) {
  const lines = (group, prefix, unit) => set[group].map(([k, v]) => `    <dimen name="vui_${prefix}_${snake(k)}">${v}${unit}</dimen>`).join('\n')
  return `<?xml version="1.0" encoding="utf-8"?>
<!-- Vietnam UI (vui) ${version} | MIT | github.com/homielab/vui. Generated from src/tokens/ by scripts/build.mjs. Do not edit. -->
<resources>
${lines('space', 'space', 'dp')}
${lines('radius', 'radius', 'dp')}
${lines('fontSize', 'font_size', 'sp')}
</resources>
`
}

function compose({ set, light, dark, modes, version }) {
  const argb = (v) => `Color(0xFF${hex6(v).toUpperCase()})`
  const field = (name) => camel(colourKey(name))
  const scheme = (values) => set.semantic.map((name) => `    ${field(name)} = ${argb(values[name])},`).join('\n')
  const dims = (group, prefix, unit) => set[group].map(([k, v]) => `    val ${camel(`${prefix}-${k}`)} = ${v}.${unit}`).join('\n')
  return `${header('//', version)}// Change the package to yours.
package com.homielab.vui

import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.runtime.Composable
import androidx.compose.runtime.Immutable
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp

/** Semantic colours of one theme. */
@Immutable
data class VuiColors(
${set.semantic.map((name) => `    val ${field(name)}: Color,`).join('\n')}
)

/** ${modes.light.name}. */
val VuiLightColors = VuiColors(
${scheme(light)}
)

/** ${modes.dark.name}. */
val VuiDarkColors = VuiColors(
${scheme(dark)}
)

/** The theme the system asks for. */
@Composable
fun vuiColors(dark: Boolean = isSystemInDarkTheme()): VuiColors = if (dark) VuiDarkColors else VuiLightColors

/** Primitive hues, the same in both themes. */
object VuiPalette {
${set.palette.map((name) => `    val ${field(name)} = ${argb(light[name])}`).join('\n')}
}

/** Spacing and radius in dp, font size in sp. */
object Vui {
${dims('space', 'space', 'dp')}

${dims('radius', 'radius', 'dp')}

${dims('fontSize', 'font-size', 'sp')}
}
`
}

function javascript({ set, light, dark, modes, version }) {
  const obj = (entries, indent = '  ') => `{\n${entries.map(([k, v]) => `${indent}  ${/^[a-z]\w*$/i.test(k) ? k : `'${k}'`}: ${JSON.stringify(v)}`).join(',\n')}\n${indent}}`
  const colours = (values, names) => names.map((name) => [camel(colourKey(name)), values[name]])
  const nums = (group) => set[group].map(([k, v]) => [camel(k), v])
  const js = `${header('//', version)}
/** Semantic colours per theme: light = ${modes.light.name}, dark = ${modes.dark.name}. */
export const colors = {
  light: ${obj(colours(light, set.semantic))},
  dark: ${obj(colours(dark, set.semantic))}
}

/** Primitive hues, the same in both themes. */
export const palette = ${obj(colours(light, set.palette), '')}

/** Spacing in px (React Native: density-independent pixels). */
export const space = ${obj(nums('space'), '')}

/** Corner radius in px. */
export const radius = ${obj(nums('radius'), '')}

/** Font size in px. */
export const fontSize = ${obj(nums('fontSize'), '')}
`
  const union = (keys) => keys.map((k) => `'${k}'`).join(' | ')
  const dts = `${header('//', version)}
export type VuiColorName = ${union(set.semantic.map((n) => camel(colourKey(n))))}
export type VuiPaletteName = ${union(set.palette.map((n) => camel(colourKey(n))))}

/** Semantic colours per theme: light = ${modes.light.name}, dark = ${modes.dark.name}. */
export declare const colors: { readonly light: Readonly<Record<VuiColorName, string>>; readonly dark: Readonly<Record<VuiColorName, string>> }
/** Primitive hues, the same in both themes. */
export declare const palette: Readonly<Record<VuiPaletteName, string>>
/** Spacing in px. */
export declare const space: Readonly<Record<${union(nums('space').map(([k]) => k))}, number>>
/** Corner radius in px. */
export declare const radius: Readonly<Record<${union(nums('radius').map(([k]) => k))}, number>>
/** Font size in px. */
export declare const fontSize: Readonly<Record<${union(nums('fontSize').map(([k]) => k))}, number>>
`
  return { js, dts }
}

// W3C DTCG, as Figma imports and exports variables: one file per mode, the same names in each.
function figma({ set, values }) {
  const tree = {}
  const put = (pathParts, token) => {
    let node = tree
    for (const part of pathParts.slice(0, -1)) node = node[part] ??= {}
    node[pathParts.at(-1)] = token
  }
  const channel = (v, i) => Math.round((parseInt(hex6(v).slice(i * 2, i * 2 + 2), 16) / 255) * 10000) / 10000
  for (const name of [...set.semantic, ...set.palette]) {
    const v = values[name]
    put(['color', ...colourKey(name).split('-')], {
      $type: 'color',
      $value: { colorSpace: 'srgb', components: [0, 1, 2].map((i) => channel(v, i)), alpha: 1, hex: v.toUpperCase() }
    })
  }
  for (const [group, prefix] of [['space', 'space'], ['radius', 'radius'], ['fontSize', 'font-size']]) {
    for (const [k, v] of set[group]) put([...prefix.split('-'), k], { $type: 'number', $value: v })
  }
  return JSON.stringify(tree, null, 2) + '\n'
}

/** Every file, by its path under dist/. */
export function nativeOutputs({ allTokens, isPrimitive, light, dark, modes, version }) {
  const set = nativeSet(allTokens, isPrimitive)
  const { js, dts } = javascript({ set, light, dark, modes, version })
  return {
    'swift/VuiTokens.swift': swift({ set, light, dark, modes, version }),
    'android/values/vui_colors.xml': androidColours({ names: [...set.semantic, ...set.palette], values: light, version }),
    'android/values-night/vui_colors.xml': androidColours({ names: set.semantic, values: dark, version }),
    'android/values/vui_dimens.xml': androidDimens({ set, version }),
    'android/VuiTokens.kt': compose({ set, light, dark, modes, version }),
    'tokens.js': js,
    'tokens.d.ts': dts,
    [`figma/${modes.light.slug}.tokens.json`]: figma({ set, values: light }),
    [`figma/${modes.dark.slug}.tokens.json`]: figma({ set, values: dark })
  }
}
