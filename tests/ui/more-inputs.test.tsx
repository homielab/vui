// The fields made from InputGroup, and the parts that came with them: what a person does, and what the form gets.
import { afterEach, expect, test } from 'bun:test'
import { act, useState } from 'react'

import { VuiProvider } from '../../registry/vui/lib/locale'
import { docGio } from '../../registry/vui/lib/vi'
import {
  ColorPicker,
  parseHex,
  VUI_SWATCHES
} from '../../registry/vui/ui/color-picker'
import { CopyButton } from '../../registry/vui/ui/copy-button'
import {
  DescriptionItem,
  DescriptionList
} from '../../registry/vui/ui/description-list'
import { InputGroup, InputGroupButton } from '../../registry/vui/ui/input-group'
import { EventCalendar } from '../../registry/vui/ui/event-calendar'
import { ImageGallery } from '../../registry/vui/ui/lightbox'
import { MentionInput } from '../../registry/vui/ui/mention-input'
import { Meter } from '../../registry/vui/ui/meter'
import { PasswordInput } from '../../registry/vui/ui/password-input'
import { QrCode } from '../../registry/vui/ui/qr-code'
import { RangeSlider } from '../../registry/vui/ui/range-slider'
import { NavMenuItem } from '../../registry/vui/ui/nav-menu'
import { SearchInput } from '../../registry/vui/ui/search-input'
import {
  Sidebar,
  SidebarBody,
  SidebarHeader,
  SidebarNav,
  SidebarTitle,
  SidebarTrigger
} from '../../registry/vui/ui/sidebar'
import { TagsInput } from '../../registry/vui/ui/tags-input'
import { TimePicker } from '../../registry/vui/ui/time-picker'
import {
  Toolbar,
  ToolbarButton,
  ToolbarToggle
} from '../../registry/vui/ui/toolbar'
import { Tour } from '../../registry/vui/ui/tour'
import tokens from '../../dist/tokens.json'
import { blur, cleanup, click, focus, mount, press, type, until } from './dom'

afterEach(cleanup)

const field = (host: ParentNode) =>
  host.querySelector<HTMLInputElement>('.vui-input-group-input')!
const sent = (host: ParentNode) =>
  [...new FormData(host.querySelector('form')!).entries()].map(
    ([name, value]) => `${name}=${value}`
  )
const named = (name: string) =>
  [...document.querySelectorAll<HTMLElement>('button, [role=button]')].find(
    (el) => (el.getAttribute('aria-label') ?? el.textContent) === name
  )

test('InputGroup: the unit is read with the field, an error takes the place of the hint, a hidden label stays a label', async () => {
  const host = await mount(
    <InputGroup
      label='Cân nặng'
      hideLabel
      suffix='kg'
      prefix={<InputGroupButton aria-label='Đổi'>x</InputGroupButton>}
      hint='Khi đói'
      error='Nhập số'
    />
  )
  const input = field(host)
  const described = input
    .getAttribute('aria-describedby')!
    .split(' ')
    .map((id) => document.getElementById(id)!.textContent)
  expect(described).toEqual(['kg', 'Nhập số'])
  expect(input.getAttribute('aria-invalid')).toBe('true')
  expect(host.querySelector('label')!.className).toContain('vui-sr-only')
  expect(input.labels![0].textContent).toBe('Cân nặng')
})

test('PasswordInput: shows and hides, ticks the rules, hides again when sent and on reset', async () => {
  const host = await mount(
    <form onSubmit={(event) => event.preventDefault()}>
      <PasswordInput
        label='Mật khẩu'
        name='pw'
        rules={[{ label: 'Ít nhất 8 ký tự', test: (p) => p.length >= 8 }]}
      />
    </form>
  )
  const input = field(host)
  const rule = host.querySelector('li')!
  expect([input.type, rule.hasAttribute('data-met')]).toEqual([
    'password',
    false
  ])
  await type(input, 'mot hai ba')
  expect(rule.hasAttribute('data-met')).toBe(true)
  await click(named('Hiện mật khẩu')!)
  expect([
    input.type,
    named('Hiện mật khẩu')!.getAttribute('aria-pressed')
  ]).toEqual(['text', 'true'])
  await act(async () => host.querySelector('form')!.requestSubmit())
  expect(input.type).toBe('password')
  await act(async () => host.querySelector('form')!.reset())
  expect(rule.hasAttribute('data-met')).toBe(false)
})

