// Finds what an AI agent (or a tired person) gets wrong in code that uses Vietnam UI: classes, tokens, variants,
// imports and icons that do not exist, and raw colours. It reads text, not a syntax tree, so it works on HTML, JSX, Vue,
// Svelte, Astro and CSS alike; what it cannot be sure of, it leaves alone.
import { closest, findPage } from './search.mjs'

const IGNORE = 'vui-check-ignore'
export const CHECKED_FILES =
  /\.(html?|jsx?|tsx?|mjs|vue|svelte|astro|mdx?|css|scss|php|erb|blade\.php)$/i

// What shadcn/ui, MUI and others call the same thing
const SAME = {
  outline: 'secondary',
  outlined: 'secondary',
  default: 'primary',
  contained: 'primary',
  solid: 'primary',
  filled: 'primary',
  ghost: 'quiet',
  text: 'quiet',
  link: 'quiet',
  subtle: 'quiet',
  destructive: 'danger',
  error: 'danger',
  critical: 'danger',
  warning: 'accent',
  warn: 'accent',
  positive: 'success',
  information: 'info',
  small: 'sm',
  medium: 'md',
  large: 'lg',
  xs: 'sm',
  xl: 'lg'
}
const instead = (value, allowed) => {
  const same =
    Object.hasOwn(SAME, value) && allowed.includes(SAME[value])
      ? SAME[value]
      : closest(value, allowed)
  return `${same ? ` Did you mean \`${same}\`?` : ''} It takes ${allowed.map((one) => `\`${one}\``).join(', ')}.`
}

const lineStarts = (text) => {
  const starts = [0]
  for (let at = text.indexOf('\n'); at >= 0; at = text.indexOf('\n', at + 1))
    starts.push(at + 1)
  return starts
}

/** Comments as spaces, so offsets stay; the ignore marks are read before. */
const withoutComments = (text, css) => {
  const blank = (found) => found.replace(/[^\n]/g, ' ')
  const plain = text.replace(/<!--[\s\S]*?-->|\/\*[\s\S]*?\*\//g, blank)
  return css ? plain : plain.replace(/^[ \t]*\/\/.*$/gm, blank)
}

/** Opening tags with their attributes, quotes and braces respected: <Button variant='x' onClick={() => a > b}>. */
function* tags(text) {
  const open = /<([A-Za-z][\w.-]*)(?=[\s/>])/g
  for (let match = open.exec(text); match; match = open.exec(text)) {
    let depth = 0
    let quote = ''
    let end = match.index + match[0].length
    const attributes = []
    let from = end
    const word = () => {
      const raw = text.slice(from, end)
      const [, name, value] =
        raw.match(/^\s*([^\s=]+)\s*(?:=\s*([\s\S]*))?$/) ?? []
      if (name && name !== '/')
        attributes.push({
          name,
          value: value?.trim(),
          at: from + raw.search(/\S/)
        })
      from = end
    }
    for (; end < text.length; end++) {
      const char = text[end]
      if (quote) {
        if (char === '\\' && depth) end++
        else if (char === quote) quote = ''
      } else if (char === '"' || char === "'" || (char === '`' && depth))
        quote = char
      else if (char === '{') depth++
      else if (char === '}') depth--
      else if (depth <= 0 && char === '>') break
      else if (
        depth <= 0 &&
        /\s/.test(char) &&
        !/=\s*$/.test(text.slice(from, end)) &&
        !/^\s*=/.test(text.slice(end, end + 20))
      )
        word()
    }
    word()
    yield { name: match[1], attributes, at: match.index, end: end + 1 }
  }
}

