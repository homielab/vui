import { expect, test } from 'bun:test'

import { diffLines, TextDiff } from '../../registry/vui/ui/text-diff'
import { mount } from './dom'

const texts = (host: Element, selector: string) =>
  [...host.querySelectorAll(selector)].map((el) => el.textContent)
/** The text a reader sees, without the words for screen readers. */
const seen = (host: Element, selector: string) => {
  const copy = host.querySelector(selector)!.cloneNode(true) as Element
  copy.querySelectorAll('.vui-sr-only').forEach((el) => el.remove())
  return copy
}
const without = (host: Element, tag: 'del' | 'ins') => {
  const copy = seen(host, '.vui-text-diff-text')
  copy.querySelectorAll(tag).forEach((el) => el.remove())
  return copy.textContent!.replace(/\s+/g, ' ').trim()
}

test('diffLines: both texts can be read back from the rows', () => {
  let seed = 7
  const random = (n: number) => (seed = (seed * 48271) % 2147483647) % n
  for (let round = 0; round < 300; round++) {
    const make = () =>
      Array.from({ length: 1 + random(12) }, () => 'abcd'[random(4)])
    const [a, b] = [make(), make()]
    const rows = diffLines(a.join('\n'), b.join('\n'), Infinity)
    const side = (leave: string) =>
      rows.flatMap((row) =>
        row.op === leave || row.op === 'skip' ? [] : [row.text]
      )
    expect(side('add')).toEqual(a)
    expect(side('del')).toEqual(b)
  }
})

test('diffLines: long unchanged runs fold, a single line does not', () => {
  const lines = Array.from({ length: 20 }, (_, i) => `line ${i}`)
  const edited = lines.with(10, 'new')
  expect(diffLines(lines.join('\n'), edited.join('\n'), 1)).toEqual([
    { op: 'skip', count: 9 },
    { op: 'same', text: 'line 9' },
    { op: 'del', text: 'line 10' },
    { op: 'add', text: 'new' },
    { op: 'same', text: 'line 11' },
    { op: 'skip', count: 8 }
  ])
  expect(
    diffLines('a\nb\nc', 'a\nb\nd', 1).some((row) => row.op === 'skip')
  ).toBe(false)
})

test('diffLines: line endings, trailing spaces and the two ways to write a Vietnamese letter do not count', () => {
  const same = diffLines(
    'Đình làng Đông  \r\nMở cửa\r\n'.normalize('NFD'),
    'Đình làng Đông\nMở cửa',
    Infinity
  )
  expect(same.map((row) => row.op)).toEqual(['same', 'same'])
  expect(diffLines('', 'a')).toEqual([{ op: 'add', text: 'a' }])
  expect(diffLines('a', '')).toEqual([{ op: 'del', text: 'a' }])
  expect(diffLines('', '')).toEqual([])
  // Indentation does
  expect(diffLines('a:\n  b', 'a:\nb').some((row) => row.op === 'add')).toBe(
    true
  )
})

test('diffLines: a long rewritten text still answers quickly and loses no line', () => {
  const many = (word: string) =>
    Array.from({ length: 5000 }, (_, i) => `${word} ${i}`).join('\n')
  const rows = diffLines(many('old'), many('new'))
  expect(rows.filter((row) => row.op === 'del')).toHaveLength(5000)
  expect(rows.filter((row) => row.op === 'add')).toHaveLength(5000)
})

test('TextDiff: marks the words that differ in an edited line, and says which line is which', async () => {
  const host = await mount(
    <TextDiff
      label='Giá'
      before={'Vé vào cửa 1.500.000 đồng'}
      after={'Vé vào cửa 1.200.000 đồng'}
    />
  )
  expect(texts(host, 'del')).toEqual(['1.500.000'])
  expect(texts(host, 'ins')).toEqual(['1.200.000'])
  expect(texts(host, 'li')).toEqual([
    'Bỏ: Vé vào cửa 1.500.000 đồng',
    'Thêm: Vé vào cửa 1.200.000 đồng'
  ])
})

test('TextDiff: lines with little in common are not marked word by word', async () => {
  const host = await mount(
    <TextDiff
      label='x'
      before='Mở cửa cả tuần'
      after='Nghỉ lễ đến hết tháng Giêng'
    />
  )
  expect(host.querySelectorAll('li')).toHaveLength(2)
  expect(host.querySelector('del, ins')).toBeNull()
})

test('TextDiff, words: leaving out the added words gives the old text, and the other way round', async () => {
  const pairs = [
    [
      'Lễ bắt đầu lúc 8:00 tại sân trước.',
      'Lễ bắt đầu lúc 7:30 tại gian giữa.'
    ],
    ['a b', 'a c'],
    ['a b', 'a'],
    ['a', 'a b'],
    ['a b.', 'a.'],
    ['xin chào bạn', 'chào bạn nhé']
  ]
  for (const [before, after] of pairs) {
    const host = await mount(
      <TextDiff label='x' view='words' before={before} after={after} />
    )
    expect(without(host, 'ins').replace(/\s+(?=[.,])/g, '')).toBe(before)
    expect(without(host, 'del').replace(/\s+(?=[.,])/g, '')).toBe(after)
  }
})

test('TextDiff: takes rows compared elsewhere, and says when nothing changed', async () => {
  const given = await mount(
    <TextDiff
      label='x'
      rows={[
        { op: 'skip', count: 4 },
        { op: 'add', text: 'Mới' }
      ]}
    />
  )
  expect(given.querySelectorAll('li')).toHaveLength(2)
  expect(given.querySelector('[data-op="skip"]')!.textContent).toContain('4')
  const same = await mount(
    <TextDiff label='x' view='words' before='a b' after={'a\nb'} />
  )
  expect(same.querySelector('del, ins')).toBeNull()
})