test('SearchInput: asks once typing stops, at once on Enter and when cleared, never twice for the same words', async () => {
  const asked: string[] = []
  const host = await mount(
    <SearchInput label='Tìm' delay={20} onSearch={(text) => asked.push(text)} />
  )
  const input = field(host)
  await type(input, 'ph')
  await type(input, 'phở')
  expect(asked).toEqual([])
  await until(() => asked.length, 'the search')
  await press('Enter')
  expect(asked).toEqual(['phở'])
  await type(input, 'phở bò')
  await press('Enter')
  await press('Escape')
  expect([input.value, ...asked]).toEqual(['', 'phở', 'phở bò', ''])
  await type(input, 'x')
  await click(named('Xoá chữ đang tìm')!)
  expect([input.value, document.activeElement === input]).toEqual(['', true])
})

test('SearchInput: words emptied from outside can be asked for again', async () => {
  const asked: string[] = []
  function Search() {
    const [text, setText] = useState('')
    return (
      <>
        <SearchInput
          label='Tìm'
          value={text}
          onValueChange={setText}
          onSearch={(words) => asked.push(words)}
        />
        <button type='button' onClick={() => setText('')}>
          Bỏ lọc
        </button>
      </>
    )
  }
  const host = await mount(<Search />)
  await type(field(host), 'chè')
  await press('Enter')
  await click(named('Bỏ lọc')!)
  await type(field(host), 'chè')
  await press('Enter')
  expect(asked).toEqual(['chè', 'chè'])
})

test('MentionInput: resetting the form brings back the first text', async () => {
  const host = await mount(
    <form>
      <MentionInput
        label='Lời nhắn'
        name='loi'
        people={[]}
        defaultValue='Chào'
      />
    </form>
  )
  await type(host.querySelector('textarea')!, 'Khác')
  expect(sent(host)).toEqual(['loi=Khác'])
  await act(async () => host.querySelector('form')!.reset())
  expect(sent(host)).toEqual(['loi=Chào'])
})

test('EventCalendar, week: an event over several days is handed back as it was given', async () => {
  const trip = {
    id: 'a',
    title: 'Về quê',
    start: new Date(2026, 1, 17, 8),
    end: new Date(2026, 1, 19, 17)
  }
  const pressed: unknown[] = []
  await mount(
    <EventCalendar
      events={[trip]}
      defaultDate={trip.start}
      defaultView='week'
      onEventClick={(event) => pressed.push(event)}
    />
  )
  await click(document.querySelector('.vui-events-long .vui-event')!)
  expect(pressed[0]).toBe(trip)
})

test('TagsInput: Enter, comma and blur add; doubles are dropped; Backspace takes back; the form gets one value each', async () => {
  const host = await mount(
    <form>
      <TagsInput
        label='Nhãn'
        name='tag'
        defaultValue={['Tết']}
        max={4}
        required
      />
    </form>
  )
  const input = field(host)
  await type(input, 'lễ hội')
  await press('Enter')
  await type(input, 'phở, LỄ HỘI,')
  await type(input, 'bún')
  await blur(input)
  expect(sent(host)).toEqual(['tag=Tết', 'tag=lễ hội', 'tag=phở', 'tag=bún'])
  await type(input, 'thừa')
  await press('Enter')
  expect(host.querySelector('[role=alert]')!.textContent).toContain('4')
  expect(input.value).toBe('thừa')
  await type(input, '')
  await press('Backspace')
  await click(named('Bỏ lễ hội')!)
  expect(sent(host)).toEqual(['tag=Tết', 'tag=phở'])
  await act(async () => host.querySelector('form')!.reset())
  expect(sent(host)).toEqual(['tag=Tết'])
})

test('docGio reads a time as people write it', () => {
  const cases: [string, string | null][] = [
    ['8h30', '08:30'],
    ['8:30', '08:30'],
    ['830', '08:30'],
    ['0830', '08:30'],
    ['20.15', '20:15'],
    ['8', '08:00'],
    ['8 giờ', '08:00'],
    ['8 giờ 5 phút', '08:05'],
    ['8:30 tối', '20:30'],
    ['1 giờ trưa', '13:00'],
    ['11 giờ trưa', '11:00'],
    ['12:15 SA', '00:15'],
    ['12 pm', '12:00'],
    ['9PM', '21:00'],
    ['20h tối', '20:00'],
    ['24:00', null],
    ['8:75', null],
    ['', null],
    ['mai', null],
    ['13 sáng', null]
  ]
  for (const [text, time] of cases)
    expect([text, docGio(text)]).toEqual([text, time])
})

