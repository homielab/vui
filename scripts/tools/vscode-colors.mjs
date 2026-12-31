// Checks the VS Code themes against the colours the installed VS Code
// registers: lists the ones that would fall back to VS Code's own default (its
// blue, orange, grey), and the theme's keys that VS Code does not know.
//
//   bun run build:all && node scripts/tools/vscode-colors.mjs [path/to/workbench.desktop.main.js]
//
// Run it when a new VS Code comes out. Reads the minified bundle, so a change
// in how VS Code is built can break it.
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const bundle = process.argv[2] ?? '/Applications/Visual Studio Code.app/Contents/Resources/app/out/vs/workbench/workbench.desktop.main.js'
const js = readFileSync(bundle, 'utf8')
const register = js.match(/([\w$]+)\("editor\.background",\{/)?.[1]
if (!register) throw new Error('registerColor not found in ' + bundle)

// The expression starting at `at`, up to its comma or closing bracket
function expression(text, at) {
  let depth = 0
  let quote = ''
  let i = at
  for (; i < text.length; i++) {
    const c = text[i]
    if (quote) {
      if (c === '\\') i++
      else if (c === quote) quote = ''
    } else if ('"\'`'.includes(c)) quote = c
    else if ('({['.includes(c)) depth++
    else if (')}]'.includes(c)) {
      if (!depth--) break
    } else if (c === ',' && !depth) break
  }
  return text.slice(at, i)
}

const defaults = new Map()
const variables = new Map()
const call = new RegExp(`(?:(?<![\\w$.])([\\w$]+)=)?(?<![\\w$.])${register.replaceAll('$', '\\$')}\\("([\\w.-]+)",`, 'g')
for (const m of js.matchAll(call)) {
  defaults.set(m[2], expression(js, m.index + m[0].length))
  if (m[1]) variables.set(m[1], m[2])
}

// Registered in loops, so not in the list above
const known = (id) => defaults.has(id) || /^(terminal\.ansi|gitDecoration\.|symbolIcon\.)/.test(id)
// Off on purpose: VS Code's transparent default means "not used"
const off = /^(editorIndentGuide\.(activeB|b)ackground[2-6]|editorBracketPairGuide\.|editorBracketHighlight\.foreground[4-6])/

let failed = false
for (const [slug, mode] of [['men-ngoc', 'light'], ['son-mai', 'dark'], ['dam-sen-som-mai', 'light'], ['dam-sen-rang-dong', 'dark']]) {
  const { colors } = JSON.parse(readFileSync(fileURLToPath(new URL(`../../themes/vscode/themes/vui-${slug}-color-theme.json`, import.meta.url)), 'utf8'))
  const own = (id, seen = new Set()) => {
    // Set by the theme, or derived from a colour that is
    if (id in colors || seen.has(id)) return null
    seen.add(id)
    let value = defaults.get(id)
    if (value.startsWith('{')) {
      const at = value.search(new RegExp(`[{,]${mode}:`))
      value = at < 0 ? 'null' : expression(value, at + mode.length + 2)
    }
    if (value === 'null' || value === 'void 0') return null
    const from = [
      ...[...value.matchAll(/[\w$]+/g)].flatMap(([v]) => variables.get(v) ?? []),
      ...[...value.matchAll(/"([\w.-]+)"/g)].flatMap(([, v]) => (defaults.has(v) ? v : []))
    ]
    if (!from.length) return /transparent$|"#0{8}"|"#000f"/.test(value) ? null : value
    for (const id of from) {
      const found = own(id, seen)
      if (found) return `${id} → ${found}`
    }
    return null
  }
  const missing = [...defaults.keys()].filter((id) => !off.test(id)).map((id) => [id, own(id)]).filter(([, value]) => value)
  const unknown = Object.keys(colors).filter((id) => !known(id))
  console.log(`${slug}: ${Object.keys(colors).length} colours set, ${defaults.size} registered, ${missing.length} on VS Code's default, ${unknown.length} unknown`)
  for (const [id, value] of missing) console.log(`  default  ${id}: ${value.slice(0, 90)}`)
  for (const id of unknown) console.log(`  unknown  ${id}`)
  failed ||= missing.length + unknown.length > 0
}
process.exitCode = failed ? 1 : 0
