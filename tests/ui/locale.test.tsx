// The language of the components' own words: English under a VuiProvider, Vietnamese without one,
// and a caller's `labels` / `locale` before both.
import { afterEach, expect, test } from 'bun:test'
import { act, type ReactNode } from 'react'

import { AgeCard } from '../../registry/vui/blocks/age-card'
import { AnniversaryCard } from '../../registry/vui/blocks/anniversary-card'
import { LunarConverter, solarOfLunar } from '../../registry/vui/blocks/lunar-converter'
import { VuiProvider } from '../../registry/vui/lib/locale'
import { AddressSelect } from '../../registry/vui/ui/address-select'
import { Alert } from '../../registry/vui/ui/alert'
import { Avatar, AvatarGroup } from '../../registry/vui/ui/avatar'
import { Breadcrumb } from '../../registry/vui/ui/breadcrumb'
import { Calendar } from '../../registry/vui/ui/calendar'
import { Carousel } from '../../registry/vui/ui/carousel'
import { CauDoi } from '../../registry/vui/ui/cau-doi'
import { Checkbox } from '../../registry/vui/ui/checkbox'
import { Combobox } from '../../registry/vui/ui/combobox'
import { Command } from '../../registry/vui/ui/command'
import { Countdown } from '../../registry/vui/ui/countdown'
import { CurrencyInput } from '../../registry/vui/ui/currency-input'
import { DatePicker } from '../../registry/vui/ui/date-picker'
import { Dialog, DialogContent, DialogTitle } from '../../registry/vui/ui/dialog'
import { Dock } from '../../registry/vui/ui/dock'
import { Drawer, DrawerContent, DrawerTitle } from '../../registry/vui/ui/drawer'
import { FileInput } from '../../registry/vui/ui/file-input'
import { HoaGiapPicker } from '../../registry/vui/ui/hoa-giap'
import { HoverGallery } from '../../registry/vui/ui/hover-gallery'
import { CccdInput, PhoneInput } from '../../registry/vui/ui/id-input'
import { Input } from '../../registry/vui/ui/input'
import { LiXi } from '../../registry/vui/ui/li-xi'
import { LichBloc } from '../../registry/vui/ui/lich-bloc'
import { MeritCard } from '../../registry/vui/ui/merit-card'
import { MockupCode } from '../../registry/vui/ui/mockup'
import { NavMenu } from '../../registry/vui/ui/nav-menu'
import { NavbarCenter, NavbarToggle } from '../../registry/vui/ui/navbar'
import { NumberField } from '../../registry/vui/ui/number-field'
import { OtpInput } from '../../registry/vui/ui/otp'
import { Pagination } from '../../registry/vui/ui/pagination'
import { Rating, RatingDisplay } from '../../registry/vui/ui/rating'
import { TextDiff } from '../../registry/vui/ui/text-diff'
import { Resizable, ResizablePanel } from '../../registry/vui/ui/resizable'
import { SkipLink } from '../../registry/vui/ui/skip-link'
import { Spinner } from '../../registry/vui/ui/spinner'
import { Stat } from '../../registry/vui/ui/stat'
import { Step, Steps } from '../../registry/vui/ui/steps'
import { Table, TableSelectAll, TableSortHeader } from '../../registry/vui/ui/table'
import { TextRotate } from '../../registry/vui/ui/text-rotate'
import { Textarea } from '../../registry/vui/ui/textarea'
import { ThemeToggle } from '../../registry/vui/ui/theme-toggle'
import { Timeline, TimelineItem } from '../../registry/vui/ui/timeline'
import { toast, Toaster } from '../../registry/vui/ui/toast'
import { VietQR } from '../../registry/vui/ui/vietqr'
import { VnFlag } from '../../registry/vui/ui/vn-flag'
import { ZodiacIcon } from '../../registry/vui/ui/zodiac'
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

/**
 * What stays Vietnamese in English: the can chi names of years, months and days, the holiday Tết, and
 * the name AnniversaryCard shows when it is given none. (A province and an amount in words have tests below.)
 */