test('TimePicker: a typed time becomes HH:mm, one out of hours is refused in words, ↓ opens the list', async () => {
  const host = await mount(
    <form>
      <TimePicker
        label='Giờ hẹn'
        name='gio'
        min='08:00'
        max='17:00'
        isTimeDisabled={(time) => time === '09:00'}
      />
    </form>
  )
  const input = field(host)
  await type(input, '8h30')
  await blur(input)
  expect(sent(host)).toEqual(['gio=08:30'])
  for (const [text, words] of [
    ['7h', '08:00'],
    ['18:00', '17:00'],
    ['9h', 'không chọn được'],
    ['abc', 'ví dụ']
  ]) {
    await type(input, text)
    expect(input.validity.customError).toBe(true)
    expect(input.validationMessage).toContain(words)
    expect(host.querySelector('[role=alert]')).toBeNull()
    // Said on leaving, and the person is let go
    await blur(input)
    expect(host.querySelector('[role=alert]')!.textContent).toContain(words)
    expect(document.activeElement).not.toBe(input)
  }
  await type(input, '10h')
  await press('ArrowDown')
  const items = await until(
    () =>
      document.querySelectorAll('[role=menuitemradio]').length
        ? [...document.querySelectorAll<HTMLElement>('[role=menuitemradio]')]
        : null,
    'the list'
  )
  expect([
    items[0].textContent,
    items.at(-1)!.textContent,
    items.length
  ]).toEqual(['08:00', '17:00', 19])
  expect(
    items
      .find((item) => item.textContent === '10:00')!
      .getAttribute('aria-checked')
  ).toBe('true')
  await until(
    () => document.activeElement?.textContent === '10:00',
    'focus on the chosen time'
  )
  await click(items[1])
  expect(input.value).toBe('08:30')
})

test('RangeSlider: two named thumbs, both numbers in the form', async () => {
  const host = await mount(
    <form>
      <RangeSlider
        label='Giá'
        name='gia'
        min={0}
        max={50}
        defaultValue={[10, 30]}
        format={(v) => `${v} tr`}
      />
    </form>
  )
  const thumbs = [
    ...host.querySelectorAll<HTMLInputElement>('input[type=range]')
  ]
  expect(
    thumbs.map((thumb) => [
      thumb.getAttribute('aria-label'),
      thumb.getAttribute('aria-valuetext')
    ])
  ).toEqual([
    ['Từ', '10 tr'],
    ['Đến', '30 tr']
  ])
  expect(host.querySelector('.vui-slider-value')!.textContent).toBe(
    '10 tr – 30 tr'
  )
  expect(sent(host)).toEqual(['gia=10', 'gia=30'])
})

test('ColorPicker: hex is tidied, a wrong one is refused, swatches and arrows choose', async () => {
  expect([parseHex('A31'), parseHex('#A8231A '), parseHex('#12')]).toEqual([
    '#aa3311',
    '#a8231a',
    null
  ])
  const seen: string[] = []
  const host = await mount(
    <ColorPicker label='Màu' onValueChange={(color) => seen.push(color)} />
  )
  const input = field(host)
  await type(input, 'A31')
  await blur(input)
  expect(input.value).toBe('#aa3311')
  await type(input, 'đỏ')
  expect(input.validity.customError).toBe(true)
  await type(input, '#808080')
  await blur(input)
  await click(named('Chọn màu')!)
  const hue = await until(
    () => document.querySelector<HTMLInputElement>('.vui-color-hue'),
    'the popover'
  )
  const saturation = document.querySelector<HTMLInputElement>(
    '.vui-color-thumb input'
  )!
  await focus(saturation)
  await press('ArrowRight')
  expect(seen.at(-1)).not.toBe('#808080')
  expect(hue).toBeTruthy()
  await click(named('Chàm')!)
  expect([input.value, named('Chàm')!.getAttribute('aria-pressed')]).toEqual([
    '#3a5f87',
    'true'
  ])
})

test('the swatches are the nine hues of the tokens', () => {
  const light = tokens.themes.light as Record<string, string | number>
  const hues = [
    'son',
    'gach',
    'vang',
    'lua',
    'bich',
    'cham',
    'sen',
    'ngoc',
    'then'
  ].map((hue) => light[`vui-color-${hue}-600`])
  for (const list of Object.values(VUI_SWATCHES))
    expect(list.map((one) => one.value)).toEqual(hues as string[])
})

