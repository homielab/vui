// The language of the components' own words: English under a VuiProvider, Vietnamese without one,
// and a caller's `labels` / `locale` before both.
import { afterEach, expect, test } from 'bun:test'
import { act, type ReactNode } from 'react'

import { VuiProvider } from '../../registry/vui/lib/locale'
import { AddressSelect } from '../../registry/vui/ui/address-select'
import { Calendar } from '../../registry/vui/ui/calendar'
import { Checkbox } from '../../registry/vui/ui/checkbox'
import { Combobox } from '../../registry/vui/ui/combobox'
import { CurrencyInput } from '../../registry/vui/ui/currency-input'
import { DatePicker } from '../../registry/vui/ui/date-picker'
import { FileInput } from '../../registry/vui/ui/file-input'
import { CccdInput, PhoneInput } from '../../registry/vui/ui/id-input'
import { Input } from '../../registry/vui/ui/input'
import { NumberField } from '../../registry/vui/ui/number-field'
import { OtpInput } from '../../registry/vui/ui/otp'
import { Pagination } from '../../registry/vui/ui/pagination'
import { Rating, RatingDisplay } from '../../registry/vui/ui/rating'
import { Table, TableSelectAll, TableSortHeader } from '../../registry/vui/ui/table'
import { Textarea } from '../../registry/vui/ui/textarea'
import { blur, cleanup, click, mount, type, until } from './dom'

const pageLanguage = document.documentElement.lang
afterEach(async () => {
  await cleanup()
  document.documentElement.lang = pageLanguage
})

const ATTRIBUTES = ['aria-label', 'aria-description', 'aria-roledescription', 'aria-valuetext', 'title', 'placeholder', 'alt']

/** Everything the page shows or reads out, but for parts marked as Vietnamese (lang="vi"). */
function words() {
  const out: string[] = []
  const walk = (el: Element) => {
    if (el.getAttribute('lang') === 'vi') return
    for (const name of ATTRIBUTES) if (el.getAttribute(name)) out.push(el.getAttribute(name)!)
    for (const node of Array.from(el.childNodes)) {
      if (node.nodeType === Node.TEXT_NODE && node.textContent!.trim()) out.push(node.textContent!)
      else if (node.nodeType === Node.ELEMENT_NODE) walk(node as Element)
    }
  }
  walk(document.body)
  return out
}

/** Letters only Vietnamese has here: with a mark, or đ. */
const vietnamese = (text: string) => /\p{Mn}|đ/iu.test(text.normalize('NFD'))
const fields = () => [...document.querySelectorAll<HTMLInputElement>('input:not([type=hidden])')]
const noWards = () => Promise.reject(new Error('offline'))
const submit = () => act(async () => document.querySelector('form')!.requestSubmit())
const leave = async (text: string) => {
  await type(fields()[0], text)
  await blur(fields()[0])
}
const opened = async (selector: string) => {
  await click(document.querySelector(selector)!)
  await until(() => document.querySelector('[role=dialog], [role=listbox], .vui-combobox-popup'), 'the popup')
}

const table = (
  <Table loading sort={{ column: 'a', direction: 'ascending' }} rowIds={['1']}>
    <thead>
      <tr>
        <TableSelectAll />
        <TableSortHeader column='a'>Name</TableSortHeader>
      </tr>
    </thead>
  </Table>
)
const month = new Date(2026, 1, 1)
const href = (page: number) => `?page=${page}`

/** Each component with its own words on the page; `act` brings out those that need a step. */
const CASES: [name: string, node: ReactNode, act?: () => Promise<unknown>][] = [
  // Names of years (can chi), and of holidays such as Tết, stay Vietnamese: `lunarYear` is replaced,
  // and the month is one whose holidays have plain English names
  ['Calendar', <Calendar key='x' defaultMonth={new Date(2026, 8, 1)} lunar holidays labels={{ lunarYear: String }} />],
  ['DatePicker', <DatePicker key='x' label='Day' defaultValue={month} />, () => opened('.vui-date-picker-trigger')],
  ['DatePicker, a range', <DatePicker key='x' mode='range' label='Days' />],
  ['DatePicker, not a date', <DatePicker key='x' label='Day' />, () => leave('99')],
  ['DatePicker, too early', <DatePicker key='x' label='Day' min={month} />, () => leave('01/01/2020')],
  ['DatePicker, too late', <DatePicker key='x' label='Day' max={month} />, () => leave('01/01/2030')],
  ['DatePicker, a refused day', <DatePicker key='x' label='Day' isDateDisabled={() => true} />, () => leave('01/01/2030')],
  ['Combobox', <Combobox key='x' label='City' items={[]} />, () => opened('.vui-combobox-trigger')],
  ['Combobox, loading', <Combobox key='x' label='City' items={[]} loading />, () => opened('.vui-combobox-trigger')],
  ['Combobox, one chosen', <Combobox key='x' label='City' items={[]} defaultValue={{ value: 'a', label: 'A' }} />],
  ['Combobox, several chosen', <Combobox key='x' label='City' items={[]} multiple defaultValue={[{ value: 'a', label: 'A' }]} />],
  ['NumberField', <NumberField key='x' label='Guests' defaultValue={2} />],
  ['Rating', <Rating key='x' legend='Score' />],
  ['RatingDisplay', <RatingDisplay key='x' value={4} />],
  ['AddressSelect', <AddressSelect key='x' legend='Address' />],
  [
    'AddressSelect, wards not loaded',
    <AddressSelect key='x' legend='Address' loadWards={noWards} provinces={[{ code: '01', name: 'Ha Noi', kind: 'city' } as never]} defaultValue={{ province: '01', ward: null }} />,
    () => until(() => document.querySelector('.vui-address-failed'), 'the load error')
  ],
  ['PhoneInput', <PhoneInput key='x' label='Phone' defaultValue='0912345678' />],
  ['PhoneInput, a landline', <PhoneInput key='x' label='Phone' defaultValue='02438255555' />],
  ['PhoneInput, unfinished', <PhoneInput key='x' label='Phone' />, () => leave('0912')],
  ['CccdInput, unfinished', <CccdInput key='x' label='ID' />, () => leave('0010')],
  ['Pagination', <Pagination key='x' page={2} total={9} href={href} />],
  ['Table', table],
  ['Textarea', <Textarea key='x' label='Note' maxLength={10} showCount defaultValue='123456789' />],
  ['a missing Input', <form key='x'><Input label='Name' required /></form>, submit],
  ['a missing Checkbox', <form key='x'><Checkbox label='Agree' required /></form>, submit],
  ['a missing NumberField', <form key='x'><NumberField label='Guests' required /></form>, submit]
]