/** Whether an element that ends its opening tag at `from` holds words (visible or for screen readers) or an expression. */
const hasWords = (text, name, from) => {
  const close = text.indexOf(`</${name}`, from)
  return /[\p{L}\d{]/u.test(
    text.slice(from, close < 0 ? from : close).replace(/<[^>]*>/g, '')
  )
}

/** The text of an attribute that is one plain string, or undefined. */
const plain = (value) => value?.match(/^\{?\s*(["'`])([^"'`$]*)\1\s*\}?$/)?.[2]

/**
 * Problems in one file: [{ line, column, level: 'error' | 'warning', rule, message }].
 * `known`: more --vui-* names and vui-* classes the project makes itself (from `declared`).
 */
export function checkCode(
  data,
  code,
  filename = '',
  known = { variables: new Set(), classes: new Set() }
) {
  const { check } = data
  const isCss = /\.s?css$/i.test(filename)
  const text = withoutComments(code, isCss)
  const starts = lineStarts(code)
  const lines = code.split('\n')
  const problems = []
  const own = declared(code)
  const variables = new Set([
    ...check.variables,
    ...known.variables,
    ...own.variables
  ])
  const classes = new Set([...check.classes, ...known.classes, ...own.classes])
  const seen = new Set()
  const report = (at, level, rule, message) => {
    let line = starts.findLastIndex((start) => start <= at)
    if (line < 0) line = 0
    if (lines[line].includes(IGNORE) || lines[line - 1]?.includes(IGNORE))
      return
    const key = `${line}:${rule}:${message}`
    if (seen.has(key)) return
    seen.add(key)
    problems.push({
      line: line + 1,
      column: at - starts[line] + 1,
      level,
      rule,
      message
    })
  }
  const meant = (word, names) => {
    const near = closest(word, names)
    return near ? ` Did you mean \`${near}\`?` : ''
  }

  // var(--vui-…) and Tailwind's p-(--vui-…)
  // A name still being built (--vui-color-${tone}) is not one to look up
  for (const match of text.matchAll(
    /(?:var\(\s*|[\w\]]-\()(--vui-[\w-]*\w)(?![\w-]|\$?\{)(\s*,)?/g
  )) {
    if (variables.has(match[1]) || match[2]) continue
    report(
      match.index + match[0].indexOf('--vui'),
      'error',
      'unknown-token',
      `Vietnam UI has no token \`${match[1]}\`.${meant(match[1], check.variables)}`
    )
  }

  const colour =
    /#(?:[\da-f]{8}|[\da-f]{6}|[\da-f]{3,4})\b|\b(?:rgba?|hsla?|oklch|oklab)\(\s*[\d.]/gi
  const rawColour = (at, found) =>
    report(
      at,
      'warning',
      'raw-colour',
      `\`${found}\` does not follow the theme. Use a semantic token such as \`var(--vui-color-text-default)\`.`
    )
  if (isCss) {
    // Values of properties; a token's own definition is where a raw colour belongs
    for (const match of text.matchAll(
      /(?<=[{;]\s*|^\s*)([a-z-]+)\s*:([^;{}]+)/gim
    )) {
      if (match[1].startsWith('--')) continue
      for (const hit of match[2]
        .replace(/url\([^)]*\)/g, (url) => ' '.repeat(url.length))
        .matchAll(colour))
        rawColour(
          match.index + match[0].length - match[2].length + hit.index,
          hit[0].replace(/\(.*/, '()')
        )
    }
    return problems.sort((a, b) => a.line - b.line || a.column - b.column)
  }

  const imported = importsOf(text)
  // Components of Vietnam UI in this file: a name imported from it, under the name used here
  const components = new Map()
  for (const { from, names, at } of imported) {
    const helpers = check.lib[from.match(/^@homielab\/vui\/([\w-]+)$/)?.[1]]
    if (helpers) {
      for (const { name } of names)
        if (!helpers.includes(name))
          report(
            at,
            'error',
            'unknown-import',
            `\`${from}\` does not export \`${name}\`.${meant(name, helpers)}`
          )
      continue
    }
    const module = moduleOf(from)
    if (module === undefined) continue
    const exists = module === '' ? undefined : check.modules[module]
    if (module !== '' && !exists) {
      if (from.startsWith('@homielab/'))
        report(
          at,
          'error',
          'unknown-import',
          `\`${from}\` does not exist.${meant(module, Object.keys(check.modules))}`
        )
      continue
    }
    const all = exists ?? Object.values(check.modules).flat()
    const missing = names.filter(({ name }) => !all.includes(name))
    // The same path in someone else's shadcn/ui project: only trust it when most names are ours
    if (!from.startsWith('@homielab/') && missing.length) continue
    for (const { name } of missing) {
      const home = Object.entries(check.modules).find(([, list]) =>
        list.includes(name)
      )?.[0]
      report(
        at,
        'error',
        'unknown-import',
        `\`${from}\` does not export \`${name}\`.${home ? ` It is in \`@homielab/vui-react/${home}\`.` : other(data, name) || meant(name, all)}`
      )
    }
    if (from.startsWith('@homielab/'))
      for (const { name, local } of names)
        if (all.includes(name)) components.set(local, name)
  }

  for (const { name, attributes, end } of tags(text)) {
    const component = components.get(name)
    if (component) {
      for (const attribute of attributes) {
        const allowed = check.choices[component]?.[attribute.name]
        const value = plain(attribute.value)
        if (allowed && value !== undefined && !allowed.includes(value)) {
          report(
            attribute.at,
            'error',
            'unknown-variant',
            `\`<${name}>\` has no ${attribute.name} \`${value}\`.${instead(value, allowed)}`
          )
        }
      }
    }
    const list = attributes.find((attribute) =>
      /^(:?class|className|class:list)$/.test(attribute.name)
    )
    const used = new Set()
    if (list?.value) {
      // A plain list, or the strings inside an expression: cn('vui-btn', on && 'vui-x')
      const strings =
        plain(list.value) === undefined
          ? [...list.value.matchAll(/(["'`])((?:(?!\1)[\s\S])*)\1/g)].map(
              (match) => match[2]
            )
          : [plain(list.value)]
      for (const one of strings)
        for (const found of one.matchAll(
          /(?<![\w-])vui-[a-z\d-]*[a-z\d](?![\w-]*\$\{)(?!-)/g
        ))
          used.add(found[0])
      for (const one of used)
        if (!classes.has(one))
          report(
            list.at,
            'error',
            'unknown-class',
            `Vietnam UI has no class \`${one}\`.${meant(one, check.classes)}`
          )
      if (
        /\b(?:bg|text|border|ring|fill|stroke|from|to|via|outline|shadow|decoration|accent|caret)-\[#[\da-f]+/i.test(
          list.value
        )
      )
        rawColour(list.at, list.value.match(/\[(#[\da-f]+)/i)[1])
    }
    for (const attribute of attributes) {
      const kind = attribute.name.match(/^data-(variant|tone|size)$/)?.[1]
      const value = plain(attribute.value)
      if (kind && value) {
        for (const one of used) {
          const allowed = check.attributes[one]?.[kind]
          // md and neutral are what an element is without the attribute
          if (
            !allowed ||
            allowed.length < 2 ||
            allowed.includes(value) ||
            value === 'md' ||
            value === 'neutral'
          )
            continue
          report(
            attribute.at,
            'error',
            'unknown-variant',
            `\`.${one}\` has no ${attribute.name} \`${value}\`.${instead(value, allowed)}`
          )
        }
      }
      if (attribute.name === 'style' && attribute.value)
        for (const hit of attribute.value.matchAll(colour))
          rawColour(attribute.at, hit[0].replace(/\(.*/, '()'))
    }
    if (
      /^(button|a)$/.test(name) &&
      used.has('vui-btn') &&
      attributes.some(({ name: own }) => own === 'data-icon') &&
      !attributes.some(({ name: own }) =>
        /^(:?aria-label(ledby)?|title|\{?\.\.\.)/.test(own)
      ) &&
      !hasWords(text, name, end)
    ) {
      report(
        attributes[0].at,
        'error',
        'nameless-button',
        'A button with only an icon needs an `aria-label`.'
      )
    }
  }
  return problems.sort((a, b) => a.line - b.line || a.column - b.column)
}

/** Another library's name for a component: Modal is Dialog here. */
const other = (data, name) => {
  const page = findPage(data, name)
  return page?.kind === 'component'
    ? ` Here it is ${page.title}: \`@homielab/vui-react/${page.name}\`.`
    : ''
}

/** '' for the package root, 'button' for one of its paths or the registry's copy, undefined for anything else. */
function moduleOf(from) {
  if (from === '@homielab/vui-react') return ''
  return (
    from.match(/^@homielab\/vui-react\/([\w-]+)$/)?.[1] ??
    from.match(/\/components\/ui\/([\w-]+)$/)?.[1]
  )
}

/** import { A, type B as C } from 'x' */
function importsOf(text) {
  return [
    ...text.matchAll(
      /\bimport\s+(?:type\s+)?\{([^}]*)\}\s*from\s*(["'])([^"']+)\2/g
    )
  ].map((match) => ({
    from: match[3],
    at: match.index,
    names: match[1]
      .split(',')
      .map((one) => one.trim().replace(/^type\s+/, ''))
      .filter(Boolean)
      .map((one) => {
        const [name, local = name] = one.split(/\s+as\s+/)
        return { name, local }
      })
  }))
}

/** The --vui-* variables and vui-* classes a file makes itself, so using them elsewhere is no mistake. */
export function declared(code) {
  return {
    variables: new Set(
      [
        ...code.matchAll(/(--vui-[\w-]*\w)['"`\]]*\s*:/g),
        ...code.matchAll(/setProperty\(\s*['"`](--vui-[\w-]*\w)/g)
      ].map((match) => match[1])
    ),
    classes: new Set(
      [
        ...code.matchAll(
          /\.(vui-[a-z\d-]*[a-z\d])(?=[^{}<>;=()'"`]*(?:\([^)]*\)[^{}<>;=()'"`]*)*\{)/g
        )
      ].map((match) => match[1])
    )
  }
}