test('Toolbar: one Tab stop, arrows move, a toggle stays pressed', async () => {
  const host = await mount(
    <Toolbar aria-label='Định dạng'>
      <ToolbarToggle>Đậm</ToolbarToggle>
      <ToolbarButton icon={<i />} aria-label='Xoá' />
    </Toolbar>
  )
  const [bold, remove] = host.querySelectorAll<HTMLElement>('button')
  expect([
    bold.tabIndex,
    remove.tabIndex,
    remove.hasAttribute('data-icon'),
    bold.dataset.variant
  ]).toEqual([0, -1, true, 'quiet'])
  await click(bold)
  expect(bold.getAttribute('aria-pressed')).toBe('true')
  await press('ArrowRight')
  expect(document.activeElement).toBe(remove)
})

test('Sidebar: the trigger folds it and the menu inside, and says so; kept outside, it only asks', async () => {
  const asked: boolean[] = []
  const host = await mount(
    <>
      <Sidebar>
        <SidebarHeader>
          <SidebarTitle>Quán Sen</SidebarTitle>
          <SidebarTrigger />
        </SidebarHeader>
        <SidebarBody>
          <SidebarNav>
            <NavMenuItem href='#'>Tổng quan</NavMenuItem>
          </SidebarNav>
        </SidebarBody>
      </Sidebar>
      <Sidebar
        collapsed={false}
        onCollapsedChange={(to) => asked.push(to)}
        side='end'
        label='Chi tiết'>
        <SidebarTrigger />
      </Sidebar>
    </>
  )
  const [own, kept] = host.querySelectorAll<HTMLElement>('.vui-sidebar')
  const [fold, ask] = host.querySelectorAll<HTMLElement>('button')
  const menu = own.querySelector('.vui-nav-menu')!
  expect([
    own.getAttribute('aria-label'),
    fold.getAttribute('aria-controls'),
    fold.getAttribute('aria-expanded')
  ]).toEqual(['Thanh bên', own.id, 'true'])
  expect([
    own.hasAttribute('data-collapsed'),
    menu.hasAttribute('data-collapsed')
  ]).toEqual([false, false])
  await click(fold)
  expect([
    own.hasAttribute('data-collapsed'),
    menu.hasAttribute('data-collapsed'),
    fold.getAttribute('aria-expanded')
  ]).toEqual([true, true, 'false'])
  expect(own.querySelector('.vui-nav-menu-item')!.getAttribute('title')).toBe(
    'Tổng quan'
  )
  await click(fold)
  expect(own.hasAttribute('data-collapsed')).toBe(false)
  await click(ask)
  expect([
    asked,
    kept.hasAttribute('data-collapsed'),
    kept.dataset.side,
    kept.getAttribute('aria-label')
  ]).toEqual([[true], false, 'end', 'Chi tiết'])
})

test('CopyButton: copies, says so, and says when it could not', async () => {
  const copied: string[] = []
  let refuse = false
  const own = Object.getOwnPropertyDescriptor(navigator, 'clipboard')
  Object.defineProperty(navigator, 'clipboard', {
    configurable: true,
    value: {
      writeText: async (text: string) =>
        refuse ? Promise.reject(new Error('no')) : void copied.push(text)
    }
  })
  try {
    const host = await mount(
      <CopyButton
        iconOnly
        value={async () => 'DH-1024'}
        aria-label='Chép mã đơn'
      />
    )
    const status = host.querySelector('[role=status]')!
    await click(named('Chép mã đơn')!)
    expect([...copied, status.textContent]).toEqual(['DH-1024', 'Đã chép'])
    refuse = true
    await click(named('Chép mã đơn')!)
    expect(status.textContent).toContain('Không chép được')
  } finally {
    if (own) Object.defineProperty(navigator, 'clipboard', own)
  }
})

test('Meter, DescriptionList, QrCode: the words behind the picture', async () => {
  const quiet = console.error
  console.error = () => {}
  const host = await mount(
    <>
      <Meter
        label='Kho'
        value={95}
        levels={[
          { from: 0, tone: 'success', label: 'Còn rộng' },
          { from: 90, tone: 'danger', label: 'Gần hết' }
        ]}
      />
      <DescriptionList>
        <DescriptionItem term='Mã'>DH-1024</DescriptionItem>
        <DescriptionItem term='Ghi chú' />
      </DescriptionList>
      <QrCode value='https://vui.homielab.com' label='Mở trang Vietnam UI' />
      <QrCode value={'x'.repeat(500)} label='Dài' />
    </>
  )
  console.error = quiet
  const meter = host.querySelector('[role=meter]')!
  expect([
    meter.getAttribute('aria-valuetext'),
    meter.parentElement!.dataset.tone
  ]).toEqual(['95%, Gần hết', 'danger'])
  expect([...host.querySelectorAll('dd')].map((dd) => dd.textContent)).toEqual([
    'DH-1024',
    '–'
  ])
  expect(
    host.querySelector('svg.vui-qr-code')!.getAttribute('aria-label')
  ).toBe('Mở trang Vietnam UI')
  expect(host.querySelector('.vui-qr-code[data-empty]')!.textContent).toContain(
    'Không tạo được'
  )
})