for (const [name, node, step] of CASES) {
  test(`${name}: English under the provider, Vietnamese without one`, async () => {
    // The provider wins over the page's language, which alone decides the errors of native fields
    document.documentElement.lang = 'vi'
    await mount(<VuiProvider locale='en'>{node}</VuiProvider>)
    await step?.()
    const english = words()
    expect(english.filter(vietnamese)).toEqual([])
    await cleanup()
    await mount(node)
    await step?.()
    expect(words().some(vietnamese)).toBe(true)
  })
}

test('fields with no words of their own stay free of Vietnamese; the amount in words is marked as such', async () => {
  await mount(
    <VuiProvider locale='en'>
      <OtpInput label='Code' />
      <FileInput label='Photo' dropzone='Drop a photo here, or' />
      <CurrencyInput label='Amount' defaultValue={1_000_000} unit='VND' />
    </VuiProvider>
  )
  expect(words().filter(vietnamese)).toEqual([])
  expect(vietnamese(document.querySelector('.vui-currency-words[lang=vi]')!.textContent!)).toBe(true)
})

test('CccdInput: only the province keeps its Vietnamese name', async () => {
  await mount(
    <VuiProvider locale='en'>
      <CccdInput label='ID' defaultValue='001090012345' />
    </VuiProvider>
  )
  const text = document.querySelector('.vui-id-readback')!.textContent!
  expect(text).toContain('Hà Nội')
  expect(vietnamese(text.replace('Hà Nội', ''))).toBe(false)
})

test('the provider sets how dates and numbers are written; a `locale` of the component wins', async () => {
  const day = new Date(2026, 1, 17)
  const host = await mount(
    <VuiProvider locale='en'>
      <DatePicker label='Day' defaultValue={day} />
      <DatePicker label='Day' defaultValue={day} locale='vi' />
      <NumberField label='Length' defaultValue={1250.5} />
      <NumberField label='Length' defaultValue={1250.5} locale='vi-VN' />
    </VuiProvider>
  )
  const values = [...host.querySelectorAll<HTMLInputElement>('.vui-date-picker-input, .vui-number-input')].map((el) => el.value)
  expect(values).toEqual(['02/17/2026', '17/02/2026', '1,250.5', '1.250,5'])
  const names = [...host.querySelectorAll('.vui-date-picker-trigger')].map((el) => vietnamese(el.getAttribute('aria-label')!))
  expect(names).toEqual([false, true])
})

test('words passed by hand win over the provider, one by one', async () => {
  await mount(
    <VuiProvider locale='en'>
      <Calendar defaultMonth={month} labels={{ prevYear: 'own-1' }} />
      <DatePicker label='Day' labels={{ open: 'own-2' }} />
      <Combobox label='City' items={[]} labels={{ open: 'own-3' }} />
      <NumberField label='Guests' labels={{ increment: 'own-4' }} />
      <Rating legend='Score' itemLabel={(n) => `own-5-${n}`} />
      <RatingDisplay value={4} label='own-6' />
      <AddressSelect legend='Address' labels={{ province: 'own-7' }} />
      <PhoneInput label='Phone' defaultValue='0912345678' readback={() => 'own-8'} />
      <Pagination page={2} total={9} href={href} labels={{ nav: 'own-9' }} />
      <Table label='own-10' loading labels={{ loading: 'own-11' }} />
    </VuiProvider>
  )
  const seen = words()
  for (const own of ['1', '2', '3', '4', '5-1', '6', '7', '8', '9', '10', '11']) expect(seen).toContain(`own-${own}`)
  expect(seen.filter(vietnamese)).toEqual([])
})

test('the nearest provider decides', async () => {
  const host = await mount(
    <VuiProvider locale='en'>
      <VuiProvider locale='vi'>
        <RatingDisplay value={4} />
      </VuiProvider>
    </VuiProvider>
  )
  expect(vietnamese(host.querySelector('[role=img]')!.getAttribute('aria-label')!)).toBe(true)
})
