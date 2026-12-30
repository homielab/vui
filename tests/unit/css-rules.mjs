// A small CSS reader for the tests: flattens a stylesheet into one entry per
// selector, with its at-rule context, specificity and declarations, and finds
// pairs of entries whose order decides the result (same element, same
// specificity, same property, different value).

const stripComments = (css) => css.replace(/\/\*[\s\S]*?\*\//g, '')
const squash = (s) => s.replace(/\s+/g, ' ').trim()

// Splits on a character at the top level (outside (), [] and strings)
function splitTop(text, sep) {
  const parts = []
  let depth = 0
  let quote = null
  let start = 0
  for (let i = 0; i < text.length; i++) {
    const c = text[i]
    if (quote) {
      if (c === '\\') i++
      else if (c === quote) quote = null
    } else if (c === '"' || c === "'") quote = c
    else if (c === '(' || c === '[') depth++
    else if (c === ')' || c === ']') depth--
    else if (c === sep && depth === 0) {
      parts.push(text.slice(start, i))
      start = i + 1
    }
  }
  parts.push(text.slice(start))
  return parts.map((p) => p.trim()).filter(Boolean)
}

/** Imports, layer statements and one entry per selector: { ctx, sel, decls, key } */
export function parseCss(css) {
  const src = stripComments(css)
  const entries = []
  const statements = []
  const stack = [] // { at: string } for at-rules, { sels: string[], decls: string[] } for rules
  let buf = ''
  let quote = null
  let parens = 0
  const ctx = () =>
    stack
      .filter((s) => s.at)
      .map((s) => s.at)
      .join(' / ')
  const flushDecl = () => {
    const text = squash(buf)
    buf = ''
    if (!text) return
    const top = stack.at(-1)
    if (top?.decls) top.decls.push(text.replace(/\s*:\s*/, ':'))
    else statements.push({ ctx: ctx(), text })
  }
  for (let i = 0; i < src.length; i++) {
    const c = src[i]
    if (quote) {
      buf += c
      if (c === '\\') buf += src[++i]
      else if (c === quote) quote = null
      continue
    }
    if (c === '"' || c === "'") {
      quote = c
      buf += c
    } else if (c === '(') {
      parens++
      buf += c
    } else if (c === ')') {
      parens--
      buf += c
    } else if (c === ';' && parens === 0) flushDecl()
    else if (c === '{') {
      const prelude = squash(buf)
      buf = ''
      const parent = stack.at(-1)
      if (prelude.startsWith('@')) stack.push({ at: prelude })
      else if (parent?.at?.startsWith('@keyframes')) stack.push({ sels: [prelude], decls: [] })
      else stack.push({ sels: splitTop(prelude, ','), decls: [] })
    } else if (c === '}') {
      flushDecl()
      const block = stack.pop()
      if (block.sels) {
        const context = ctx()
        for (const sel of block.sels) {
          const decls = block.decls
          entries.push({ ctx: context, sel, decls, key: `${context} | ${sel} { ${decls.join('; ')} }` })
        }
      }
    } else buf += c
  }
  return { entries, statements }
}

// Specificity [ids, classes, types] of one complex selector
export function specificity(sel) {
  let a = 0
  let b = 0
  let c = 0
  const add = (s) => {
    a += s[0]
    b += s[1]
    c += s[2]
  }
  const max = (list) =>
    splitTop(list, ',')
      .map(specificity)
      .reduce((m, s) => (cmp(s, m) > 0 ? s : m), [0, 0, 0])
  let i = 0
  while (i < sel.length) {
    const ch = sel[i]
    if (ch === '#') {
      a++
      i = skipIdent(sel, i + 1)
    } else if (ch === '.') {
      b++
      i = skipIdent(sel, i + 1)
    } else if (ch === '[') {
      b++
      i = sel.indexOf(']', i) + 1
    } else if (ch === ':') {
      const element = sel[i + 1] === ':'
      const start = i + (element ? 2 : 1)
      const end = skipIdent(sel, start)
      const name = sel.slice(start, end)
      let arg = null
      i = end
      if (sel[i] === '(') {
        const close = matchParen(sel, i)
        arg = sel.slice(i + 1, close)
        i = close + 1
      }
      if (element) c++
      else if (name === 'where') {
        // nothing
      } else if (['is', 'not', 'has', 'matches'].includes(name)) add(max(arg))
      else if (['before', 'after', 'first-line', 'first-letter'].includes(name)) c++
      else if (name.startsWith('nth-') && arg?.includes(' of ')) {
        b++
        add(max(arg.slice(arg.indexOf(' of ') + 4)))
      } else b++
    } else if (/[a-zA-Z]/.test(ch)) {
      c++
      i = skipIdent(sel, i)
    } else i++
  }
  return [a, b, c]
}

const cmp = (x, y) => x[0] - y[0] || x[1] - y[1] || x[2] - y[2]
const skipIdent = (s, i) => {
  while (i < s.length && /[\w-]/.test(s[i])) i++
  return i
}
const matchParen = (s, i) => {
  let depth = 0
  for (let j = i; j < s.length; j++) {
    if (s[j] === '(') depth++
    else if (s[j] === ')' && --depth === 0) return j
  }
  return s.length
}

// The last compound of a selector (the element it styles): its vui-* classes
// (also those inside :is / :where, not :not / :has) and its pseudo-element
export function subject(sel) {
  const compounds = []
  let depth = 0
  let start = 0
  for (let i = 0; i < sel.length; i++) {
    const ch = sel[i]
    if (ch === '(' || ch === '[') depth++
    else if (ch === ')' || ch === ']') depth--
    else if (depth === 0 && /[\s>+~]/.test(ch)) {
      compounds.push(sel.slice(start, i))
      start = i + 1
    }
  }
  compounds.push(sel.slice(start))
  const last = compounds.filter((s) => s.trim()).at(-1) ?? ''
  const pseudo = last.match(/::?(before|after|placeholder|marker|backdrop|selection|-webkit-[\w-]+|-moz-[\w-]+)\b/)?.[1] ?? ''
  const plain = last.replace(/:(not|has)\((?:[^()]|\([^()]*\))*\)/g, '')
  const classes = new Set((plain.match(/\.vui-[\w-]+/g) ?? []).map((m) => m.slice(1)))
  return { classes, pseudo }
}

const prop = (decl) => decl.slice(0, decl.indexOf(':'))
// A longhand belongs to its shorthand (border → border-color), except the
// corners, which border does not set
const within = (long, short) => long.startsWith(`${short}-`) && !(short === 'border' && long.endsWith('-radius'))
const related = (p, q) => p === q || (!p.startsWith('--') && (within(p, q) || within(q, p)))
const declared = (decls) => decls.map((d) => [prop(d), d])

/**
 * Indexes [i, j] (i < j) of entries whose relative order decides a property. `together`: lists of
 * classes that components put on one element, so rules of different classes can meet there.
 */
export function orderedPairs(entries, together = []) {
  const info = entries.map((e) => ({
    ...subject(e.sel),
    // Rules in @media / @supports still cascade with the rest of their layer
    layer: e.ctx
      .split(' / ')
      .filter((a) => a.startsWith('@layer'))
      .join(' / '),
    spec: specificity(e.sel).join(','),
    decls: declared(e.decls)
  }))
  const byClass = new Map()
  info.forEach((x, i) => {
    for (const c of x.classes) byClass.set(c, [...(byClass.get(c) ?? []), i])
  })
  for (const classes of together) {
    const on = info.flatMap((x, i) => (x.classes.size && [...x.classes].every((c) => classes.includes(c)) ? [i] : []))
    byClass.set(classes.join(' '), on)
  }
  const pairs = new Set()
  for (const list of byClass.values()) {
    for (let p = 0; p < list.length; p++) {
      for (let q = p + 1; q < list.length; q++) {
        const [i, j] = [list[p], list[q]]
        const x = info[i]
        const y = info[j]
        if (x.layer !== y.layer || x.spec !== y.spec || x.pseudo !== y.pseudo) continue
        const clash = x.decls.some(([p1, d1]) => y.decls.some(([p2, d2]) => related(p1, p2) && d1 !== d2))
        if (clash) pairs.add(`${i},${j}`)
      }
    }
  }
  return [...pairs].map((s) => s.split(',').map(Number))
}