const NAMES = /(?<!\p{L})(Giáp|Ất|Bính|Đinh|Mậu|Kỷ|Canh|Tân|Nhâm|Quý|Tý|Sửu|Dần|Mão|Thìn|Tỵ|Ngọ|Mùi|Thân|Dậu|Tuất|Hợi|Tết|Vạn Văn Phúc)(?!\p{L})/gu
/** Letters only Vietnamese has here: with a mark, or đ. */
const vietnamese = (text: string) => /\p{Mn}|đ/iu.test(text.replace(NAMES, '').normalize('NFD'))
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

type Case = [name: string, node: ReactNode, act?: () => Promise<unknown>]
/** Each component with its own words on the page; `act` brings out those that need a step. */
const CASES: Case[] = [
  ['Calendar', <Calendar key='x' defaultMonth={new Date(2026, 8, 1)} lunar holidays />],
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
  ['SkipLink', <SkipLink key='x' href='#content' />],
  ['NumberField', <NumberField key='x' label='Guests' defaultValue={2} />],
  ['Rating', <Rating key='x' legend='Score' />],
  ['RatingDisplay', <RatingDisplay key='x' value={4} />],
  ['TextDiff', <TextDiff key='x' label='Hours' before={'a\nb\nc\nd'} after={'a\nb\nc\ne'} context={0} />],
  ['TextDiff, words', <TextDiff key='x' label='Hours' view='words' before='a b' after='a c' />],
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
  ['Alert', <Alert key='x' tone='danger' title='Not saved' />],
  ['AvatarGroup', <AvatarGroup key='x' max={1}><Avatar name='An' /><Avatar name='Binh' /><Avatar name='Chi' /></AvatarGroup>],
  ['Breadcrumb', <Breadcrumb key='x' items={[{ label: 'Home', href: '/' }, { label: 'Here' }]} />],
  ['Carousel', <Carousel key='x' label='Photos'><p>1</p><p>2</p></Carousel>],
  ['CauDoi', <CauDoi key='x' lines={['a', 'b']} />],
  ['Command', <Command key='x' open items={[{ value: 'a', label: 'A' }]} />],
  ['Command, nothing found', <Command key='x' open items={[]} />],
  ['Command, loading', <Command key='x' open items={[]} loading />],
  ['Countdown', <Countdown key='x' to={0} label='Time left' />],
  ['Dialog', <Dialog key='x' open><DialogContent><DialogTitle>Title</DialogTitle></DialogContent></Dialog>],
  ['Drawer', <Drawer key='x' open><DrawerContent><DrawerTitle>Title</DrawerTitle></DrawerContent></Drawer>],
  ['Dock', <Dock key='x' />],
  ['HoaGiapPicker', <HoaGiapPicker key='x' legend='Year' today={2026} />],
  ['HoverGallery', <HoverGallery key='x' label='Photos' images={[{ src: 'a.jpg', alt: 'A' }, { src: 'b.jpg', alt: 'B', name: 'b' }]} />],
  ['LichBloc', <LichBloc key='x' defaultDate={new Date(2026, 5, 10)} navigation />],
  ['LiXi', <LiXi key='x' />],
  ['MeritCard', <MeritCard key='x' name='An' />],
  ['MockupCode', <MockupCode key='x'>x</MockupCode>],
  ['NavMenu', <NavMenu key='x' />],
  ['Navbar', <div key='x'><NavbarCenter /><NavbarToggle /></div>],
  ['Resizable', <Resizable key='x'><ResizablePanel>a</ResizablePanel><ResizablePanel>b</ResizablePanel></Resizable>],
  ['Spinner', <Spinner key='x' />],
  ...(['up', 'down', 'flat'] as const).map((trend): Case => [`Stat, ${trend}`, <Stat key='x' label='Total' value={1} trend={trend} />]),
  ['Steps', <Steps key='x'><Step title='One' status='done' /><Step title='Two' status='danger' /></Steps>],
  ['TextRotate', <TextRotate key='x' words={['one', 'two', 'three']} />],
  ['ThemeToggle', <ThemeToggle key='x' />],
  ['ThemeToggle, bronze drum', <ThemeToggle key='x' variant='trong-dong' />],
  ['Timeline', <Timeline key='x'><TimelineItem title='One' status='done' /></Timeline>],
  ['Toaster', <Toaster key='x' />, async () => {
    await act(async () => void toast({ title: 'Saved' }))
    await until(() => document.querySelector('.vui-toast'), 'the toast')
  }],
  ['VietQR', <VietQR key='x' bin='970415' bankName='VietinBank' account='1111' accountName='AN' amount={1000} memo='hi' />],
  ['VnFlag', <VnFlag key='x' />],
  ['ZodiacIcon', <ZodiacIcon key='x' year={2028} />],
  // A birthday before Tết and one after it, and none
  ['AgeCard', <AgeCard key='x' defaultValue={new Date(1990, 0, 20)} />],
  ['AgeCard, after Tết', <AgeCard key='x' defaultValue={new Date(1990, 5, 20)} />],
  ['AgeCard, no birthday', <AgeCard key='x' defaultValue={null} />],
  // The 30th of a short month; a leap month; a year with the month twice; the day itself
  ['AnniversaryCard', <AnniversaryCard key='x' defaultValue={{ month: 3, day: 30 }} today={new Date(2027, 0, 1)} />],
  ['AnniversaryCard, leap', <AnniversaryCard key='x' defaultValue={{ month: 5, day: 12, leap: true }} today={new Date(2028, 1, 1)} />],
  ['AnniversaryCard, today', <AnniversaryCard key='x' defaultValue={{ month: 3, day: 10 }} today={new Date(2027, 3, 16)} />],
  ['LunarConverter', <LunarConverter key='x' defaultValue={new Date(2027, 1, 6)} />],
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

test('words passed by hand win over the provider, in the other components too', async () => {
  await mount(
    <VuiProvider locale='en'>
      <Alert title='A' toneLabel='own-1' />
      <Breadcrumb items={[]} label='own-2' />
      <CauDoi lines={['a', 'b']} label='own-3' />
      <Countdown to={0} label='own-4' labels={{ days: 'own-5' }} />
      <Dock label='own-6' />
      <NavMenu label='own-7' />
      <Resizable labels={{ resize: 'own-8' }}>
        <ResizablePanel>a</ResizablePanel>
        <ResizablePanel>b</ResizablePanel>
      </Resizable>
      <Spinner label='own-9' />
      <Stat label='A' value={1} trend='up' trendText='own-10' />
      <Steps labels={{ done: 'own-11' }}>
        <Step title='A' status='done' />
        <Step title='B' status='done' statusText='own-12' />
      </Steps>
      <Timeline labels={{ done: 'own-13' }}>
        <TimelineItem title='A' status='done' />
      </Timeline>
      <VietQR bin='970415' account='1' labels={{ account: 'own-14' }} />
      <VnFlag label='own-15' />
      <AgeCard title='own-16' defaultValue={null} />
      <LunarConverter title='own-17' />
    </VuiProvider>
  )
  const seen = words().join(' ')
  for (let n = 1; n <= 17; n++) expect(seen).toMatch(new RegExp(`own-${n}(?!\\d)`))
  expect(words().filter(vietnamese)).toEqual([])
})

test('`locale` of LichBloc and Resizable wins over the provider', async () => {
  await mount(
    <VuiProvider locale='en'>
      <LichBloc defaultDate={new Date(2026, 5, 10)} locale='vi' />
    </VuiProvider>
  )
  expect(words().some(vietnamese)).toBe(true)
  await cleanup()
  await mount(
    <VuiProvider locale='en'>
      <Resizable locale='vi'>
        <ResizablePanel>a</ResizablePanel>
        <ResizablePanel>b</ResizablePanel>
      </Resizable>
    </VuiProvider>
  )
  expect(words().some(vietnamese)).toBe(true)
})

test('the lunar date converter says in both languages why a lunar date does not exist', () => {
  const missing = [
    { year: 2027, month: 3, day: 30, leap: false },
    { year: 2026, month: 5, day: 1, leap: true },
    { year: 2025, month: 5, day: 1, leap: true },
    { year: 1800, month: 1, day: 1, leap: false }
  ]
  for (const lunar of missing) {
    expect(vietnamese(solarOfLunar(lunar).error!)).toBe(true)
    expect(vietnamese(solarOfLunar(lunar, 'en').error!)).toBe(false)
  }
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
