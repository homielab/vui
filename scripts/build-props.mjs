// The props tables of the docs: reads each component of registry/vui/ui/*.tsx
// (the type of its props, the defaults in its signature, the JSDoc) and writes
// site/src/props.json, which <PropsTable /> and /llms-full.txt print.
// Only the props a component declares itself are listed; what it passes on to
// its element or to Base UI is named in `inherits`.
import { readdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import ts from 'typescript'

const root = fileURLToPath(new URL('../', import.meta.url))
const SOURCES = path.join(root, 'registry/vui/ui')
const LIB = path.join(root, 'registry/vui/lib')
export const OUTPUT = path.join(root, 'site/src/props.json')

// Generic wrappers that keep the props of their first argument
const PASS_THROUGH = new Set(['WithClassName', 'Partial', 'Required', 'Readonly', 'Pick'])
// Element props, by the tag name in their first argument
const ELEMENT_PROPS = /^(?:\w+\.)?(?:ComponentProps|ComponentPropsWithoutRef|ComponentPropsWithRef)$/
const RENDER_PROP = {
  name: 'render',
  type: 'ReactElement | function',
  required: false,
  description: "Replaces the rendered element, as in Base UI: render={<a href='/' />}."
}
// Base UI parts that render no element of their own and take no `render` prop
const NO_RENDER_BASE_UI = new Set([
  'AlertDialog.Root',
  'Combobox.Root',
  'ContextMenu.Root',
  'Dialog.Root',
  'Menu.Root',
  'Menu.SubmenuRoot',
  'Popover.Root',
  'PreviewCard.Root',
  'Tooltip.Provider'
])

const text = (node) => node.getText().replace(/\s+/g, ' ').trim()

/** The JSDoc comment right above a node, as one line (tags like @default left out). */
function docOf(node) {
  if (!node) return ''
  const code = node.getSourceFile().getFullText()
  const start = node.getFullStart()
  // a comment on the line of the token before it counts as trailing that token
  const ranges = [...(ts.getTrailingCommentRanges(code, start) ?? []), ...(ts.getLeadingCommentRanges(code, start) ?? [])]
  const range = ranges.findLast((r) => code.startsWith('/**', r.pos))
  if (!range) return ''
  return code
    .slice(range.pos + 3, range.end - 2)
    .split('\n')
    .map((line) => line.replace(/^\s*\*?\s?/, '').trim())
    .join(' ')
    .replace(/\s@\w+.*$/, '')
    .replace(/\s+/g, ' ')
    .trim()
}

const isTypeNode = (node) => ts.isInterfaceDeclaration(node) || ts.isTypeAliasDeclaration(node)

/**
 * One component file → [{ name, props, inherits }] in source order.
 * `lib`: module → source, for props types the components share.
 */
export function propsOfSource(code, fileName = 'component.tsx', lib = {}) {
  const file = ts.createSourceFile(fileName, code, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX)
  const types = new Map() // local interfaces and type aliases
  const functions = new Map() // local functions, exported or not
  const aliases = new Map() // const Dialog = BaseDialog.Root
  const imports = new Map() // local name → { module, name }
  const exported = []
  const isExported = (node) => node.modifiers?.some((m) => m.kind === ts.SyntaxKind.ExportKeyword) ?? false
  const isComponent = (name) => /^[A-Z]/.test(name) && !/^[A-Z0-9_]+$/.test(name)

  for (const node of file.statements) {
    if (ts.isImportDeclaration(node) && node.importClause?.namedBindings && ts.isNamedImports(node.importClause.namedBindings)) {
      for (const el of node.importClause.namedBindings.elements) {
        imports.set(el.name.text, { module: node.moduleSpecifier.text, name: (el.propertyName ?? el.name).text })
      }
      const shared = lib[node.moduleSpecifier.text]
      if (shared) {
        const source = ts.createSourceFile('lib.tsx', shared, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX)
        for (const type of source.statements.filter(isTypeNode)) if (!types.has(type.name.text) && !PASS_THROUGH.has(type.name.text)) types.set(type.name.text, type)
      }
    } else if (isTypeNode(node)) {
      types.set(node.name.text, node)
    } else if (ts.isFunctionDeclaration(node) && node.name) {
      functions.set(node.name.text, node)
      if (isExported(node) && isComponent(node.name.text)) exported.push(node.name.text)
    } else if (ts.isVariableStatement(node)) {
      for (const decl of node.declarationList.declarations) {
        if (!ts.isIdentifier(decl.name) || !decl.initializer) continue
        const init = decl.initializer
        if (!ts.isIdentifier(init) && !ts.isPropertyAccessExpression(init)) continue
        aliases.set(decl.name.text, init)
        if (isExported(node) && isComponent(decl.name.text)) exported.push(decl.name.text)
      }
    }
  }

  /** `BaseDialog.Root` → { props, inherits: ["Base UI `Dialog.Root`"] }; other outside things by their own text. */
  function outside(expr) {
    const source = text(expr)
    const [head, ...rest] = source.split('.')
    const from = imports.get(head)
    if (from?.module.startsWith('@base-ui/react')) {
      const part = [from.name, ...rest].join('.')
      return {
        props: NO_RENDER_BASE_UI.has(part) ? [] : [{ ...RENDER_PROP }],
        inherits: [`Base UI \`${part}\``]
      }
    }
    return { props: [], inherits: [`\`${source}\``] }
  }

  const empty = () => ({ props: [], inherits: [] })
  /** `a | b` without repeating a member; a function type goes in brackets, or `=> void | (…)` reads as its return type. */
  function either(...sides) {
    const out = []
    for (const side of sides) {
      const node = ts.createSourceFile('t.ts', `type T = ${side}`, ts.ScriptTarget.Latest, true).statements[0].type
      const parts = ts.isUnionTypeNode(node) ? node.types.map((t) => t.getText()) : [ts.isFunctionTypeNode(node) || ts.isConstructorTypeNode(node) ? `(${side})` : side]
      for (const part of parts) if (!out.includes(part)) out.push(part)
    }
    return out.join(' | ')
  }
  function merge(parts, union = false) {
    const out = empty()
    for (const part of parts) {
      for (const prop of part.props) {
        const same = out.props.find((p) => p.name === prop.name)
        if (!same) out.props.push({ ...prop })
        else if (union && same.type !== prop.type) {
          // the same prop in two shapes of a union: either type
          same.type = either(same.type, prop.type)
          same.required &&= prop.required
          same.description ||= prop.description
        } else Object.assign(same, { ...prop, description: prop.description || same.description })
      }
      for (const item of part.inherits) if (!out.inherits.includes(item)) out.inherits.push(item)
    }
    if (union) {
      // required only when every shape of the union has it
      for (const prop of out.props) if (!parts.every((part) => part.props.some((p) => p.name === prop.name))) prop.required = false
    }
    return out
  }

  function members(list) {
    const props = []
    for (const member of list) {
      if (!ts.isPropertySignature(member) && !ts.isMethodSignature(member)) continue
      if (!member.name || (!ts.isIdentifier(member.name) && !ts.isStringLiteral(member.name))) continue
      const type = ts.isMethodSignature(member)
        ? `(${member.parameters.map((p) => text(p)).join(', ')}) => ${member.type ? text(member.type) : 'void'}`
        : member.type
          ? text(member.type)
          : 'unknown'
      props.push({ name: member.name.text, type, required: !member.questionToken, description: docOf(member) })
    }
    return props
  }

  /** The props of a component named in `typeof X`. */
  function ofValue(expr, seen) {
    const name = text(expr)
    if (functions.has(name)) return ofFunction(functions.get(name), seen)
    if (aliases.has(name)) return ofValue(aliases.get(name), seen)
    return outside(expr)
  }

  function resolve(node, seen = new Set()) {
    if (!node) return empty()
    if (ts.isParenthesizedTypeNode(node)) return resolve(node.type, seen)
    if (ts.isTypeLiteralNode(node)) return { props: members(node.members), inherits: [] }
    if (ts.isIntersectionTypeNode(node)) return merge(node.types.map((t) => resolve(t, seen)))
    if (ts.isUnionTypeNode(node)) return merge(node.types.map((t) => resolve(t, seen)), true)
    if (ts.isInterfaceDeclaration(node)) {
      const parents = (node.heritageClauses ?? []).flatMap((clause) => clause.types).map((t) => reference(text(t.expression), t.typeArguments ?? [], t, seen))
      return merge([...parents, { props: members(node.members), inherits: [] }])
    }
    if (ts.isTypeAliasDeclaration(node)) return resolve(node.type, seen)
    if (ts.isTypeReferenceNode(node)) return reference(text(node.typeName), node.typeArguments ?? [], node, seen)
    return empty()
  }

  function reference(name, args, node, seen) {
    if (types.has(name)) {
      if (seen.has(name)) return empty()
      return resolve(types.get(name), new Set([...seen, name]))
    }
    if (name === 'Omit' && args.length === 2) {
      const base = resolve(args[0], seen)
      const keys = (ts.isUnionTypeNode(args[1]) ? args[1].types : [args[1]]).flatMap((t) => (ts.isLiteralTypeNode(t) && ts.isStringLiteral(t.literal) ? [t.literal.text] : []))
      return { props: base.props.filter((p) => !keys.includes(p.name)), inherits: base.inherits }
    }
    if (PASS_THROUGH.has(name) && args.length) return resolve(args[0], seen)
    if (ELEMENT_PROPS.test(name) && args.length === 1) {
      const arg = args[0]
      if (ts.isLiteralTypeNode(arg) && ts.isStringLiteral(arg.literal)) {
        const isUseRender = name.includes('.') && imports.get(name.split('.')[0])?.module === '@base-ui/react/use-render'
        return { props: isUseRender ? [{ ...RENDER_PROP }] : [], inherits: [`\`<${arg.literal.text}>\``] }
      }
      if (ts.isTypeQueryNode(arg)) return ofValue(arg.exprName, seen)
    }
    // Base UI's own props type: BaseCombobox.Root.Props<…>
    const owner = name.match(/^(\w+(?:\.\w+)*)\.Props$/)?.[1]
    if (owner && imports.get(owner.split('.')[0])?.module.startsWith('@base-ui/react')) {
      const [head, ...rest] = owner.split('.')
      const part = [imports.get(head).name, ...rest].join('.')
      return {
        props: NO_RENDER_BASE_UI.has(part) ? [] : [{ ...RENDER_PROP }],
        inherits: [`Base UI \`${part}\``]
      }
    }
    return { props: [], inherits: [`\`${text(node)}\``] }
  }

  function ofFunction(fn, seen = new Set()) {
    const param = fn.parameters[0]
    if (!param) return empty()
    const out = resolve(param.type, seen)
    if (ts.isObjectBindingPattern(param.name)) {
      for (const el of param.name.elements) {
        if (!el.initializer || el.dotDotDotToken) continue
        const key = el.propertyName ?? el.name
        const prop = out.props.find((p) => p.name === (ts.isStringLiteral(key) ? key.text : text(key)))
        if (prop) prop.default = text(el.initializer)
      }
    }
    return out
  }

  return exported.map((name) => {
    const fn = functions.get(name)
    const { props, inherits } = fn ? ofFunction(fn) : ofValue(aliases.get(name), new Set())
    return { name, props, inherits }
  })
}

/** Every component file → { 'tabs': [...], … }, keyed like the docs pages. */
export async function buildProps() {
  const out = {}
  const lib = {}
  for (const name of await readdir(LIB)) lib[`@/registry/vui/lib/${name.replace(/\.tsx?$/, '')}`] = await readFile(path.join(LIB, name), 'utf8')
  for (const name of (await readdir(SOURCES)).filter((f) => f.endsWith('.tsx')).sort()) {
    out[name.replace(/\.tsx$/, '')] = propsOfSource(await readFile(path.join(SOURCES, name), 'utf8'), name, lib)
  }
  return out
}

export const serialise = (data) => `${JSON.stringify(data, null, 1)}\n`

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const data = await buildProps()
  await writeFile(OUTPUT, serialise(data))
  const parts = Object.values(data).flat()
  console.log(`props: ${Object.keys(data).length} files, ${parts.length} components, ${parts.reduce((n, p) => n + p.props.length, 0)} props → site/src/props.json`)
}
