import type { ComponentProps, ReactNode } from 'react'

import { LocaleText } from '@/registry/vui/lib/locale'
import { textDiffText } from '@/registry/vui/lib/messages'
import { cx } from '@/registry/vui/lib/vui'

/** A line that stayed, was added or was removed; or how many unchanged lines are left out here. */
export type TextDiffRow =
  { op: 'same' | 'add' | 'del'; text: string } | { op: 'skip'; count: number }

export interface TextDiffProps extends Omit<ComponentProps<'div'>, 'children'> {
  /** What is compared: 'Giờ mở cửa'. Shown over the text. */
  label: ReactNode
  /** The old text. */
  before?: string
  /** The new text. */
  after?: string
  /** 'lines' (default): one row per line, for long or structured text. 'words': one running text with the changes in place, for a sentence or a paragraph. */
  view?: 'lines' | 'words'
  /** How many unchanged lines stay around each change; the rest become one row with their number. Infinity shows every line. */
  context?: number
  /** Rows compared elsewhere, such as on the server, instead of `before` and `after`. Shown as lines. */
  rows?: readonly TextDiffRow[]
  hideLabel?: boolean
}

/** Old text against new: what was removed and what was added, with signs and words as well as colour. */
export function TextDiff({
  label,
  before = '',
  after = '',
  view = 'lines',
  context = 2,
  rows,
  hideLabel = false,
  className,
  ...props
}: TextDiffProps) {
  const words = !rows && view === 'words' ? diffWords(before, after) : null
  const lines = words ? [] : (rows ?? diffLines(before, after, context))
  const count = (op: 'add' | 'del') =>
    lines.filter((row) => row.op === op).length
  // A removed word and the one in its place are one change
  const places =
    words?.filter(
      (part, i) => part.op !== 'same' && (i === 0 || words[i - 1].op === 'same')
    ).length ?? 0
  const summary = (locale: 'vi' | 'en') =>
    words
      ? textDiffText[locale].places(places)
      : textDiffText[locale].lines(count('add'), count('del'))
  return (
    <div className={cx('vui-text-diff', className)} {...props}>
      <div className='vui-text-diff-header'>
        <span className={hideLabel ? 'vui-sr-only' : 'vui-text-diff-label'}>
          {label}
        </span>
        <span className='vui-text-diff-summary'>
          <LocaleText vi={summary('vi')} en={summary('en')} />
        </span>
      </div>
      {words && words.length > 0 && (
        <div className='vui-text-diff-text'>{words.map(renderPart)}</div>
      )}
      {lines.length > 0 && (
        <ol className='vui-text-diff-lines'>
          {withMarks(lines).map((row, i) =>
            row.op === 'skip' ? (
              <li key={i} data-op='skip'>
                <LocaleText
                  vi={textDiffText.vi.skipped(row.count)}
                  en={textDiffText.en.skipped(row.count)}
                />
              </li>
            ) : (
              <li key={i} data-op={row.op === 'same' ? undefined : row.op}>
                {row.op !== 'same' && <Spoken op={row.op} />}
                {row.parts.map((part, j) =>
                  part.op === 'same' ? (
                    part.text
                  ) : (
                    <Change key={j} op={part.op} text={part.text} />
                  )
                )}
              </li>
            )
          )}
        </ol>
      )}
    </div>
  )
}

/** <del> and <ins> are silent in most screen readers, so the word is there too. */
function Spoken({ op }: { op: 'add' | 'del' }) {
  return (
    <span className='vui-sr-only'>
      <LocaleText
        vi={`${textDiffText.vi[op]}: `}
        en={`${textDiffText.en[op]}: `}
      />
    </span>
  )
}

/** The space after the last word stays outside, so the line under or through it ends with the word. */
function Change({
  op,
  text,
  spoken = false
}: {
  op: 'add' | 'del'
  text: string
  spoken?: boolean
}) {
  const Tag = op === 'add' ? 'ins' : 'del'
  const end = text.trimEnd()
  return (
    <>
      <Tag>
        {spoken && <Spoken op={op} />}
        {end}
      </Tag>
      {text.slice(end.length)}
    </>
  )
}

const renderPart = (part: Part, i: number) =>
  part.op === 'same' ? (
    part.text
  ) : (
    <Change key={i} op={part.op} text={part.text} spoken />
  )

interface Part {
  op: 'same' | 'add' | 'del'
  text: string
}

/** The two sides of a comparison, in reading order: index in `a`, index in `b`, or -1 when that side has none. */
type Step = readonly [a: number, b: number]

/** Past this many cells the middle counts as rewritten: comparing it would hold up the page. */
const MAX_CELLS = 4_000_000

/** The longest common subsequence of two lists. Between two unchanged items, what was removed comes before what was added. */
function compare(a: readonly string[], b: readonly string[]): Step[] {
  let start = 0
  while (start < a.length && start < b.length && a[start] === b[start]) start++
  let end = 0
  while (
    end < a.length - start &&
    end < b.length - start &&
    a[a.length - 1 - end] === b[b.length - 1 - end]
  )
    end++

  const n = a.length - start - end
  const m = b.length - start - end
  const steps: Step[] = Array.from({ length: start }, (_, i) => [i, i] as const)
  let added: Step[] = []
  const flush = () => {
    steps.push(...added)
    added = []
  }
  let i = 0
  let j = 0
  if (n > 0 && m > 0 && n * m <= MAX_CELLS) {
    const width = m + 1
    const common = new Uint32Array((n + 1) * width)
    for (let x = n - 1; x >= 0; x--)
      for (let y = m - 1; y >= 0; y--)
        common[x * width + y] =
          a[start + x] === b[start + y]
            ? common[(x + 1) * width + y + 1] + 1
            : Math.max(common[(x + 1) * width + y], common[x * width + y + 1])
    while (i < n && j < m) {
      if (a[start + i] === b[start + j]) {
        flush()
        steps.push([start + i++, start + j++])
      } else if (common[(i + 1) * width + j] >= common[i * width + j + 1])
        steps.push([start + i++, -1])
      else added.push([-1, start + j++])
    }
  }
  while (i < n) steps.push([start + i++, -1])
  while (j < m) added.push([-1, start + j++])
  flush()
  for (let k = end; k > 0; k--) steps.push([a.length - k, b.length - k])
  return steps
}