test('Tour: walks through the steps, Esc skips, only the last step finishes, a missing target does not break it', async () => {
  const log: string[] = []
  function Page() {
    const [open, setOpen] = useState(true)
    return (
      <>
        <button id='tim'>Tìm</button>
        <button onClick={() => setOpen(true)}>Xem lại</button>
        <Tour
          open={open}
          onOpenChange={(next) => {
            log.push(`open ${next}`)
            setOpen(next)
          }}
          onFinish={() => log.push('finish')}
          steps={[
            {
              target: '#tim',
              title: 'Tìm ở đây',
              children: 'Gõ không dấu cũng được.'
            },
            { target: '#khong-co', title: 'Xong rồi' }
          ]}
        />
      </>
    )
  }
  await mount(<Page />)
  const title = (text: string) =>
    until(
      () => document.querySelector('.vui-tour')?.textContent?.includes(text),
      text
    )
  await title('Tìm ở đây')
  expect(
    document.querySelector<HTMLElement>('.vui-tour-light')!.style.top
  ).not.toBe('')
  await click(named('Tiếp')!)
  await title('Xong rồi')
  await click(named('Xong')!)
  expect(log).toEqual(['finish', 'open false'])
  await click(named('Xem lại')!)
  await title('Tìm ở đây')
  await click(named('Bỏ qua')!)
  expect(log).toEqual(['finish', 'open false', 'open false'])
})

test('ImageGallery: opens the picture pressed, arrows go round, Esc closes', async () => {
  const host = await mount(
    <ImageGallery
      images={[
        { src: '/a.webp', alt: 'Mái đình', caption: 'Đình Chu Quyến' },
        { src: '/b.webp', alt: 'Đầm sen' }
      ]}
    />
  )
  await click(host.querySelectorAll('button')[1])
  const box = await until(
    () => document.querySelector('.vui-lightbox'),
    'the lightbox'
  )
  const shown = () => box.querySelector('img')!.alt
  expect(shown()).toBe('Đầm sen')
  await press('ArrowRight')
  expect([
    shown(),
    box.querySelector('figcaption')!.textContent,
    box.querySelector('[role=status]')!.textContent
  ]).toEqual(['Mái đình', 'Đình Chu Quyến', '1 trên 2'])
  await press('Escape')
  await until(
    () => !document.querySelector('.vui-lightbox'),
    'the lightbox to close'
  )
})

test('their own words in English', async () => {
  const quiet = console.error
  console.error = () => {}
  const host = await mount(
    <VuiProvider locale='en'>
      <PasswordInput label='Password' />
      <SearchInput label='Search' defaultValue='x' />
      <TagsInput label='Tags' defaultValue={['a']} />
      <TimePicker label='Time' />
      <ColorPicker label='Colour' />
      <RangeSlider label='Price' />
      <CopyButton value='x' />
      <Sidebar>
        <SidebarTrigger />
      </Sidebar>
      <QrCode value={'x'.repeat(500)} label='Too long' />
      <ImageGallery images={[{ src: '/a.webp', alt: 'Roof' }]} />
      <Tour
        open
        onOpenChange={() => {}}
        steps={[{ title: 'Hello' }, { title: 'Bye' }]}
      />
    </VuiProvider>
  )
  console.error = quiet
  await until(() => document.querySelector('.vui-tour'), 'the tour')
  const names = [...document.querySelectorAll('button, input[type=range]')].map(
    (el) => el.getAttribute('aria-label') ?? el.textContent
  )
  for (const name of [
    'Show password',
    'Clear the search',
    'Remove a',
    'Choose a time',
    'Choose a colour',
    'From',
    'To',
    'Copy',
    'Sidebar',
    'See the picture large: Roof',
    'Skip',
    'Next'
  ])
    expect(names).toContain(name)
  expect(
    host.textContent + document.querySelector('.vui-tour')!.textContent!
  ).not.toMatch(/[ăâđêôơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹ]/)
})