// The same Vietnamese letter can be one character or a letter and its marks, depending on the keyboard and the system
const lineKey = (line: string) => line.trimEnd().normalize('NFC')
const wordKey = (word: string) => word.trim().normalize('NFC')

const splitLines = (text: string) =>
  text === '' ? [] : text.replace(/\r?\n$/, '').split(/\r?\n/)

/** A word, a whole number ('1.500.000', '7:30') or one mark, each with the space after it. */
const splitWords = (text: string) =>
  text.match(
    /^\s+|(?:\p{N}+(?:[.,:/-]\p{N}+)*(?![\p{L}\p{M}])|[\p{L}\p{M}\p{N}]+|[^\s])\s*/gu
  ) ?? []

/** The lines of two texts, with runs of unchanged lines folded except for `context` lines around each change. Trailing spaces do not count. */
export function diffLines(
  before: string,
  after: string,
  context = 2
): TextDiffRow[] {
  const a = splitLines(before)
  const b = splitLines(after)
  const lines: Part[] = compare(a.map(lineKey), b.map(lineKey)).map(([i, j]) =>
    j < 0
      ? { op: 'del', text: a[i] }
      : { op: i < 0 ? 'add' : 'same', text: b[j] }
  )
  if (context === Infinity) return lines
  const rows: TextDiffRow[] = []
  for (let at = 0; at < lines.length;) {
    if (lines[at].op !== 'same') {
      rows.push(lines[at++])
      continue
    }
    let stop = at
    while (stop < lines.length && lines[stop].op === 'same') stop++
    const from = at === 0 ? at : Math.min(at + context, stop)
    const to = stop === lines.length ? stop : Math.max(stop - context, from)
    // One line takes as much room as the row that would say it is left out
    if (to - from < 2) rows.push(...lines.slice(at, stop))
    else
      rows.push(
        ...lines.slice(at, from),
        { op: 'skip', count: to - from },
        ...lines.slice(to, stop)
      )
    at = stop
  }
  return rows
}

/** Two texts as one, with what was removed and added in place. Spaces and line breaks do not count. */
function diffWords(before: string, after: string): Part[] {
  const a = splitWords(before)
  const b = splitWords(after)
  const steps = compare(a.map(wordKey), b.map(wordKey))
  const parts: Part[] = []
  steps.forEach(([i, j], at) => {
    const op = j < 0 ? 'del' : i < 0 ? 'add' : 'same'
    const last = parts.at(-1)
    // The space between a kept word and a removed one is in the old text only
    const removedNext = op === 'same' && steps[at + 1]?.[1] === -1
    const text = op === 'del' || removedNext ? a[i] : b[j]
    if (last?.op === op) last.text += text
    else {
      if (last?.op === 'del' && op === 'add' && !/\s$/.test(last.text))
        last.text += ' '
      parts.push({ op, text })
    }
  })
  return parts
}

type MarkedRow =
  { op: 'same' | 'add' | 'del'; parts: Part[] } | { op: 'skip'; count: number }

/** Each removed line next to the added one in its place, with the words that differ marked in both. */
function withMarks(rows: readonly TextDiffRow[]): MarkedRow[] {
  const marked: MarkedRow[] = rows.map((row) =>
    row.op === 'skip'
      ? row
      : { op: row.op, parts: [{ op: 'same', text: row.text }] }
  )
  for (let at = 0; at < rows.length;) {
    const removed = at
    while (rows[at]?.op === 'del') at++
    const added = at
    while (rows[at]?.op === 'add') at++
    for (let k = 0; k < Math.min(added - removed, at - added); k++) {
      const pair = markWords(
        (rows[removed + k] as Part).text,
        (rows[added + k] as Part).text
      )
      if (pair) {
        marked[removed + k] = { op: 'del', parts: pair[0] }
        marked[added + k] = { op: 'add', parts: pair[1] }
      }
    }
    if (at === removed) at++
  }
  return marked
}

/** The words that differ between two lines, or null when they share too little to be the same line edited. */
function markWords(before: string, after: string): [Part[], Part[]] | null {
  const a = splitWords(before)
  const b = splitWords(after)
  const steps = compare(a.map(wordKey), b.map(wordKey))
  const kept = steps.filter(([i, j]) => i >= 0 && j >= 0).length
  if (kept * 3 < Math.max(a.length, b.length)) return null
  const side = (list: readonly string[], index: 0 | 1, op: 'add' | 'del') => {
    const parts: Part[] = []
    for (const step of steps) {
      if (step[index] < 0) continue
      const own = step[1 - index] < 0 ? op : 'same'
      const last = parts.at(-1)
      if (last?.op === own) last.text += list[step[index]]
      else parts.push({ op: own, text: list[step[index]] })
    }
    return parts
  }
  return [side(a, 0, 'del'), side(b, 1, 'add')]
}
