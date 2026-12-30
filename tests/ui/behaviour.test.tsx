// Behaviour of the interactive React components: what opens, what closes, where focus goes,
// what a key does, what a screen reader is told. Looks are covered elsewhere.
import { afterEach, expect, test } from 'bun:test'
import { act, useState } from 'react'

import { AgeCard } from '../../registry/vui/blocks/age-card'
import { AnniversaryCard } from '../../registry/vui/blocks/anniversary-card'
import { LunarConverter } from '../../registry/vui/blocks/lunar-converter'
import { AppShell } from '../../registry/vui/blocks/app-shell'
import { Dashboard } from '../../registry/vui/blocks/dashboard'
import { DataTable } from '../../registry/vui/blocks/data-table'
import { Footer } from '../../registry/vui/blocks/footer'
import { Hero } from '../../registry/vui/blocks/hero'
import { Landing } from '../../registry/vui/blocks/landing'
import { Pricing } from '../../registry/vui/blocks/pricing'
import { Breadcrumb } from '../../registry/vui/ui/breadcrumb'
import { Avatar } from '../../registry/vui/ui/avatar'
import { Button } from '../../registry/vui/ui/button'
import { SegmentBar } from '../../registry/vui/ui/segment-bar'
import { Divider } from '../../registry/vui/ui/divider'
import { Seal } from '../../registry/vui/ui/seal'
import { Tag } from '../../registry/vui/ui/tag'
import { VnFlag } from '../../registry/vui/ui/vn-flag'
import { SearchIcon } from '../../registry/vui/ui/icons'
import { VN_ICONS, VnIcon } from '../../registry/vui/ui/vn-icon'
import { LunarYear, ZODIAC_ANIMALS, ZodiacIcon } from '../../registry/vui/ui/zodiac'
import { HoaGiap, HoaGiapPicker, hoaGiapStart } from '../../registry/vui/ui/hoa-giap'
import { Calendar } from '../../registry/vui/ui/calendar'
import { LichBloc } from '../../registry/vui/ui/lich-bloc'
import { Menubar, MenubarCheckboxItem, MenubarContent, MenubarItem, MenubarMenu, MenubarSub, MenubarSubContent, MenubarSubTrigger, MenubarTrigger } from '../../registry/vui/ui/menubar'
import { Resizable, ResizablePanel, resizePanels } from '../../registry/vui/ui/resizable'
import { Checkbox } from '../../registry/vui/ui/checkbox'
import { CurrencyInput } from '../../registry/vui/ui/currency-input'
import { DatePicker } from '../../registry/vui/ui/date-picker'
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from '../../registry/vui/ui/dialog'
import { FileInput } from '../../registry/vui/ui/file-input'
import { CccdInput, PhoneInput } from '../../registry/vui/ui/id-input'
import { Input } from '../../registry/vui/ui/input'
import { Accordion, AccordionItem } from '../../registry/vui/ui/accordion'
import { List, ListItem } from '../../registry/vui/ui/list'
import { Step, Steps } from '../../registry/vui/ui/steps'
import { Timeline, TimelineItem } from '../../registry/vui/ui/timeline'
import { Join } from '../../registry/vui/ui/join'
import { Dock, DockItem } from '../../registry/vui/ui/dock'
import { Fab, FabAction } from '../../registry/vui/ui/fab'
import { Megamenu, MegamenuGroup, MegamenuLink } from '../../registry/vui/ui/megamenu'
import { HoverGallery } from '../../registry/vui/ui/hover-gallery'
import { Hover3D } from '../../registry/vui/ui/hover-3d'
import { TextRotate } from '../../registry/vui/ui/text-rotate'
import { ThemeToggle } from '../../registry/vui/ui/theme-toggle'
import { NavMenu, NavMenuGroup, NavMenuItem, NavMenuSub } from '../../registry/vui/ui/nav-menu'
import { NumberField } from '../../registry/vui/ui/number-field'
import { Combobox } from '../../registry/vui/ui/combobox'
import { AddressSelect, type AddressValue } from '../../registry/vui/ui/address-select'
import type { Ward } from '../../registry/vui/lib/vn-address'
import { Command, CommandTrigger } from '../../registry/vui/ui/command'
import { Collapsible, CollapsiblePanel, CollapsibleTrigger } from '../../registry/vui/ui/collapsible'
import { ContextMenu, ContextMenuContent, ContextMenuItem, ContextMenuTrigger } from '../../registry/vui/ui/context-menu'
import { Drawer, DrawerActions, DrawerContent, DrawerTitle, DrawerTrigger } from '../../registry/vui/ui/drawer'
import { DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger } from '../../registry/vui/ui/dropdown-menu'
import { Pagination } from '../../registry/vui/ui/pagination'
import { Popover, PopoverContent, PopoverDescription, PopoverTitle, PopoverTrigger } from '../../registry/vui/ui/popover'
import { RadioGroup } from '../../registry/vui/ui/radio-group'
import { Rating, RatingDisplay } from '../../registry/vui/ui/rating'
import { SkipLink } from '../../registry/vui/ui/skip-link'
import { Slider } from '../../registry/vui/ui/slider'
import { Switch } from '../../registry/vui/ui/switch'
import { Stat, Stats } from '../../registry/vui/ui/stat'
import { Textarea } from '../../registry/vui/ui/textarea'
import { Table, TableEmpty, TableLoadingRows, TableRow, TableSelectAll, TableSelectCell, TableSortHeader, type TableSort } from '../../registry/vui/ui/table'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../registry/vui/ui/tabs'
import { toast, Toaster } from '../../registry/vui/ui/toast'
import { Tree, type TreeNode } from '../../registry/vui/ui/tree'
import { VietQR } from '../../registry/vui/ui/vietqr'
import { blur, cleanup, click, focus, mount, press, referenced, type, until } from './dom'

afterEach(cleanup)

const $ = <T extends HTMLElement = HTMLElement>(selector: string) => document.querySelector<T>(selector)

test('Button: aria-disabled and loading ignore clicks and keep the button focusable', async () => {
  let clicks = 0
  let submits = 0
  const host = await mount(
    <form onSubmit={(event) => (event.preventDefault(), submits++)}>
      <Button id='on' onClick={() => clicks++}>a</Button>
      <Button id='off' aria-disabled onClick={() => clicks++}>b</Button>
      <Button id='busy' loading type='submit' onClick={() => clicks++}>c</Button>
    </form>
  )
  await click(host.querySelector('#on')!)
  expect(clicks).toBe(1)
  for (const id of ['#off', '#busy']) {
    const button = host.querySelector<HTMLButtonElement>(id)!
    await click(button)
    expect(button.disabled).toBe(false)
    expect(button.getAttribute('aria-disabled')).toBe('true')
    expect(document.activeElement).toBe(button)
  }
  expect(clicks).toBe(1)
  expect(submits).toBe(0)
  expect(host.querySelector('#busy')!.getAttribute('aria-busy')).toBe('true')
})

test('VnIcon: decoration by default, an image when it has a label', async () => {
  const host = await mount(
    <>
      <VnIcon id='beside' name={VN_ICONS[0]} />
      <VnIcon id='alone' name={VN_ICONS[1]} label='Phở' size={32} />
    </>
  )
  const beside = host.querySelector('#beside')!
  expect([beside.getAttribute('role'), beside.getAttribute('aria-hidden')]).toEqual([null, 'true'])
  const alone = host.querySelector('#alone') as unknown as SVGElement
  expect([alone.getAttribute('role'), alone.getAttribute('aria-label'), alone.getAttribute('aria-hidden')]).toEqual(['img', 'Phở', null])
  expect(alone.style.blockSize).toBe('32px')
  expect(alone.querySelector('path')!.getAttribute('d')).not.toBe(beside.querySelector('path')!.getAttribute('d'))
})

test('interface icons: decoration by default, an image when labelled, a heavier line when small', async () => {
  const host = await mount(
    <>
      <SearchIcon id='text' />
      <SearchIcon id='small' size={16} label='Tìm' />
      <SearchIcon id='own' size={16} strokeWidth={1} />
    </>
  )
  const at = (id: string, name: string) => host.querySelector(`#${id}`)!.getAttribute(name)
  expect([at('text', 'role'), at('text', 'aria-hidden')]).toEqual([null, 'true'])
  expect([at('small', 'role'), at('small', 'aria-label'), at('small', 'aria-hidden')]).toEqual(['img', 'Tìm', null])
  expect(Number(at('small', 'stroke-width'))).toBeGreaterThan(Number(at('text', 'stroke-width')))
  expect(at('own', 'stroke-width')).toBe('1')
})

test('importing one interface icon leaves the others out of the bundle', async () => {
  const root = new URL('../../', import.meta.url).pathname
  const entry = `${root}registry/vui/one-icon.tsx`
  const built = await Bun.build({
    entrypoints: [entry],
    files: { [entry]: "import { SearchIcon } from '@/registry/vui/ui/icons'\nconsole.log(SearchIcon)" },
    external: ['react', 'react/*'],
    tsconfig: `${root}registry/tsconfig.json`,
    minify: { syntax: true }
  })
  const code = await built.outputs[0].text()
  expect(code).toContain('SearchIcon')
  expect(code).not.toContain('Trash2Icon')
})

test('VnFlag: named on its own, hidden beside text, sized by width', async () => {
  const host = await mount(
    <>
      <VnFlag id='alone' />
      <VnFlag id='beside' decorative />
      <VnFlag id='big' size={48} label='Flag of Vietnam' />
    </>
  )
  const alone = host.querySelector('#alone')!
  expect([alone.getAttribute('role'), alone.getAttribute('aria-label'), alone.getAttribute('aria-hidden')]).toEqual(['img', 'Cờ Việt Nam', null])
  const beside = host.querySelector('#beside')!
  expect([beside.getAttribute('role'), beside.getAttribute('aria-label'), beside.getAttribute('aria-hidden')]).toEqual([null, null, 'true'])
  const big = host.querySelector('#big') as unknown as SVGElement
  expect(big.getAttribute('aria-label')).toBe('Flag of Vietnam')
  expect(big.style.inlineSize).toBe('48px')
  expect(big.getAttribute('viewBox')).toBe('0 0 30 20')
})

test('Tag, Seal and Divider: tone, size and variant are data attributes, not classes', async () => {
  const host = await mount(
    <>
      <Tag id='tag'>a</Tag>
      <Tag id='tone' tone='success'>b</Tag>
      <Seal id='seal'>1</Seal>
      <Seal id='big' size='lg'>2</Seal>
      <Divider id='line' />
      <Divider id='inlay' variant='inlay' />
    </>
  )
  const attrs = (id: string, name: string) => {
    const el = host.querySelector(id)!
    return [el.tagName, el.className, el.getAttribute(name)]
  }
  expect(attrs('#tag', 'data-tone')).toEqual(['SPAN', 'vui-tag', null])
  expect(attrs('#tone', 'data-tone')).toEqual(['SPAN', 'vui-tag', 'success'])
  expect(attrs('#seal', 'data-size')).toEqual(['SPAN', 'vui-seal', null])
  expect(attrs('#big', 'data-size')).toEqual(['SPAN', 'vui-seal', 'lg'])
  expect(attrs('#line', 'data-variant')).toEqual(['HR', 'vui-divider', null])
  expect(attrs('#inlay', 'data-variant')).toEqual(['DIV', 'vui-divider', 'inlay'])
})

test('Button: variant, size and icon-only are data attributes on .vui-btn, not classes', async () => {
  const host = await mount(
    <>
      <Button id='plain'>a</Button>
      <Button id='small' variant='danger' size='sm' className='mine'>b</Button>
      <Button id='icon' variant='secondary' size='lg' icon={<i />} aria-label='c' />
    </>
  )
  const attrs = (id: string) => {
    const button = host.querySelector(id)!
    return [button.className, button.getAttribute('data-variant'), button.getAttribute('data-size'), button.hasAttribute('data-icon')]
  }
  expect(attrs('#plain')).toEqual(['vui-btn', 'primary', null, false])
  expect(attrs('#small')).toEqual(['vui-btn mine', 'danger', 'sm', false])
  expect(attrs('#icon')).toEqual(['vui-btn', 'secondary', 'lg', true])
})

for (const [name, ui] of [
  ['Dialog', <Dialog key='d'><DialogTrigger id='open'>o</DialogTrigger><DialogContent><DialogTitle>t</DialogTitle><DialogDescription>d</DialogDescription></DialogContent></Dialog>],
  ['Drawer', <Drawer key='w'><DrawerTrigger id='open'>o</DrawerTrigger><DrawerContent><DrawerTitle>t</DrawerTitle></DrawerContent></Drawer>]
] as const) {
  test(`${name}: opens named by its title, Esc closes it and focus returns to the trigger`, async () => {
    await mount(ui)
    const trigger = $('#open')!
    expect($('[role="dialog"]')).toBeNull()
    await click(trigger)
    const dialog = await until(() => $('[role="dialog"]'), 'the dialog')
    expect(referenced(dialog, 'aria-labelledby')).toEqual(['t'])
    if (name === 'Dialog') expect(referenced(dialog, 'aria-describedby')).toEqual(['d'])
    await until(() => dialog.contains(document.activeElement), 'focus inside the dialog')
    await press('Escape')
    await until(() => !$('[role="dialog"]'), 'the dialog to close')
    await until(() => document.activeElement === trigger, 'focus back on the trigger')
  })
}

test('Popover: named by its title and described when there is one; by aria-label without a title', async () => {
  await mount(
    <>
      <Popover><PopoverTrigger id='a'>a</PopoverTrigger><PopoverContent id='pa'><PopoverTitle>t</PopoverTitle><PopoverDescription>d</PopoverDescription></PopoverContent></Popover>
      <Popover><PopoverTrigger id='b'>b</PopoverTrigger><PopoverContent id='pb' aria-label='n'>x</PopoverContent></Popover>
    </>
  )
  await click($('#a')!)
  const titled = await until(() => $('#pa'), 'the first popover')
  expect(titled.getAttribute('role')).toBe('dialog')
  expect(referenced(titled, 'aria-labelledby')).toEqual(['t'])
  expect(referenced(titled, 'aria-describedby')).toEqual(['d'])
  await press('Escape')
  await until(() => !$('#pa'), 'the first popover to close')
  await click($('#b')!)
  const labelled = await until(() => $('#pb'), 'the second popover')
  expect(labelled.getAttribute('aria-label')).toBe('n')
  expect(referenced(labelled, 'aria-labelledby')).toEqual([])
})

test('DropdownMenu: a label names its group, and is a plain heading outside one', async () => {
  let picked = 0
  await mount(
    <DropdownMenu>
      <DropdownMenuTrigger id='open'>o</DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuLabel id='loose'>l</DropdownMenuLabel>
        <DropdownMenuGroup id='group'>
          <DropdownMenuLabel>g</DropdownMenuLabel>
          <DropdownMenuItem id='item' onClick={() => picked++}>i</DropdownMenuItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
  const trigger = $('#open')!
  expect(trigger.getAttribute('aria-haspopup')).toBe('menu')
  await click(trigger)
  const menu = await until(() => $('[role="menu"]'), 'the menu')
  expect(trigger.getAttribute('aria-expanded')).toBe('true')
  expect(referenced($('#group')!, 'aria-labelledby')).toEqual(['g'])
  expect($('#loose')!.getAttribute('role')).toBeNull()
  expect(menu.contains($('#loose'))).toBe(true)
  await click($('#item')!)
  expect(picked).toBe(1)
  await until(() => !$('[role="menu"]'), 'the menu to close after a pick')
})

test('Tabs: arrow keys move to the next tab and show its panel', async () => {
  await mount(
    <Tabs defaultValue='a'>
      <TabsList aria-label='n'>
        <TabsTrigger value='a' id='ta'>a</TabsTrigger>
        <TabsTrigger value='b' id='tb'>b</TabsTrigger>
      </TabsList>
      <TabsContent value='a'>pa</TabsContent>
      <TabsContent value='b'>pb</TabsContent>
    </Tabs>
  )
  const [a, b] = [$('#ta')!, $('#tb')!]
  const shown = () => [...document.querySelectorAll('[role="tabpanel"]:not([hidden])')].map((p) => p.textContent).join()
  expect(a.getAttribute('aria-selected')).toBe('true')
  expect(shown()).toBe('pa')
  await focus(a)
  await press('ArrowRight')
  await until(() => document.activeElement === b && b.getAttribute('aria-selected') === 'true', 'the second tab to be selected')
  expect(a.getAttribute('aria-selected')).toBe('false')
  expect(shown()).toBe('pb')
  await press('ArrowLeft')
  await until(() => a.getAttribute('aria-selected') === 'true', 'the first tab to be selected again')
})

test('Toast: described by its text and by the other way to do its action', async () => {
  let undone = 0
  await mount(<Toaster />)
  await act(async () => void toast({ title: 't', description: 'd', action: { label: 'l', altText: 'alt', onClick: () => undone++ } }))
  const full = await until(() => $('.vui-toast'), 'the toast')
  expect(referenced(full, 'aria-describedby')).toEqual(['d', 'alt'])
  await click(full.querySelector('.vui-toast-action')!)
  expect(undone).toBe(1)
  await until(() => !$('.vui-toast'), 'the toast to close after its action')
  await act(async () => void toast({ title: 'only' }))
  const plain = await until(() => $('.vui-toast'), 'the second toast')
  expect(plain.hasAttribute('aria-describedby')).toBe(false)
})

test('Checkbox and Switch: Space changes the state and tells the handler', async () => {
  const seen: unknown[] = []
  await mount(
    <>
      <Checkbox id='c' label='c' hint='h' onChange={(event) => seen.push(event.currentTarget.checked)} />
      <Switch id='s' label='s' onCheckedChange={(on) => seen.push(on)} />
    </>
  )
  const [box, sw] = [$<HTMLInputElement>('#c')!, $<HTMLInputElement>('#s')!]
  expect(sw.getAttribute('role')).toBe('switch')
  expect(referenced(box, 'aria-describedby')).toEqual(['h'])
  await focus(box)
  await press(' ')
  expect(box.checked).toBe(true)
  await focus(sw)
  await press(' ')
  expect(sw.checked).toBe(true)
  await press(' ')
  expect(sw.checked).toBe(false)
  expect(seen).toEqual([true, true, false])
})

test('RadioGroup: one choice at a time, the handler gets the value, the group is named by its legend', async () => {
  const seen: string[] = []
  await mount(<RadioGroup legend='lg' options={[{ value: 'a', label: 'a' }, { value: 'b', label: 'b' }, { value: 'c', label: 'c', disabled: true }]} defaultValue='a' onValueChange={(v) => seen.push(v)} />)
  const group = $('[role="radiogroup"]')!
  const radios = [...group.querySelectorAll<HTMLInputElement>('input[type="radio"]')]
  expect(referenced(group, 'aria-labelledby')).toEqual(['lg'])
  expect(new Set(radios.map((r) => r.name)).size).toBe(1)
  expect(radios.map((r) => r.checked)).toEqual([true, false, false])
  await focus(radios[1])
  await press(' ')
  expect(radios.map((r) => r.checked)).toEqual([false, true, false])
  expect(seen).toEqual(['b'])
  expect(radios[2].disabled).toBe(true)
})

test('RadioGroup and Rating: onChange gets the native event of the radio, next to onValueChange', async () => {
  const seen: string[] = []
  const host = await mount(
    <>
      <RadioGroup
        legend='a'
        options={[{ value: 'x', label: 'x' }, { value: 'y', label: 'y' }]}
        onChange={(event) => seen.push(`event ${event.target.value}`)}
        onValueChange={(value) => seen.push(`value ${value}`)}
      />
      <Rating legend='b' onChange={(event) => seen.push(`event ${event.target.value}`)} />
    </>
  )
  const groups = [...host.querySelectorAll('[role="radiogroup"]')]
  await click(groups[0].querySelectorAll('input')[1])
  await click(groups[1].querySelectorAll('input')[3])
  expect(seen).toEqual(['event y', 'value y', 'event 4'])
})

test('Breadcrumb and Pagination: render swaps every link, as a function or an element, and keeps what the link was given', async () => {
  const host = await mount(
    <>
      <Breadcrumb id='fn' items={[{ label: 'a', href: '/a' }, { label: 'b' }]} render={({ href, children }) => <a href={href} data-router=''>{children}</a>} />
      <Breadcrumb id='el' items={[{ label: 'a', href: '/a' }, { label: 'b' }]} render={<a data-router='' />} />
      <Breadcrumb id='plain' items={[{ label: 'a', href: '/a' }, { label: 'b' }]} />
      <Pagination id='pages' page={2} total={3} href={(n) => `/p/${n}`} render={(props) => <a {...props} data-router='' />} />
    </>
  )
  for (const id of ['#fn', '#el', '#plain']) {
    const links = [...host.querySelectorAll<HTMLAnchorElement>(`${id} a`)]
    expect(links.map((a) => [a.getAttribute('href'), a.textContent, a.hasAttribute('data-router')])).toEqual([['/a', 'a', id !== '#plain']])
    expect(host.querySelector(`${id} [aria-current="page"]`)!.textContent).toBe('b')
  }
  const pages = [...host.querySelectorAll<HTMLAnchorElement>('#pages a')]
  expect(pages.every((a) => a.hasAttribute('data-router') && a.className === 'vui-page')).toBe(true)
  expect(pages.map((a) => a.getAttribute('href'))).toEqual(['/p/1', '/p/1', '/p/2', '/p/3', '/p/3'])
  expect(pages.map((a) => a.getAttribute('rel'))).toEqual(['prev', null, null, null, 'next'])
  expect(pages[2].getAttribute('aria-current')).toBe('page')
})

test('DatePicker: a typed date and a picked one give the same value, sent to the form as yyyy-mm-dd', async () => {
  const seen: Array<Date | null> = []
  const host = await mount(
    <form>
      <DatePicker id='d' label='l' name='day' onValueChange={(value) => seen.push(value)} />
    </form>
  )
  const input = host.querySelector<HTMLInputElement>('#d')!
  const sent = () => new FormData(host.querySelector('form')!).get('day')
  expect(sent()).toBe('')
  await type(input, '5/3/2026')
  await blur(input)
  expect(sent()).toBe('2026-03-05')
  expect(input.value).toBe('05/03/2026')
  expect(input.getAttribute('aria-invalid')).toBeNull()

  await click(host.querySelector('.vui-date-picker-trigger')!)
  const grid = await until(() => $('.vui-date-picker-popup [role="grid"]'), 'the calendar')
  const chosen = grid.querySelector('td[aria-selected="true"] button')!
  expect(chosen.textContent).toBe('5')
  const other = [...grid.querySelectorAll('button')].find((day) => day.textContent === '9')!
  await click(other)
  await until(() => !$('.vui-date-picker-popup'), 'the calendar to close after a pick')
  expect(sent()).toBe('2026-03-09')
  expect(input.value).toBe('09/03/2026')
  expect(seen.map((day) => day?.getDate())).toEqual([5, 9])

  await click(host.querySelector('.vui-date-picker-clear')!)
  expect(sent()).toBe('')
  expect(seen.at(-1)).toBeNull()
  expect(document.activeElement).toBe(input)
})

test('DatePicker: a date that can not be read, or outside min and max, is invalid with a message and is not sent', async () => {
  const host = await mount(
    <form>
      <DatePicker id='d' label='l' name='day' hint='h' defaultValue={new Date(2026, 1, 17)} min={new Date(2026, 0, 1)} />
    </form>
  )
  const input = host.querySelector<HTMLInputElement>('#d')!
  const sent = () => new FormData(host.querySelector('form')!).get('day')
  expect(sent()).toBe('2026-02-17')
  expect(referenced(input, 'aria-describedby')).toEqual(['h'])
  for (const wrong of ['31/02/2026', 'mai', '31/12/2025']) {
    await type(input, wrong)
    await blur(input)
    expect(input.getAttribute('aria-invalid')).toBe('true')
    expect(input.value).toBe(wrong)
    expect(sent()).toBe('')
    const alert = host.querySelector('[role="alert"]')!
    expect(alert.textContent!.length).toBeGreaterThan(0)
    expect(referenced(input, 'aria-describedby')).toEqual([alert.textContent!])
    expect(input.validity.valid).toBe(false)
  }
  await type(input, '01/01/2026')
  await blur(input)
  expect(input.getAttribute('aria-invalid')).toBeNull()
  expect(host.querySelector('[role="alert"]')).toBeNull()
  expect(input.validity.valid).toBe(true)
  expect(sent()).toBe('2026-01-01')
})

test('DatePicker: under an error of your own, a wrongly typed date still stops the form', async () => {
  const host = await mount(
    <form>
      <DatePicker id='d' label='l' name='day' error='e' defaultValue={new Date(2026, 1, 17)} />
    </form>
  )
  const input = host.querySelector<HTMLInputElement>('#d')!
  const form = host.querySelector('form')!
  expect(form.checkValidity()).toBe(true)
  await type(input, '31/02/2026')
  await blur(input)
  expect(host.querySelector('[role="alert"]')!.textContent).toBe('e')
  expect(input.validity.valid).toBe(false)
  expect(form.checkValidity()).toBe(false)
  expect(new FormData(form).get('day')).toBe('')
  await type(input, '18/02/2026')
  await blur(input)
  expect(form.checkValidity()).toBe(true)
  expect(new FormData(form).get('day')).toBe('2026-02-18')
})

test('DatePicker: the down arrow opens the calendar on the chosen day, Esc closes it and focus returns to the field', async () => {
  const host = await mount(<DatePicker id='d' label='l' defaultValue={new Date(2026, 1, 17)} />)
  const input = host.querySelector<HTMLInputElement>('#d')!
  await focus(input)
  await press('ArrowDown')
  const popup = await until(() => $('.vui-date-picker-popup'), 'the calendar')
  expect(popup.getAttribute('role')).toBe('dialog')
  expect(popup.getAttribute('aria-label')).toBeTruthy()
  const day = await until(() => (popup.contains(document.activeElement) ? (document.activeElement as HTMLElement) : null), 'focus in the calendar')
  expect(day.textContent).toBe('17')
  await press('Escape')
  await until(() => !$('.vui-date-picker-popup'), 'the calendar to close')
  await until(() => document.activeElement === input, 'focus back on the field')
})

test('DatePicker: a range takes two typed dates in either order and sends both ends', async () => {
  const host = await mount(
    <form>
      <DatePicker id='d' mode='range' label='l' startName='from' endName='to' />
    </form>
  )
  const [from, to] = host.querySelectorAll<HTMLInputElement>('.vui-date-picker-input')
  expect(referenced(host.querySelector('[role="group"]')!, 'aria-labelledby')).toEqual(['l'])
  await type(to, '20/02/2026')
  await blur(to)
  expect(from.getAttribute('aria-invalid')).toBe('true')
  await type(from, '25/02/2026')
  await blur(from)
  const data = new FormData(host.querySelector('form')!)
  expect([data.get('from'), data.get('to')]).toEqual(['2026-02-20', '2026-02-25'])
  expect([from.value, to.value]).toEqual(['20/02/2026', '25/02/2026'])
})

test('Join: an Input inside keeps its label and puts the field straight in the block', async () => {
  const host = await mount(
    <Join role='group' aria-label='g'>
      <Input id='q' label='n' />
      <Button>b</Button>
    </Join>
  )
  const input = host.querySelector<HTMLInputElement>('.vui-join > .vui-field > .vui-input')!
  expect(input.id).toBe('q')
  expect(host.querySelector('.vui-join > .vui-field > label')!.getAttribute('for')).toBe('q')
  expect(host.querySelector('.vui-join > .vui-btn')).not.toBeNull()
})

test('FileInput: dropped files follow accept and multiple, a disabled zone takes none', async () => {
  const files = [
    new File(['a'], 'a.png', { type: 'image/png' }),
    new File(['b'], 'b.txt', { type: 'text/plain' }),
    new File(['c'], 'c.PNG', { type: 'image/png' })
  ]
  const drop = async (zone: Element, type = 'drop') => {
    const event = new Event(type, { bubbles: true, cancelable: true })
    Object.assign(event, { dataTransfer: { files, dropEffect: 'copy' } })
    await act(async () => void zone.dispatchEvent(event))
  }
  let changes = 0
  const host = await mount(
    <form onChange={() => changes++}>
      <FileInput id='one' label='1' dropzone='d' accept='image/*' />
      <FileInput id='many' label='n' dropzone='d' accept='.png' multiple />
      <FileInput id='none' label='0' dropzone='d' accept='.pdf' />
      <FileInput id='off' label='x' dropzone='d' disabled />
    </form>
  )
  const zone = (id: string) => host.querySelector(`#${id}`)!.closest('.vui-dropzone')!
  const names = (id: string) => Array.from(host.querySelector<HTMLInputElement>(`#${id}`)!.files ?? [], (f) => f.name)

  await drop(zone('one'))
  expect(names('one')).toEqual(['a.png'])
  await drop(zone('many'))
  expect(names('many')).toEqual(['a.png', 'c.PNG'])
  await drop(zone('none'))
  expect(names('none')).toEqual([])
  expect(changes).toBe(2)

  await drop(zone('off'), 'dragover')
  expect(zone('off').hasAttribute('data-dragging')).toBe(false)
  await drop(zone('off'))
  expect(names('off')).toEqual([])
  await drop(zone('one'), 'dragover')
  expect(zone('one').hasAttribute('data-dragging')).toBe(true)
})

test('Textarea: a hint stays the description when error is false', async () => {
  const host = await mount(<Textarea label='l' hint='h' error={false} />)
  expect(referenced(host.querySelector('textarea')!, 'aria-describedby')).toEqual(['h'])
})

test('Form reset: Slider and the Textarea count go back to where they started', async () => {
  const host = await mount(
    <form>
      <Slider label='s' min={0} max={100} defaultValue={40} />
      <Textarea label='t' maxLength={10} showCount defaultValue='abc' />
    </form>
  )
  const slider = host.querySelector<HTMLInputElement>('.vui-slider')!
  const area = host.querySelector<HTMLTextAreaElement>('textarea')!
  const count = host.querySelector('.vui-field-count')!
  const before = { output: host.querySelector('output')!.textContent, count: count.textContent, fill: slider.style.getPropertyValue('--vui-slider-fill') }

  await type(slider, '90')
  await act(async () => {
    Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value')!.set!.call(area, 'abcdefg')
    area.dispatchEvent(new Event('input', { bubbles: true }))
  })
  expect(host.querySelector('output')!.textContent).not.toBe(before.output)
  expect(count.textContent).not.toBe(before.count)

  await act(async () => host.querySelector('form')!.reset())
  expect(slider.value).toBe('40')
  expect(host.querySelector('output')!.textContent).toBe(before.output)
  expect(slider.style.getPropertyValue('--vui-slider-fill')).toBe(before.fill)
  expect(count.textContent).toBe(before.count)
})

test('Calendar: a value with a time of day still marks its day, and a range its first day', async () => {
  const now = new Date()
  const host = await mount(
    <>
      <Calendar id='one' value={now} />
      <Calendar id='two' mode='range' value={{ start: new Date(2026, 1, 3, 15, 30), end: new Date(2026, 1, 5, 9) }} />
    </>
  )
  const today = host.querySelector('#one [aria-current="date"]')!
  expect(today.closest('td')!.getAttribute('aria-selected')).toBe('true')
  const marks = Array.from(host.querySelectorAll('#two td[data-range]'), (td) => td.getAttribute('data-range'))
  expect(marks).toEqual(['start', 'middle', 'end'])
  expect(host.querySelectorAll('#two td[aria-selected="true"]').length).toBe(3)
})

test('Calendar: the grid follows a controlled value and a controlled month', async () => {
  const asked: number[] = []
  function Demo() {
    const [value, setValue] = useState(new Date(2026, 1, 17))
    const [month, setMonth] = useState(new Date(2030, 0, 1))
    return (
      <>
        <button id='jump' onClick={() => setValue(new Date(2027, 6, 4))}>j</button>
        <button id='turn' onClick={() => setMonth(new Date(2031, 4, 1))}>t</button>
        <Calendar id='value' value={value} onValueChange={setValue} />
        <Calendar id='month' month={month} onMonthChange={(m) => asked.push(m.getMonth())} labels={{ nextMonth: 'next' }} />
      </>
    )
  }
  const host = await mount(<Demo />)
  const picked = (id: string) => host.querySelector(`#${id} td[aria-selected="true"] button`)?.textContent
  const count = (id: string) => host.querySelectorAll(`#${id} .vui-calendar-day`).length
  expect(picked('value')).toBe('17')
  expect(count('value')).toBe(28)
  await click(host.querySelector('#jump')!)
  expect(picked('value')).toBe('4')
  expect(count('value')).toBe(31)

  // Controlled month: the button asks, the grid waits for the prop
  const title = () => host.querySelector('#month .vui-calendar-title')!.textContent
  const before = title()
  await click(host.querySelector('#month [aria-label="next"]')!)
  expect(asked).toEqual([1])
  expect(title()).toBe(before)
  await click(host.querySelector('#turn')!)
  expect(title()).not.toBe(before)
  expect(host.querySelectorAll('#month .vui-calendar-day[tabindex="0"]').length).toBe(1)
})

test('Calendar: labels replace every word, the week can start on Sunday, month buttons at the limit keep focus', async () => {
  const host = await mount(
    <Calendar
      lunar
      defaultValue={new Date(2026, 1, 17)}
      min={new Date(2026, 1, 1)}
      weekStartsOn={0}
      labels={{
        prevYear: 'py',
        prevMonth: 'pm',
        nextMonth: 'nm',
        nextYear: 'ny',
        lunarMonth: (m, leap) => `M${m}${leap ? '+' : ''}`,
        lunarYear: (y) => `Y${y}`,
        lunarTitle: (months) => `T:${months}`,
        lunarDate: (d, m) => `D${d} ${m}`,
        lunarFirstDay: (m) => `F${m}`
      }}
    />
  )
  expect(Array.from(host.querySelectorAll('.vui-calendar-header button'), (b) => b.getAttribute('aria-label'))).toEqual(['py', 'pm', 'nm', 'ny'])
  expect(host.querySelector('.vui-calendar-subtitle')!.textContent).toBe('T:M12 Y2025 – M1 Y2026')
  // 17 February 2026 is the first day of the lunar year
  const tet = host.querySelector('td[aria-selected="true"] button')!
  expect(tet.getAttribute('aria-label')!.endsWith('D1 M1')).toBe(true)
  expect(tet.querySelector('.vui-calendar-lunar')!.textContent).toBe('F1')
  // 1 February 2026 is a Sunday: first column when the week starts on Sunday
  expect(host.querySelector('tbody tr')!.firstElementChild!.textContent).toStartWith('1')

  const back = host.querySelector<HTMLButtonElement>('[aria-label="pm"]')!
  expect(back.disabled).toBe(false)
  expect(back.getAttribute('aria-disabled')).toBe('true')
  const title = host.querySelector('.vui-calendar-title')!.textContent
  await click(back)
  expect(host.querySelector('.vui-calendar-title')!.textContent).toBe(title)
  expect(document.activeElement).toBe(back)
})

test('Calendar: holidays are marked, read with the date and listed under the grid; own days replace them', async () => {
  const host = await mount(
    <>
      <Calendar id='vn' defaultMonth={new Date(2026, 3, 1)} holidays />
      <Calendar id='own' locale='en' defaultMonth={new Date(2026, 3, 1)} holidays={[{ date: new Date(2026, 3, 12), name: 'Grandpa' }]} />
    </>
  )
  const marked = (id: string) => Array.from(host.querySelectorAll(`#${id} .vui-calendar-day[data-holiday]`), (b) => b.textContent)
  // April 2026: Hàn thực (3/3 lunar) on the 19th, Giỗ Tổ (10/3 lunar) on the 26th, and 30/4
  expect(marked('vn')).toEqual(['19', '26', '30'])
  const gioTo = host.querySelectorAll('#vn .vui-calendar-day')[25]
  expect(gioTo.getAttribute('aria-label')).toContain('Giỗ Tổ Hùng Vương')
  expect(host.querySelector('#vn .vui-calendar-holidays')!.getAttribute('aria-label')).toBeTruthy()
  expect(host.querySelectorAll('#vn .vui-calendar-holidays li').length).toBe(3)
  expect(marked('own')).toEqual(['12'])
  expect(host.querySelectorAll('#own .vui-calendar-day')[11].getAttribute('aria-label')).toContain('Grandpa')
  // No holidays asked for, no list
  const plain = await mount(<Calendar defaultMonth={new Date(2026, 3, 1)} />)
  expect(plain.querySelector('.vui-calendar-holidays')).toBeNull()
})

test('Calendar: right to left, the left arrow goes to the next day', async () => {
  const host = await mount(<Calendar defaultValue={new Date(2026, 1, 17)} style={{ direction: 'rtl' }} />)
  await focus(host.querySelector<HTMLElement>('.vui-calendar-day[tabindex="0"]')!)
  await press('ArrowLeft')
  expect(document.activeElement!.textContent).toBe('18')
  await press('ArrowRight')
  await press('ArrowRight')
  expect(document.activeElement!.textContent).toBe('16')
})

test('Tabs: a disabled tab says so in the markup the styles read, a vertical set carries its orientation', async () => {
  const host = await mount(
    <Tabs defaultValue='a' orientation='vertical'>
      <TabsList aria-label='n'>
        <TabsTrigger value='a'>a</TabsTrigger>
        <TabsTrigger value='b' disabled id='off'>b</TabsTrigger>
      </TabsList>
      <TabsContent value='a'>pa</TabsContent>
    </Tabs>
  )
  expect(host.querySelector('#off')!.matches(":is(:disabled, [aria-disabled='true'], [data-disabled])")).toBe(true)
  expect(host.querySelector('.vui-tabs')!.getAttribute('data-orientation')).toBe('vertical')
  expect(host.querySelector('[role=tablist]')!.getAttribute('aria-orientation')).toBe('vertical')
})

test('Timeline and Steps: what the marker shows is also said in words, and the words can be changed', async () => {
  const host = await mount(
    <>
      <Timeline aria-label='t'>
        <TimelineItem id='passed' status='done' time='1802' title='Đời thứ nhất' />
        <TimelineItem id='dated' status='done' statusText='past' time='1840' dateTime='1840' title='Second' />
        <TimelineItem id='now' status='current' title='Nay' />
      </Timeline>
      <Steps aria-label='s' variant='bac-thang' labels={{ danger: 'has an error' }}>
        <Step id='done' status='done' title='Một' />
        <Step id='bad' status='danger' current title='Hai' />
        <Step id='next' title='Ba' />
      </Steps>
    </>
  )
  const text = (id: string) => host.querySelector(`#${id}`)!.textContent
  expect(text('passed')).toBe('1802Đời thứ nhất, đã qua')
  expect(host.querySelector('#passed .vui-timeline-time')!.tagName).toBe('SPAN')
  expect(host.querySelector('#dated time')!.getAttribute('datetime')).toBe('1840')
  expect(text('dated')).toBe('1840Second, past')
  expect(text('now')).toBe('Nay')
  expect(text('done')).toBe('Một, đã xong')
  const bad = host.querySelector('#bad')!
  expect(bad.textContent).toBe('Hai, has an error')
  expect(bad.getAttribute('aria-current')).toBe('step')
  expect(bad.getAttribute('data-status')).toBe('danger')
  expect(host.querySelector('#next')!.hasAttribute('aria-current')).toBe(false)
  expect(host.querySelector('.vui-steps')!.getAttribute('data-variant')).toBe('bac-thang')
})

test('List: a disabled link row goes nowhere and says it is disabled; every current row is aria-current="page"', async () => {
  let clicks = 0
  const host = await mount(
    <List aria-label='l'>
      <ListItem title='Mở' href='/an' chevron current />
      <ListItem title='Khoá' href='/binh' onClick={() => clicks++} disabled />
      <ListItem title='Router' render={<a href='/chi' data-router />} disabled />
      <ListItem title='Thường' current />
    </List>
  )
  const rows = [...host.querySelectorAll('.vui-list-item')]
  expect(rows[0].getAttribute('href')).toBe('/an')
  expect(rows[0].getAttribute('aria-current')).toBe('page')
  expect(rows[0].querySelector('svg.vui-list-chevron[aria-hidden=true]')).not.toBeNull()
  for (const dead of [rows[1], rows[2]]) {
    expect(dead.tagName).toBe('A')
    expect(dead.hasAttribute('href')).toBe(false)
    expect(dead.getAttribute('aria-disabled')).toBe('true')
    expect(dead.getAttribute('role')).toBe('link')
  }
  await click(rows[1])
  expect(clicks).toBe(0)
  expect(rows[3].tagName).toBe('LI')
  expect(rows[3].getAttribute('aria-current')).toBe('page')
})

test('Accordion: the title is a level 3 heading unless told otherwise', async () => {
  const host = await mount(
    <Accordion>
      <AccordionItem title='Một'>a</AccordionItem>
      <AccordionItem title='Hai' headingLevel={2}>b</AccordionItem>
      <AccordionItem title='Ba' headingLevel={false}>c</AccordionItem>
    </Accordion>
  )
  const summaries = [...host.querySelectorAll('summary')]
  expect(summaries[0].querySelector('h3')!.textContent).toBe('Một')
  expect(summaries[1].querySelector('h2')!.textContent).toBe('Hai')
  expect(summaries[2].children.length).toBe(0)
})

test('Dock: a named navigation; the current place is aria-current="page", an item without href is a button', async () => {
  const host = await mount(
    <Dock>
      <DockItem href='/' icon={<svg />} current>Gia phả</DockItem>
      <DockItem icon={<svg />}>Thêm</DockItem>
    </Dock>
  )
  const nav = host.querySelector('nav')!
  expect(nav.getAttribute('aria-label')).toBeTruthy()
  const items = [...nav.querySelectorAll('li > .vui-dock-item')]
  expect(items.map((item) => item.tagName)).toEqual(['A', 'BUTTON'])
  expect(items[0].getAttribute('aria-current')).toBe('page')
  expect(items[1].hasAttribute('aria-current')).toBe(false)
  expect(items[1].getAttribute('type')).toBe('button')
  expect(items[0].querySelector('svg')!.closest('[aria-hidden="true"]')).toBeTruthy()
})

test('Fab: with actions the button opens their popover and each action closes it; alone it is a plain named button', async () => {
  let added = 0
  const host = await mount(
    <>
      <Fab label='Thêm'>
        <FabAction onClick={() => added++}>Thêm thành viên</FabAction>
        <FabAction>Thêm ảnh</FabAction>
      </Fab>
      <Fab label='Viết thư' data-testid='alone' />
    </>
  )
  const trigger = host.querySelector('.vui-fab-trigger')!
  const actions = host.querySelector('.vui-fab-actions')!
  expect(trigger.getAttribute('aria-label')).toBe('Thêm')
  expect(actions.hasAttribute('popover')).toBe(true)
  expect(actions.id).toBeTruthy()
  expect(trigger.getAttribute('popovertarget')).toBe(actions.id)
  expect(actions.getAttribute('aria-label')).toBe('Thêm')
  const buttons = [...actions.querySelectorAll('button')]
  expect(buttons.length).toBe(2)
  for (const button of buttons) {
    expect(button.getAttribute('popovertarget')).toBe(actions.id)
    expect(button.getAttribute('popovertargetaction')).toBe('hide')
  }
  expect(buttons[0].textContent).toBe('Thêm thành viên')
  await click(buttons[0])
  expect(added).toBe(1)
  const alone = host.querySelector('[data-testid="alone"]')!
  expect(alone.getAttribute('aria-label')).toBe('Viết thư')
  expect(alone.hasAttribute('popovertarget')).toBe(false)
  expect(host.querySelectorAll('.vui-fab-actions').length).toBe(1)
})

test('Megamenu: a button that controls its panel, not a menu; each column list is named by its title', async () => {
  const host = await mount(
    <ul>
      <Megamenu title='Gia phả'>
        <MegamenuGroup title='Cây gia phả'>
          <MegamenuLink href='/so-do' description='Cả họ trên một trang' current>Sơ đồ</MegamenuLink>
          <MegamenuLink href='/theo-doi'>Theo đời</MegamenuLink>
        </MegamenuGroup>
      </Megamenu>
    </ul>
  )
  const button = host.querySelector('li > button')!
  const panel = host.querySelector('.vui-megamenu')!
  expect(button.getAttribute('aria-expanded')).toBe('false')
  expect(button.getAttribute('aria-controls')).toBe(panel.id)
  expect(button.getAttribute('popovertarget')).toBe(panel.id)
  expect(panel.hasAttribute('popover')).toBe(true)
  expect(host.querySelector('[role="menu"], [role="menuitem"]')).toBeNull()
  const list = panel.querySelector('ul')!
  expect(referenced(list, 'aria-labelledby')).toContain('Cây gia phả')
  const links = [...list.querySelectorAll('li > a')]
  expect(links[0].getAttribute('aria-current')).toBe('page')
  expect(links[0].querySelector('.vui-megamenu-text')!.textContent).toBe('Cả họ trên một trang')
  expect(links[1].hasAttribute('aria-current')).toBe(false)
  expect(links[1].querySelector('.vui-megamenu-text')).toBeNull()
})

test('Hero and Footer blocks: one primary link and a level 1 title; the footer has one named nav whose lists are named', async () => {
  const host = await mount(
    <>
      <Hero motif='song-nuoc' />
      <Footer />
    </>
  )
  const hero = host.querySelector('section')!
  expect(hero.querySelectorAll('h1').length).toBe(1)
  expect(hero.querySelectorAll('a.vui-btn[data-variant="primary"]').length).toBe(1)
  expect(hero.querySelector('.vui-lotus')!.getAttribute('aria-hidden')).toBe('true')
  expect(hero.querySelector('.vui-motif')!.getAttribute('aria-hidden')).toBe('true')
  const footer = host.querySelector('footer')!
  const navs = footer.querySelectorAll('nav')
  expect(navs.length).toBe(1)
  expect(navs[0].getAttribute('aria-label')).toBeTruthy()
  const lists = [...navs[0].querySelectorAll('ul')]
  expect(lists.length).toBeGreaterThan(0)
  for (const list of lists) expect(referenced(list, 'aria-labelledby')[0]).not.toContain('<missing')
  expect(footer.querySelector('.vui-seal')!.getAttribute('aria-hidden')).toBe('true')
  expect(footer.querySelector('nav a')!.classList.contains('vui-link')).toBe(true)
})

test('NavMenu collapsed: every item carries its label as title; expanded items have none', async () => {
  const menu = (collapsed: boolean) => (
    <NavMenu collapsed={collapsed}>
      <NavMenuGroup>
        <NavMenuItem href='/'>Tổng quan</NavMenuItem>
        <NavMenuSub label='Các chi' open>
          <NavMenuItem href='/chi-truong'>Chi trưởng</NavMenuItem>
        </NavMenuSub>
      </NavMenuGroup>
    </NavMenu>
  )
  const collapsed = await mount(menu(true))
  const items = [...collapsed.querySelectorAll('.vui-nav-menu-item')]
  expect(items.length).toBe(3)
  for (const item of items) expect(item.getAttribute('title')).toBe(item.querySelector('.vui-nav-menu-label')!.textContent)
  const open = await mount(menu(false))
  for (const item of open.querySelectorAll('.vui-nav-menu-item')) expect(item.hasAttribute('title')).toBe(false)
})

test('HoverGallery: the same picture twice gives no duplicate-key error', async () => {
  const errors: unknown[][] = []
  const original = console.error
  console.error = (...args: unknown[]) => void errors.push(args)
  try {
    const host = await mount(<HoverGallery label='Ảnh đình' images={[{ src: '/dinh.jpg', alt: 'Đình' }, { src: '/dinh.jpg', alt: 'Đình, lần nữa' }]} />)
    expect(host.querySelectorAll('img').length).toBe(2)
  } finally {
    console.error = original
  }
  expect(errors).toEqual([])
})

test('CurrencyInput: digits are grouped as typed, the words describe the field, the form gets the plain number', async () => {
  const seen: (number | null)[] = []
  const host = await mount(
    <form>
      <CurrencyInput label='Số tiền' name='so-tien' hint='Tối đa 15 chữ số' max={999_999} onValueChange={(v) => seen.push(v)} />
    </form>
  )
  const input = host.querySelector<HTMLInputElement>('.vui-currency-input')!
  expect(input.getAttribute('inputmode')).toBe('numeric')
  // Over max: not taken
  await type(input, '1500000')
  expect(input.value).toBe('')
  expect(seen).toEqual([])
  await type(input, '150005')
  expect(input.value).toBe('150.005')
  expect(seen).toEqual([150005])
  expect(referenced(input, 'aria-describedby')).toEqual(['Một trăm năm mươi nghìn không trăm linh năm đồng', 'Tối đa 15 chữ số'])
  expect(host.querySelector<HTMLInputElement>('input[type=hidden][name=so-tien]')!.value).toBe('150005')
  await type(input, '150.005x')
  expect(input.value).toBe('150.005')
  await type(input, '')
  expect(seen.at(-1)).toBe(null)
  expect(host.querySelector('.vui-currency-words')!.textContent).toBe('')
})

test('PhoneInput and CccdInput: grouped as typed, read back as the description, an error only after leaving', async () => {
  const seen: (string | null)[] = []
  const host = await mount(
    <form>
      <PhoneInput label='Số điện thoại' name='phone' onValueChange={(_, n) => seen.push(n?.national ?? null)} />
      <CccdInput label='Số căn cước' name='cccd' />
    </form>
  )
  const [phone, cccd] = host.querySelectorAll<HTMLInputElement>('.vui-id-input')
  expect(phone.type).toBe('tel')
  expect(cccd.getAttribute('inputmode')).toBe('numeric')
  await type(phone, '+84912345678')
  expect(phone.value).toBe('+84 912 345 678')
  expect(seen.at(-1)).toBe('0912345678')
  expect(referenced(phone, 'aria-describedby')).toEqual(['Di động · +84 912 345 678'])
  expect(host.querySelector<HTMLInputElement>('input[type=hidden][name=phone]')!.value).toBe('0912345678')
  // A letter is not taken; neither is a digit past the end
  await type(phone, '+84912345678x')
  await type(phone, '+8491234567890')
  expect(phone.value).toBe('+84 912 345 678')
  // Half typed: no error until the field is left
  await type(phone, '0912')
  expect(seen.at(-1)).toBe(null)
  expect(phone.hasAttribute('aria-invalid')).toBe(false)
  await blur(phone)
  expect(phone.getAttribute('aria-invalid')).toBe('true')
  expect(host.querySelector('[role=alert]')!.textContent).toContain('Số điện thoại gồm 10 số')
  expect(referenced(phone, 'aria-describedby')).toContain(host.querySelector('[role=alert]')!.textContent!)
  await type(phone, '0912345678')
  expect(phone.hasAttribute('aria-invalid')).toBe(false)
  await type(cccd, '001090012345')
  expect(cccd.value).toBe('001 090 012 345')
  expect(referenced(cccd, 'aria-describedby')).toEqual(['Hà Nội (mã 001) · nam · sinh năm 1990'])
  expect(host.querySelector<HTMLInputElement>('input[type=hidden][name=cccd]')!.value).toBe('001090012345')
  await type(cccd, '003090012345')
  await blur(cccd)
  expect(cccd.getAttribute('aria-invalid')).toBe('true')
})

test("Combobox and NumberField: size='lg' marks the frame", async () => {
  const host = await mount(
    <>
      <Combobox label='Quê quán' items={[{ value: 'HN', label: 'Hà Nội' }]} size='lg' />
      <NumberField label='Số mâm' size='lg' />
      <NumberField label='Số người' />
    </>
  )
  expect(host.querySelector('.vui-combobox')!.getAttribute('data-size')).toBe('lg')
  const numbers = host.querySelectorAll('.vui-number')
  expect(numbers[0].getAttribute('data-size')).toBe('lg')
  expect(numbers[1].hasAttribute('data-size')).toBe(false)
})

test('ThemeToggle: the default names what a press does; trong-dong is a pressed toggle named for the dark theme', async () => {
  document.documentElement.dataset.theme = 'light'
  const host = await mount(
    <>
      <ThemeToggle />
      <ThemeToggle variant='trong-dong' />
    </>
  )
  const [plain, sky] = host.querySelectorAll('button')
  expect(plain.getAttribute('aria-label')).toBe('Chuyển sang giao diện tối')
  expect(plain.hasAttribute('aria-pressed')).toBe(false)
  expect(sky.getAttribute('aria-label')).toBe('Giao diện tối')
  expect(sky.getAttribute('aria-pressed')).toBe('false')
  expect(sky.querySelector('svg.vui-theme-toggle-sky')!.getAttribute('aria-hidden')).toBe('true')
  await click(sky)
  await until(() => document.documentElement.dataset.theme === 'dark', 'dark theme')
  await until(() => sky.getAttribute('aria-pressed') === 'true', 'pressed')
  expect(sky.getAttribute('aria-label')).toBe('Giao diện tối')
  expect(plain.getAttribute('aria-label')).toBe('Chuyển sang giao diện sáng')
  await click(plain)
  await until(() => sky.getAttribute('aria-pressed') === 'false', 'not pressed')
  localStorage.removeItem('vui-theme')
  delete document.documentElement.dataset.theme
})

test('TextRotate: screen readers get every word once, the moving words are hidden and nothing is live', async () => {
  const host = await mount(<TextRotate words={['giỗ', 'cưới hỏi', 'Tết']} />)
  expect(host.querySelector('.vui-sr-only')?.textContent).toBe('giỗ, cưới hỏi, Tết')
  const words = host.querySelector('.vui-text-rotate-words')!
  expect(words.getAttribute('aria-hidden')).toBe('true')
  expect(words.children.length).toBe(3)
  expect(host.querySelector('[aria-live], [role="status"], [role="alert"]')).toBeNull()
})

test('TextRotate: paused and endless loops are attributes the styles read', async () => {
  const host = await mount(<TextRotate words={['giỗ', 'Tết']} label='giỗ hay Tết' loops='infinite' paused />)
  const rotate = host.querySelector('.vui-text-rotate')!
  expect(rotate.hasAttribute('data-paused')).toBe(true)
  expect(rotate.getAttribute('data-loops')).toBe('infinite')
  expect(host.querySelector('.vui-sr-only')?.textContent).toBe('giỗ hay Tết')
})

test('TextRotate: words that move over 5 seconds get a stop button; short runs and pauseButton={false} do not', async () => {
  const changes: boolean[] = []
  const host = await mount(<TextRotate words={['giỗ', 'Tết']} onPausedChange={(paused) => changes.push(paused)} />)
  const rotate = host.querySelector('.vui-text-rotate')!
  const button = rotate.querySelector<HTMLButtonElement>('button.vui-text-rotate-pause')!
  expect(button.getAttribute('aria-pressed')).toBe('false')
  expect(button.getAttribute('aria-label')).toBeTruthy()
  await click(button)
  expect(rotate.hasAttribute('data-paused')).toBe(true)
  expect(button.getAttribute('aria-pressed')).toBe('true')
  await click(button)
  expect(rotate.hasAttribute('data-paused')).toBe(false)
  expect(changes).toEqual([true, false])
  await cleanup()
  const short = await mount(<TextRotate words={['giỗ', 'Tết']} interval={1} loops={2} />)
  expect(short.querySelector('button')).toBeNull()
  await cleanup()
  const off = await mount(<TextRotate words={['giỗ', 'Tết']} loops='infinite' pauseButton={false} />)
  expect(off.querySelector('button')).toBeNull()
})

test('Hover3D: the card comes first, then nine empty zones; render makes the whole thing a link', async () => {
  const host = await mount(
    <Hover3D render={<a href='/dinh-bang' />}>
      <article className='vui-card'>Đình Bảng</article>
    </Hover3D>
  )
  const root = host.querySelector<HTMLAnchorElement>('a.vui-hover-3d')!
  expect(root.getAttribute('href')).toBe('/dinh-bang')
  expect(root.firstElementChild?.className).toBe('vui-card')
  const zones = [...root.children].slice(1)
  expect(zones.length).toBe(9)
  expect(zones.every((zone) => zone.tagName === 'SPAN' && zone.textContent === '')).toBe(true)
})

const commands = [
  { value: 'them', label: 'Thêm người', group: 'Gia phả', shortcut: ['Ctrl', 'N'] },
  { value: 'hanoi', label: 'Chi họ ở Hà Nội', group: 'Tìm chi họ' },
  { value: 'hue', label: 'Chi họ ở Huế', group: 'Tìm chi họ', keywords: ['cố đô'] }
]

test('Command: Ctrl+K opens it, typing without marks narrows the list, Enter runs the row and closes', async () => {
  const chosen: string[] = []
  await mount(<Command items={commands} onSelect={(item) => chosen.push(item.value)} />)
  expect($('[role="dialog"]')).toBeNull()
  await act(async () => {
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', ctrlKey: true, metaKey: true, bubbles: true, cancelable: true }))
  })
  const input = await until(() => $<HTMLInputElement>('.vui-command-input'), 'the search field')
  expect(input.getAttribute('role')).toBe('combobox')
  expect(document.querySelectorAll('[role="option"]').length).toBe(3)
  expect([...document.querySelectorAll('.vui-menu-label')].map((el) => el.textContent)).toEqual(['Gia phả', 'Tìm chi họ'])
  expect([...document.querySelectorAll('.vui-command-shortcut kbd')].map((el) => el.textContent)).toEqual(['Ctrl', 'N'])
  await type(input, 'ha noi')
  await until(() => document.querySelectorAll('[role="option"]').length === 1, 'one row left')
  expect($('[role="option"]')!.textContent).toBe('Chi họ ở Hà Nội')
  await type(input, 'co do')
  await until(() => $('[role="option"]')?.textContent === 'Chi họ ở Huế', 'a keyword to find its row')
  await until(() => $('[role="option"]')!.hasAttribute('data-highlighted'), 'the first row highlighted')
  await focus(input)
  await press('Enter')
  await until(() => !$('[role="dialog"]'), 'the palette to close')
  expect(chosen).toEqual(['hue'])
})

test('Command: nothing found and loading are said in words; Esc closes and focus returns to the trigger', async () => {
  const host = await mount(
    <Command items={commands} hotkey={null}>
      <CommandTrigger id='open'>Mở</CommandTrigger>
    </Command>
  )
  const trigger = host.querySelector<HTMLElement>('#open')!
  await click(trigger)
  const dialog = await until(() => $('[role="dialog"]'), 'the palette')
  expect(referenced(dialog, 'aria-labelledby')).toEqual(['Bảng lệnh'])
  const input = $<HTMLInputElement>('.vui-command-input')!
  await type(input, 'xyz')
  await until(() => $('.vui-command-empty')?.textContent === 'Không thấy lệnh nào', 'the empty text')
  await until(() => document.activeElement === input, 'focus in the field')
  await press('Escape')
  await until(() => !$('[role="dialog"]'), 'the palette to close')
  await until(() => document.activeElement === trigger, 'focus back on the trigger')

  await cleanup()
  await mount(<Command items={[]} defaultOpen loading />)
  await until(() => $('.vui-command-status')?.textContent === 'Đang tải…', 'the loading text')
  expect($('.vui-command-empty')!.textContent).toBe('')
})

test('ContextMenu: right click on the area opens the menu, an item runs and closes it; Esc closes it too', async () => {
  const done: string[] = []
  const host = await mount(
    <ContextMenu>
      <ContextMenuTrigger id='area'>Vạn Văn Minh</ContextMenuTrigger>
      <ContextMenuContent aria-label='Thao tác cho Vạn Văn Minh'>
        <ContextMenuItem onClick={() => done.push('sua')}>Sửa thông tin</ContextMenuItem>
        <ContextMenuItem onClick={() => done.push('them')}>Thêm con</ContextMenuItem>
      </ContextMenuContent>
    </ContextMenu>
  )
  const area = host.querySelector<HTMLElement>('#area')!
  expect(area.className).toBe('vui-context-area')
  const open = () =>
    act(async () => {
      area.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: 40, clientY: 30 }))
    })
  await open()
  const menu = await until(() => $('[role="menu"]'), 'the menu')
  expect(menu.getAttribute('aria-label')).toBe('Thao tác cho Vạn Văn Minh')
  expect(menu.classList.contains('vui-menu')).toBe(true)
  const items = [...menu.querySelectorAll('[role="menuitem"]')]
  expect(items.map((item) => item.className)).toEqual(['vui-menu-item', 'vui-menu-item'])
  await click(items[1])
  await until(() => !$('[role="menu"]'), 'the menu to close')
  expect(done).toEqual(['them'])

  await open()
  await until(() => $('[role="menu"]')?.contains(document.activeElement), 'focus in the menu')
  await press('Escape')
  await until(() => !$('[role="menu"]'), 'the menu to close on Esc')
})

test('Collapsible: the button says whether the panel is open and controls it', async () => {
  const host = await mount(
    <Collapsible>
      <CollapsibleTrigger id='t'>Xem 3 đời trước</CollapsibleTrigger>
      <CollapsiblePanel>Cụ Vạn Văn Lộc</CollapsiblePanel>
    </Collapsible>
  )
  const trigger = host.querySelector<HTMLButtonElement>('#t')!
  expect(trigger.tagName).toBe('BUTTON')
  expect(trigger.getAttribute('aria-expanded')).toBe('false')
  expect(host.querySelector('.vui-collapsible-panel')).toBeNull()
  await click(trigger)
  const panel = await until(() => host.querySelector('.vui-collapsible-panel'), 'the panel')
  expect(trigger.getAttribute('aria-expanded')).toBe('true')
  expect(trigger.getAttribute('aria-controls')).toBe(panel.id)
  expect(panel.textContent).toBe('Cụ Vạn Văn Lộc')
  await focus(trigger)
  await press('Enter')
  await until(() => trigger.getAttribute('aria-expanded') === 'false', 'the panel to close')
})

const family: TreeNode[] = [
  {
    id: 'loc',
    label: 'Vạn Văn Lộc',
    children: [
      { id: 'minh', label: 'Vạn Văn Minh', children: [{ id: 'an', label: 'Vạn Văn An' }] },
      { id: 'lan', label: 'Vạn Thị Lan', count: '2 con' },
      { id: 'duc', label: 'Đức', disabled: true }
    ]
  }
]

test('Tree: arrows move, open and close; levels and one tab stop', async () => {
  const host = await mount(<Tree aria-label='Gia phả' items={family} />)
  const item = (name: string) => [...host.querySelectorAll<HTMLElement>('[role=treeitem]')].find((el) => el.querySelector('.vui-tree-label')!.textContent === name)!
  const loc = item('Vạn Văn Lộc')
  expect(host.querySelector('[role=tree]')!.getAttribute('aria-label')).toBe('Gia phả')
  expect(loc.getAttribute('aria-expanded')).toBe('false')
  expect(loc.tabIndex).toBe(0)
  expect(host.querySelectorAll('[role=treeitem]').length).toBe(1)
  await focus(loc)
  await press('ArrowRight')
  await until(() => loc.getAttribute('aria-expanded') === 'true', 'the item to open')
  const minh = item('Vạn Văn Minh')
  expect(minh.getAttribute('aria-level')).toBe('2')
  expect(minh.getAttribute('aria-posinset')).toBe('1')
  expect(minh.getAttribute('aria-setsize')).toBe('3')
  expect(referenced(item('Vạn Thị Lan'), 'aria-labelledby')).toEqual(['Vạn Thị Lan', '2 con'])
  await press('ArrowRight')
  expect(document.activeElement).toBe(minh)
  expect([...host.querySelectorAll('[role=treeitem]')].filter((el) => el.tabIndex === 0)).toEqual([minh])
  await press('ArrowDown')
  expect(document.activeElement).toBe(item('Vạn Thị Lan'))
  // Typing jumps, accents folded: "d" finds "Đức"
  await press('d')
  expect(document.activeElement).toBe(item('Đức'))
  await press('Home')
  expect(document.activeElement).toBe(loc)
  await press('End')
  expect(document.activeElement).toBe(item('Đức'))
  await press('ArrowLeft')
  expect(document.activeElement).toBe(loc)
  await press('ArrowLeft')
  await until(() => loc.getAttribute('aria-expanded') === 'false', 'the item to close')
  expect(host.querySelectorAll('[role=treeitem]').length).toBe(1)
})

test('Tree: the phả đồ variant keeps the tree roles and keys', async () => {
  const host = await mount(<Tree aria-label='Phả đồ' items={family} variant='pha-do' defaultExpanded={['loc']} />)
  const tree = host.querySelector<HTMLElement>('[role=tree]')!
  expect(tree.dataset.variant).toBe('pha-do')
  const loc = host.querySelector<HTMLElement>('[role=treeitem]')!
  await focus(loc)
  await press('ArrowRight')
  expect(document.activeElement!.getAttribute('aria-level')).toBe('2')
  const plain = await mount(<Tree aria-label='Gia phả' items={family} />)
  expect(plain.querySelector('[role=tree]')!.hasAttribute('data-variant')).toBe(false)
})

test('Tree: single selection by click and Enter; multiple with Space, controlled', async () => {
  const actions: string[] = []
  const host = await mount(<Tree aria-label='Gia phả' items={family} defaultExpanded={['loc']} onAction={(node) => actions.push(node.id)} />)
  const item = (name: string) => [...host.querySelectorAll<HTMLElement>('[role=treeitem]')].find((el) => el.querySelector('.vui-tree-label')!.textContent === name)!
  await click(item('Vạn Thị Lan').querySelector('.vui-tree-row')!)
  expect(item('Vạn Thị Lan').getAttribute('aria-selected')).toBe('true')
  expect(document.activeElement).toBe(item('Vạn Thị Lan'))
  await press('ArrowDown')
  await press('Enter')
  // A disabled item is reached but not selected
  expect(item('Đức').getAttribute('aria-selected')).toBeNull()
  await press('ArrowUp')
  await press('Enter')
  expect(item('Vạn Thị Lan').getAttribute('aria-selected')).toBe('true')
  expect(actions).toEqual(['lan', 'lan'])
  await cleanup()

  let picked: string[] = []
  function Controlled() {
    const [selected, setSelected] = useState<string[]>(['an'])
    return <Tree aria-label='Gia phả' items={family} selectionMode='multiple' defaultExpanded={['loc', 'minh']} selected={selected} onSelectedChange={(ids) => setSelected((picked = ids))} />
  }
  const again = await mount(<Controlled />)
  const row = (name: string) => [...again.querySelectorAll<HTMLElement>('[role=treeitem]')].find((el) => el.querySelector('.vui-tree-label')!.textContent === name)!
  expect(again.querySelector('[role=tree]')!.getAttribute('aria-multiselectable')).toBe('true')
  expect(row('Vạn Văn Lộc').getAttribute('aria-selected')).toBe('false')
  expect(row('Vạn Văn An').getAttribute('aria-selected')).toBe('true')
  await focus(row('Vạn Văn Minh'))
  await press(' ')
  expect(picked).toEqual(['an', 'minh'])
  expect(row('Vạn Văn Minh').getAttribute('aria-selected')).toBe('true')
  await press(' ')
  expect(picked).toEqual(['an'])
})

const branches = [
  { id: 'truong', name: 'Chi trưởng', people: 42 },
  { id: 'hai', name: 'Chi hai', people: 27 },
  { id: 'ba', name: 'Chi ba', people: 35 }
]

function BranchTable({ loading = false, rows = branches }: { loading?: boolean; rows?: typeof branches }) {
  const [sort, setSort] = useState<TableSort>(null)
  const [selected, setSelected] = useState<string[]>([])
  const sorted = sort
    ? [...rows].sort((a, b) => (sort.direction === 'ascending' ? 1 : -1) * (a.people - b.people))
    : rows
  return (
    <Table caption='Các chi' sort={sort} onSortChange={setSort} selected={selected} onSelectedChange={setSelected} rowIds={rows.map((row) => row.id)} loading={loading}>
      <thead>
        <tr>
          <TableSelectAll />
          <th scope='col'>Chi</th>
          <TableSortHeader column='people' data-align='end'>Số người</TableSortHeader>
        </tr>
      </thead>
      <tbody>
        {loading ? (
          <TableLoadingRows columns={3} />
        ) : sorted.length === 0 ? (
          <TableEmpty colSpan={3}>Chưa có chi nào</TableEmpty>
        ) : (
          sorted.map((row) => (
            <TableRow key={row.id} rowId={row.id}>
              <TableSelectCell label={`Chọn ${row.name}`} />
              <th scope='row'>{row.name}</th>
              <td data-align='end'>{row.people}</td>
            </TableRow>
          ))
        )}
      </tbody>
    </Table>
  )
}

test('Table: a sortable header sets aria-sort and says the order', async () => {
  const host = await mount(<BranchTable />)
  const th = host.querySelector<HTMLElement>('th[aria-sort]')!
  const button = th.querySelector('button')!
  const names = () => [...host.querySelectorAll('tbody th')].map((cell) => cell.textContent)
  expect(th.getAttribute('aria-sort')).toBe('none')
  expect(button.textContent).toBe('Số người')
  await click(button)
  expect(th.getAttribute('aria-sort')).toBe('ascending')
  expect(button.textContent).toBe('Số người, tăng dần')
  expect(names()).toEqual(['Chi hai', 'Chi ba', 'Chi trưởng'])
  await click(button)
  expect(th.getAttribute('aria-sort')).toBe('descending')
  expect(button.textContent).toBe('Số người, giảm dần')
  expect(names()).toEqual(['Chi trưởng', 'Chi ba', 'Chi hai'])
})

test('Table: row checkboxes select rows; select all is mixed, then all, then none', async () => {
  const host = await mount(<BranchTable />)
  const all = host.querySelector<HTMLInputElement>('thead input[type=checkbox]')!
  const box = (name: string) => host.querySelector<HTMLInputElement>(`input[aria-label="Chọn ${name}"]`)!
  expect(all.getAttribute('aria-label')).toBe('Chọn tất cả')
  await click(box('Chi hai'))
  expect(box('Chi hai').checked).toBe(true)
  expect(box('Chi hai').closest('tr')!.hasAttribute('data-selected')).toBe(true)
  expect(all.checked).toBe(false)
  expect(all.indeterminate).toBe(true)
  await click(all)
  expect([...host.querySelectorAll<HTMLInputElement>('tbody input')].every((input) => input.checked)).toBe(true)
  expect(all.checked).toBe(true)
  expect(all.indeterminate).toBe(false)
  await click(all)
  expect(host.querySelectorAll('tr[data-selected]').length).toBe(0)
})

test('Table: loading marks it busy and says so; no rows shows the empty row', async () => {
  const busy = await mount(<BranchTable loading />)
  expect(busy.querySelector('table')!.getAttribute('aria-busy')).toBe('true')
  expect(busy.querySelector('[role=status]')!.textContent).toBe('Đang tải dữ liệu')
  expect(busy.querySelectorAll('tr.vui-table-loading[aria-hidden=true]').length).toBe(3)
  await cleanup()
  const empty = await mount(<BranchTable rows={[]} />)
  expect(empty.querySelector('.vui-table-empty td')!.getAttribute('colspan')).toBe('3')
  expect(empty.querySelector<HTMLInputElement>('thead input')!.disabled).toBe(true)
})

test('App screen blocks: one level 1 title each, named landmarks, the side menu folds', async () => {
  const host = await mount(
    <AppShell>
      <Dashboard />
    </AppShell>
  )
  expect(host.querySelectorAll('h1').length).toBe(1)
  expect(host.querySelectorAll('main').length).toBe(1)
  for (const nav of host.querySelectorAll('nav')) expect(nav.getAttribute('aria-label')).toBeTruthy()
  for (const section of host.querySelectorAll('section')) expect(referenced(section, 'aria-labelledby')[0]).not.toContain('<missing')
  expect(host.querySelectorAll('.vui-btn[data-variant="primary"]').length).toBe(1)
  const fold = host.querySelector<HTMLButtonElement>('button[aria-pressed]')!
  expect(fold.getAttribute('aria-label')).toBeTruthy()
  await click(fold)
  expect(fold.getAttribute('aria-pressed')).toBe('true')
  expect(host.querySelector('.vui-nav-menu')!.hasAttribute('data-collapsed')).toBe(true)
  await cleanup()
  const table = await mount(<DataTable />)
  expect(table.querySelectorAll('h1').length).toBe(1)
  expect(table.querySelector('[role=search]')).toBeTruthy()
})

test('DataTable block: search without marks, filter, sort by given name, select, empty row', async () => {
  const host = await mount(<DataTable pageSize={10} />)
  const names = () => [...host.querySelectorAll('tbody th')].map((cell) => cell.textContent)
  // Vietnamese names file under the given name, the last word
  expect(names().slice(0, 3)).toEqual(['Phạm Đức Anh', 'Bùi Thị Ánh', 'Nguyễn Văn Bình'])
  expect(names().at(-1)).toBe('Lê Văn Tâm')
  await type(host.querySelector<HTMLInputElement>('input[type=search]')!, 'binh')
  expect(names()).toEqual(['Nguyễn Văn Bình'])
  await type(host.querySelector<HTMLInputElement>('input[type=search]')!, '')
  await click([...host.querySelectorAll('button')].find((b) => b.textContent === 'Còn nợ')!)
  expect(names().length).toBe(3)
  await click(host.querySelector('input[aria-label="Chọn Lê Văn Tâm"]')!)
  expect(host.querySelector('[role=status]')!.textContent).toBe('Đã chọn 1 hội viên')
  await type(host.querySelector<HTMLInputElement>('input[type=search]')!, 'không ai tên này')
  expect(host.querySelector('.vui-table-empty')).toBeTruthy()
  await click([...host.querySelectorAll('button')].find((b) => b.textContent === 'Xoá bộ lọc')!)
  expect(names().length).toBe(8)
})

test('Landing block: one h1, one lotus, headings in order, named landmarks, the comparison has headers', async () => {
  const host = await mount(<Landing />)
  expect(host.querySelectorAll('h1').length).toBe(1)
  expect(host.querySelectorAll('.vui-lotus').length).toBe(1)
  const levels = [...host.querySelectorAll('main :is(h1, h2, h3, h4)')].map((h) => Number(h.tagName[1]))
  expect(levels[0]).toBe(1)
  levels.forEach((level, i) => i && expect(level - levels[i - 1]).toBeLessThanOrEqual(1))
  for (const nav of host.querySelectorAll('nav')) expect(nav.getAttribute('aria-label')).toBeTruthy()
  for (const section of host.querySelectorAll('section')) expect(referenced(section, 'aria-labelledby')[0]).not.toContain('<missing')
  for (const id of ['tinh-nang', 'cam-nhan', 'bang-gia']) expect(host.querySelector(`a[href="#${id}"]`)).toBeTruthy()
  expect(host.querySelectorAll('figure blockquote').length).toBe(3)
  await cleanup()
  const pricing = await mount(<Pricing />)
  expect(pricing.querySelectorAll('.vui-btn[data-variant="primary"]').length).toBe(1)
  expect(pricing.querySelector('caption')!.textContent).toBeTruthy()
  // each comparison cell is read with its row and its plan
  expect(pricing.querySelectorAll('tbody th[scope=row]').length).toBe(pricing.querySelectorAll('tbody tr').length)
  expect([...pricing.querySelectorAll('tbody td')].every((cell) => cell.textContent!.trim())).toBe(true)
})

test('VietQR: the code has a text alternative naming the transfer, and the same details in rows', async () => {
  const host = await mount(
    <VietQR bin='970415' bankName='VietinBank' account='CT1111' accountName='BAN VAN DONG CUU TRO TRUNG UONG' amount={200000} memo='Ủng hộ đồng bào' />
  )
  const code = host.querySelector('svg[role=img]')!
  const label = code.getAttribute('aria-label')!
  for (const part of ['VietinBank', 'CT1111', 'BAN VAN DONG CUU TRO TRUNG UONG', '200.000 ₫', 'Ung ho dong bao']) expect(label).toContain(part)
  expect(code.querySelector('path')!.getAttribute('d')!.length).toBeGreaterThan(100)
  const rows = [...host.querySelectorAll('.vui-vietqr-row')].map((row) => [row.querySelector('dt')!.textContent, row.querySelector('dd')!.textContent])
  expect(rows.length).toBe(5)
  expect(rows[1]).toEqual(['Số tài khoản', 'CT1111'])
  expect(rows[4][1]).toBe('Ung ho dong bao')
})

test('AgeCard block: a birthday before Tết keeps the lunar year before, says why, and the result is a live region', async () => {
  const host = await mount(<AgeCard defaultValue={new Date(1990, 0, 20)} today={new Date(2026, 11, 21)} />)
  const status = host.querySelector('[role=status]')!
  const values = () => [...status.querySelectorAll('.vui-stat-value')].map((el) => el.textContent)
  // 20 January 1990 is a week before Tết Canh Ngọ (27 January): still Kỷ Tỵ, the snake
  expect(status.textContent).toContain('Kỷ Tỵ (1989)')
  expect(values()).toEqual(['24 tháng Chạp', 'Rắn', '38 tuổi'])
  expect(status.querySelector('.vui-alert')!.textContent).toContain('27/01/1990')
  expect(host.querySelector('.vui-seal')!.textContent).toBe('KỷTỵ')
  expect(host.querySelectorAll('h2').length).toBe(1)

  // After Tết the lunar year is the solar one: no puzzle to explain
  const input = host.querySelector<HTMLInputElement>('.vui-date-picker-input')!
  await type(input, '15/6/1990')
  await blur(input)
  expect(status.textContent).toContain('Canh Ngọ (1990)')
  expect(values()).toEqual(['23 tháng Năm', 'Ngựa', '37 tuổi'])
  expect(status.querySelector('.vui-alert')).toBeNull()

  // A day after today is refused and the result stays
  await type(input, '1/1/2030')
  await blur(input)
  expect(input.getAttribute('aria-invalid')).toBe('true')
  expect(values()[1]).toBe('Ngựa')

  await click(host.querySelector('.vui-date-picker-clear')!)
  expect(status.querySelector('.vui-stats')).toBeNull()
  expect(status.textContent).toBeTruthy()
})

test('AnniversaryCard block: the next solar day of a lunar death day, with a note for a short month, a leap month and a leap year', async () => {
  const pick = async (host: Element, name: string, value: number) => {
    const select = host.querySelector<HTMLSelectElement>(`select[name=${name}]`)!
    await act(async () => {
      Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value')!.set!.call(select, String(value))
      select.dispatchEvent(new Event('change', { bubbles: true }))
    })
  }
  const host = await mount(<AnniversaryCard defaultValue={{ month: 3, day: 10 }} today={new Date(2026, 11, 21)} />)
  const status = host.querySelector('[role=status]')!
  const dates = () => [...status.querySelectorAll('.vui-stat-value')].map((el) => el.textContent)
  // Mùng 10 tháng Ba of Bính Ngọ has passed by December 2026: the next is in Đinh Mùi
  expect(dates()).toEqual(['16/04/2027', '04/04/2028'])
  expect(status.textContent).toContain('10 tháng Ba năm Đinh Mùi')
  expect(status.querySelector('.vui-alert')).toBeNull()
  // The countdown ticks, so it must not sit in the live region
  const timer = host.querySelector('[role=timer]')!
  expect(timer.getAttribute('aria-label')).toBeTruthy()
  expect(status.contains(timer)).toBe(false)

  // The third month of Đinh Mùi has 29 days: the 30th is kept on the 29th
  await pick(host, 'ngay', 30)
  expect(dates()[0]).toBe('05/05/2027')
  expect(status.querySelector('.vui-alert')!.textContent).toContain('29')

  await pick(host, 'ngay', 12)
  await click(host.querySelector('input[type=checkbox]')!)
  expect(status.querySelectorAll('.vui-alert').length).toBe(1)
  expect(status.querySelector('.vui-alert')!.textContent).toContain('nhuận')
  await cleanup()

  // Mậu Thân (2028) has the fifth month twice: the anniversary is in the first
  const leap = await mount(<AnniversaryCard defaultValue={{ month: 5, day: 12 }} today={new Date(2028, 1, 1)} />)
  expect(leap.querySelector('[role=status] .vui-stat-value')!.textContent).toBe('04/06/2028')
  expect(leap.querySelector('[role=status] .vui-alert')!.textContent).toContain('hai tháng Năm')
  await cleanup()

  const today = await mount(<AnniversaryCard defaultValue={{ month: 3, day: 10 }} today={new Date(2027, 3, 16)} />)
  expect(today.querySelector('[role=timer]')).toBeNull()
  expect(today.querySelector('[role=status]')!.textContent).toContain('Hôm nay')
})

test('LunarConverter block: solar and lunar follow each other, and a lunar date that does not exist is an error, not a guess', async () => {
  const seen: (Date | null)[] = []
  const host = await mount(<LunarConverter defaultValue={new Date(2027, 1, 6)} onValueChange={(date) => seen.push(date)} />)
  const field = <T extends HTMLElement>(name: string) => host.querySelector<T>(`[name=${name}]`)!
  const set = async (name: string, value: string | number) => {
    const el = field<HTMLSelectElement | HTMLInputElement>(name)
    const proto = el instanceof HTMLSelectElement ? HTMLSelectElement.prototype : HTMLInputElement.prototype
    await act(async () => {
      Object.getOwnPropertyDescriptor(proto, 'value')!.set!.call(el, String(value))
      el.dispatchEvent(new Event(el instanceof HTMLSelectElement ? 'change' : 'input', { bubbles: true }))
    })
  }
  const status = host.querySelector('[role=status]')!
  const values = () => [...status.querySelectorAll('.vui-stat-value')].map((el) => el.textContent)
  const fieldset = host.querySelector('fieldset')!
  const lunarFields = () => [field<HTMLSelectElement>('ngay').value, field<HTMLSelectElement>('thang').value, field<HTMLInputElement>('nam').value]

  // Solar → lunar: 06/02/2027 is Tết Đinh Mùi
  expect(lunarFields()).toEqual(['1', '1', '2027'])
  expect(values()).toEqual(['06/02/2027', '1 tháng Giêng'])
  expect(status.textContent).toContain('Đinh Mùi')

  // Lunar → solar: mùng 10 tháng Ba Đinh Mùi is 16/04/2027
  await set('thang', 3)
  await set('ngay', 10)
  expect(values()[0]).toBe('16/04/2027')
  expect(field<HTMLInputElement>('duong').value).toBe('2027-04-16')
  expect(seen.at(-1)).toEqual(new Date(2027, 3, 16))

  // The third month of Đinh Mùi has 29 days: no 30th, and no solar date in its place
  await set('ngay', 30)
  expect(values()).toEqual([])
  expect(field<HTMLInputElement>('duong').value).toBe('')
  expect(seen.at(-1)).toBeNull()
  expect(fieldset.hasAttribute('data-invalid')).toBe(true)
  const alert = fieldset.querySelector('[role=alert]')!
  expect(alert.textContent).toContain('29')
  expect(fieldset.getAttribute('aria-describedby')).toContain(alert.id)

  // A leap month the year does not have; Mậu Thân (2028) does repeat the fifth month
  await set('ngay', 12)
  await set('thang', 5)
  expect(values()[0]).toBe('16/06/2027')
  await click(field('nhuan'))
  expect(values()).toEqual([])
  expect(fieldset.querySelector('[role=alert]')!.textContent).toContain('không nhuận')
  await set('nam', 2028)
  expect(fieldset.querySelector('[role=alert]')).toBeNull()
  expect(values()).toEqual(['04/07/2028', '12 tháng Năm nhuận'])

  // A year that is empty or out of range is an error too
  await set('nam', '')
  expect(values()).toEqual([])
  expect(fieldset.querySelector('[role=alert]')!.textContent).toContain('1900')
})

test('ZodiacIcon and LunarYear: the animal and the year name come from the lunar functions', async () => {
  const { existsSync } = await import('node:fs')
  await mount(
    <p>
      <ZodiacIcon id='by-year' year={1990} />
      <ZodiacIcon id='hidden' animal='meo' decorative />
      {ZODIAC_ANIMALS.map((animal) => (
        <ZodiacIcon key={animal} className='each' animal={animal} />
      ))}
      <LunarYear id='year' year={1990} icon />
      <LunarYear id='before-tet' date={{ year: 1990, month: 1, day: 20 }} />
    </p>,
  )
  const byYear = document.getElementById('by-year')!
  expect(byYear.getAttribute('role')).toBe('img')
  expect(byYear.getAttribute('aria-label')).toBe('Ngọ (Ngựa)')
  expect(byYear.dataset.animal).toBe('ngua')

  const hidden = document.getElementById('hidden')!
  expect(hidden.getAttribute('aria-hidden')).toBe('true')
  expect(hidden.hasAttribute('aria-label')).toBe(false)

  // Twelve animals, each with its own name and its own shape file
  const each = [...document.querySelectorAll('.each')]
  expect(new Set(each.map((el) => el.getAttribute('aria-label'))).size).toBe(12)
  for (const animal of ZODIAC_ANIMALS) expect(existsSync(new URL(`../../src/zodiac/${animal}.svg`, import.meta.url))).toBe(true)

  const year = document.getElementById('year')!
  expect(year.tagName).toBe('TIME')
  expect(year.getAttribute('datetime')).toBe('1990')
  expect(year.textContent).toBe('Canh Ngọ (1990)')
  // The name already says the animal, so the glyph inside stays silent
  expect(year.querySelector('.vui-zodiac')!.getAttribute('aria-hidden')).toBe('true')

  // A day before Tết still belongs to the year before
  const beforeTet = document.getElementById('before-tet')!
  expect(beforeTet.textContent).toBe('Kỷ Tỵ (1989)')
  expect(beforeTet.getAttribute('datetime')).toBe('1989')
})

test('HoaGiap: sixty names from Giáp Tý to Quý Hợi, and the marked year', async () => {
  const host = await mount(
    <>
      <HoaGiap id='names' current={2026} />
      <HoaGiap id='years' year={1990} current={1990} icons />
    </>
  )
  expect([1984, 1990, 2043, 2044, 1983].map(hoaGiapStart)).toEqual([1984, 1984, 1984, 2044, 1924])
  const names = [...document.getElementById('names')!.querySelectorAll('li')]
  expect(names.length).toBe(60)
  expect(names[0].textContent).toBe('Giáp Tý')
  expect(names[59].textContent).toBe('Quý Hợi')
  // Without a cycle of its own, the name of the year is marked
  expect(host.querySelector('#names [aria-current]')!.textContent).toBe('Bính Ngọ')
  const marked = host.querySelector('#years [aria-current]')!
  expect(marked.textContent).toBe('Canh Ngọ 1990')
  expect(marked.querySelector('.vui-zodiac')!.getAttribute('aria-hidden')).toBe('true')
})

test('HoaGiapPicker: the keys move a year, a column and a cycle, and stop at min', async () => {
  const seen: number[] = []
  const host = await mount(<HoaGiapPicker legend='Năm sinh' name='nam' defaultValue={1990} min={1930} today={2026} onValueChange={(year) => seen.push(year)} />)
  const radios = () => [...host.querySelectorAll<HTMLInputElement>('input[type="radio"]')]
  const chosen = () => radios().filter((radio) => radio.checked).map((radio) => Number(radio.value))
  const group = host.querySelector('[role="radiogroup"]')!
  expect(group.getAttribute('aria-labelledby')!.split(' ').map((id) => document.getElementById(id)!.textContent).join(' ')).toBe('Năm sinh 1984 – 2043')
  expect(radios().length).toBe(60)
  expect(radios()[0].closest('label')!.textContent).toBe('Giáp Tý 1984')
  expect(host.querySelector('label[aria-current]')!.textContent).toBe('Bính Ngọ 2026, năm nay')
  expect(chosen()).toEqual([1990])

  radios()[6].focus()
  const steps: [string, number][] = [
    ['ArrowDown', 1991],
    ['ArrowRight', 2001],
    ['ArrowLeft', 1991],
    ['ArrowUp', 1990],
    ['End', 2043],
    // Past the last year of the cycle the next cycle opens
    ['ArrowDown', 2044],
    ['PageUp', 1984],
    ['Home', 1984],
    // 1924 is before min: the earliest year allowed
    ['PageUp', 1930],
    ['ArrowUp', 1930],
  ]
  for (const [key, year] of steps) {
    await press(key)
    expect(chosen()).toEqual([year])
    expect((document.activeElement as HTMLInputElement).value).toBe(String(year))
  }
  expect(seen).toEqual([1991, 2001, 1991, 1990, 2043, 2044, 1984, 1930])
  expect(radios()[0].value).toBe('1924')
  expect(radios()[5].disabled).toBe(true)
  expect(radios()[6].disabled).toBe(false)

  const [previous, next] = host.querySelectorAll<HTMLButtonElement>('.vui-hoa-giap-header button')
  // At min the button says it is off but stays focusable, so pressing it does not drop focus
  expect(previous.getAttribute('aria-disabled')).toBe('true')
  await click(previous)
  expect(radios()[0].value).toBe('1924')
  expect(document.activeElement).toBe(previous)
  await click(next)
  expect(radios()[0].value).toBe('1984')
  // Looking at another cycle chooses nothing
  expect(chosen()).toEqual([])
  await click(radios()[2])
  expect(seen.at(-1)).toBe(1986)
})

// Wards the test hands over itself, so loading, failing and retrying happen when it says.
const wardsOf: Record<string, Ward[]> = {
  '01': [
    { code: '00004', name: 'Phường Ba Đình', kind: 'phuong' },
    { code: '00070', name: 'Phường Hoàn Kiếm', kind: 'phuong' }
  ],
  '79': [{ code: '26734', name: 'Phường Sài Gòn', kind: 'phuong' }]
}

test('AddressSelect: two named fields in a group; a province loads its wards, changing it clears the ward, and the form gets codes and names', async () => {
  const seen: AddressValue[] = []
  const asked: string[] = []
  const host = await mount(
    <form>
      <AddressSelect
        legend='Địa chỉ thường trú'
        name='address'
        required
        hint='Theo sổ hộ khẩu.'
        loadWards={async (code) => (asked.push(code), wardsOf[code])}
        onValueChange={(value) => seen.push(value)}
      />
    </form>
  )
  const group = host.querySelector('fieldset.vui-fieldset.vui-address')!
  expect(group.querySelector('legend')!.textContent).toBe('Địa chỉ thường trú')
  expect(referenced(group, 'aria-describedby')).toEqual(['Theo sổ hộ khẩu.'])
  const [province, ward] = [...host.querySelectorAll<HTMLInputElement>('input.vui-combobox-input')]
  const labelOf = (input: HTMLInputElement) => host.querySelector(`label[for="${input.id}"]`)!.textContent
  expect(labelOf(province)).toContain('Tỉnh, thành phố')
  expect(labelOf(ward)).toContain('Phường, xã, đặc khu')
  expect(province.getAttribute('role')).toBe('combobox')
  expect([province, ward].map((input) => input.getAttribute('aria-required'))).toEqual(['true', 'true'])
  // No province yet: the ward field waits and says why
  expect(ward.disabled).toBe(true)
  expect(referenced(ward, 'aria-describedby')).toEqual(['Chọn tỉnh, thành phố trước.'])
  expect(asked).toEqual([])

  const options = () => [...document.querySelectorAll('[role="option"]')].map((el) => el.textContent)
  const field = (name: string) => host.querySelector<HTMLInputElement>(`input[type=hidden][name="address.${name}"]`)!.value
  // Initials and a merged province's old name both find the city; the keyboard chooses it
  await click(province)
  // The list is named after its field
  expect(referenced(document.querySelector('[role="listbox"]')!, 'aria-labelledby').join()).toContain('Tỉnh, thành phố')
  await type(province, 'hn')
  await until(() => options().includes('Hà Nội'), 'Hà Nội found by its initials')
  await type(province, 'binh duong')
  await until(() => options().join() === 'Hồ Chí Minh', 'Hồ Chí Minh found by a merged province')
  await type(province, 'ha noi')
  await until(() => options().join() === 'Hà Nội', 'Hà Nội found without marks')
  await press('ArrowDown')
  await press('Enter')
  await until(() => !ward.disabled, 'the ward field to open up')
  expect(asked).toEqual(['01'])
  expect(seen.at(-1)).toEqual({ province: '01', ward: null })
  expect(field('province')).toBe('01')
  expect(field('provinceName')).toBe('Thành phố Hà Nội')
  expect(ward.hasAttribute('aria-describedby')).toBe(false)

  await click(ward)
  await type(ward, 'ba dinh')
  await until(() => options().join() === 'Phường Ba Đình', 'the ward found without marks')
  await click(document.querySelector('[role="option"]')!)
  await until(() => field('ward') === '00004', 'the ward code in the form')
  expect(field('wardName')).toBe('Phường Ba Đình')
  expect(seen.at(-1)).toEqual({ province: '01', ward: '00004' })
  expect(ward.value).toBe('Phường Ba Đình')

  // Another province: its own wards, and the old ward is gone
  await click(province)
  await type(province, 'hcm')
  await until(() => options().includes('Hồ Chí Minh'), 'Hồ Chí Minh found by its initials')
  await click([...document.querySelectorAll('[role="option"]')].find((el) => el.textContent === 'Hồ Chí Minh')!)
  await until(() => field('province') === '79', 'the new province in the form')
  expect(seen.at(-1)).toEqual({ province: '79', ward: null })
  expect(field('ward')).toBe('')
  expect(field('wardName')).toBe('')
  await until(() => ward.value === '', 'the ward field emptied')
  expect(asked).toEqual(['01', '79'])
})

test('AddressSelect: wards that fail to load say so with a retry button; a retry loads them', async () => {
  let fail = true
  const host = await mount(
    <AddressSelect
      legend='Nơi nhận'
      defaultValue={{ province: '01', ward: '00070' }}
      error='Chưa có địa chỉ nhận.'
      loadWards={async (code) => {
        if (fail) throw new Error('offline')
        return wardsOf[code]
      }}
    />
  )
  const group = host.querySelector('fieldset')!
  expect(group.hasAttribute('data-invalid')).toBe(true)
  expect(group.querySelector(':scope > .vui-hint[role=alert]')!.textContent).toBe('Chưa có địa chỉ nhận.')
  const [province, ward] = [...host.querySelectorAll<HTMLInputElement>('input.vui-combobox-input')]
  expect(province.value).toBe('Hà Nội')
  const retry = await until(() => host.querySelector<HTMLButtonElement>('.vui-address-failed button'), 'the retry button')
  expect(retry.textContent).toBe('Thử lại')
  expect(retry.type).toBe('button')
  expect(host.querySelector('.vui-address-failed')!.closest('[role=alert]')).not.toBeNull()
  expect(referenced(ward, 'aria-describedby').join()).toContain('Không tải được danh sách phường, xã.')
  expect(ward.getAttribute('aria-invalid')).toBe('true')
  fail = false
  await click(retry)
  await until(() => ward.value === 'Phường Hoàn Kiếm', 'the chosen ward shown once its list arrives')
  expect(host.querySelector('.vui-address-failed')).toBeNull()
  expect(ward.disabled).toBe(false)
})

test('LichBloc: one name reads the whole day; red days say why in words; buttons turn the sheet and announce it', async () => {
  const seen: Date[] = []
  const view = await mount(<LichBloc defaultDate={new Date(2026, 1, 16)} navigation onDateChange={(d) => seen.push(d)} />)
  const root = view.querySelector('.vui-lich-bloc')!
  const sheet = () => view.querySelector('.vui-lich-bloc-sheet')!
  const name = () => sheet().getAttribute('aria-label')!
  const live = view.querySelector('[aria-live]')!

  // 16 February 2026, a Monday: the 29th and last day of the twelfth month of Ất Tỵ
  expect(sheet().getAttribute('role')).toBe('img')
  for (const part of ['16', '2026', '29', 'Chạp', 'thiếu', 'Ất Tỵ', 'Tân Dậu', 'Giao thừa']) expect(name()).toContain(part)
  expect(sheet().querySelector('.vui-lich-bloc-lunar-number')!.textContent).toBe('29')
  // Nothing is announced or animated before a turn
  expect(live.textContent).toBe('')
  expect(root.hasAttribute('data-turn')).toBe(false)

  const [previous, , next] = [...view.querySelectorAll('.vui-lich-bloc-nav button')] as HTMLButtonElement[]
  expect(next.getAttribute('aria-label')).toBe('Ngày sau')
  await focus(next)
  await press('Enter')
  // Tết: a Tuesday, red because it is a holiday, and the holiday is named on the sheet and in the name
  expect(root.hasAttribute('data-red')).toBe(true)
  expect(root.getAttribute('data-turn')).toBe('next')
  expect(sheet().querySelector('.vui-lich-bloc-day')!.textContent).toBe('17')
  expect(sheet().querySelector('.vui-lich-bloc-holiday')!.textContent).toContain('Tết')
  for (const part of ['mùng 1', 'Giêng', 'đủ', 'Bính Ngọ', 'Nhâm Tuất', 'Canh Dần', 'Tết']) expect(name()).toContain(part)
  expect(live.textContent).toBe(name())
  expect(seen.map((d) => d.getDate())).toEqual([17])
  expect(document.activeElement).toBe(next)

  await click(previous)
  await click(previous)
  // Sunday 15 February: red with no holiday, and the weekday says so
  expect(root.getAttribute('data-turn')).toBe('previous')
  expect(root.hasAttribute('data-red')).toBe(true)
  expect(sheet().querySelector('.vui-lich-bloc-holiday')).toBeNull()
  expect(sheet().querySelector('.vui-lich-bloc-weekday')!.textContent!.toLowerCase()).toContain('chủ nhật')
})

test('LichBloc: a leap month and a solar term are on the sheet; controlled, with own holidays and English words', async () => {
  const view = await mount(
    <>
      <LichBloc date={new Date(2025, 6, 25)} />
      <LichBloc date={new Date(2026, 11, 22)} locale='en' holidays={[{ date: new Date(2026, 11, 22, 9), name: 'Clan meeting' }]} />
      <LichBloc date={new Date(2026, 11, 21)} holidays={false} />
    </>
  )
  const [leap, term, plain] = [...view.querySelectorAll('.vui-lich-bloc')]
  expect(leap.querySelector('.vui-lich-bloc-lunar-month')!.textContent).toBe('Tháng Sáu nhuận (thiếu)')
  expect(leap.querySelector('.vui-lich-bloc-term')).toBeNull()
  expect(leap.querySelector('.vui-lich-bloc-nav')).toBeNull()

  expect(term.querySelector('.vui-lich-bloc-term')!.textContent).toBe('Winter solstice (Đông chí)')
  expect(term.querySelector('.vui-lich-bloc-holiday')!.textContent).toBe('Clan meeting')
  expect(term.hasAttribute('data-red')).toBe(true)
  const name = term.querySelector('[role="img"]')!.getAttribute('aria-label')!
  for (const part of ['December', 'Clan meeting', 'lunar day 14 of month 11', 'Bính Ngọ', 'Winter solstice']) expect(name).toContain(part)

  // An ordinary Monday: black, no holiday line, no term
  expect(plain.hasAttribute('data-red')).toBe(false)
  expect(plain.querySelector('.vui-lich-bloc-holiday')).toBeNull()
  expect(plain.querySelector('.vui-lich-bloc-term')).toBeNull()
})

test('Menubar: one Tab stop; Left and Right move between the menus, also while one is open; Esc closes and focus returns', async () => {
  let saved = 0
  const view = await mount(
    <Menubar aria-label='Menu ứng dụng'>
      <MenubarMenu>
        <MenubarTrigger>Tệp</MenubarTrigger>
        <MenubarContent>
          <MenubarItem shortcut={['Ctrl', 'S']} keyshortcuts='Control+S' onClick={() => saved++}>Lưu</MenubarItem>
          <MenubarSub>
            <MenubarSubTrigger>Xuất</MenubarSubTrigger>
            <MenubarSubContent>
              <MenubarItem>PDF</MenubarItem>
            </MenubarSubContent>
          </MenubarSub>
        </MenubarContent>
      </MenubarMenu>
      <MenubarMenu>
        <MenubarTrigger>Xem</MenubarTrigger>
        <MenubarContent>
          <MenubarCheckboxItem defaultChecked>Thanh bên</MenubarCheckboxItem>
        </MenubarContent>
      </MenubarMenu>
    </Menubar>
  )
  const bar = view.querySelector('.vui-menubar')!
  expect(bar.getAttribute('role')).toBe('menubar')
  const [file, look] = [...bar.querySelectorAll<HTMLElement>('.vui-menubar-trigger')]
  const menu = () => document.querySelector('[role="menu"]')
  // Roving focus: only one of the names is in the Tab order
  expect([file, look].filter((el) => el.tabIndex === 0)).toHaveLength(1)

  await focus(file)
  await press('ArrowRight')
  expect(document.activeElement).toBe(look)
  await press('ArrowLeft')
  expect(document.activeElement).toBe(file)

  await press('ArrowDown')
  await until(() => menu()?.textContent?.includes('Lưu'), 'the Tệp menu')
  expect(file.hasAttribute('data-popup-open')).toBe(true)
  // The shortcut is drawn as keys, hidden from screen readers, and told to them on the item
  const save = [...document.querySelectorAll('[role="menuitem"]')].find((el) => el.textContent?.includes('Lưu'))!
  expect(save.getAttribute('aria-keyshortcuts')).toBe('Control+S')
  expect([...save.querySelectorAll('.vui-menu-shortcut[aria-hidden="true"] kbd')].map((el) => el.textContent)).toEqual(['Ctrl', 'S'])
  const sub = [...document.querySelectorAll('[role="menuitem"]')].find((el) => el.textContent?.includes('Xuất'))!
  expect(sub.getAttribute('aria-haspopup')).toBe('menu')

  // With a menu open, Right opens the next menu
  await until(() => menu()?.contains(document.activeElement) || document.activeElement === menu(), 'focus inside the open menu')
  await press('ArrowRight')
  await until(() => look.hasAttribute('data-popup-open'), 'the Xem menu open')
  await until(() => !file.hasAttribute('data-popup-open'), 'the Tệp menu closed')
  expect(document.querySelector('[role="menuitemcheckbox"]')!.getAttribute('aria-checked')).toBe('true')

  await until(() => document.activeElement !== look && document.activeElement !== document.body, 'focus inside the Xem menu')
  await press('Escape')
  await until(() => !look.hasAttribute('data-popup-open'), 'the menu closed')
  await until(() => document.activeElement === look, 'focus back on the name of the menu')
  expect(saved).toBe(0)
})

/** A drag as the browser sends it: down on the handle, moves, up. */
async function drag(handle: Element, from: number, to: number, axis: 'clientX' | 'clientY' = 'clientX') {
  const at = (type: string, where: number) =>
    handle.dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, button: 0, pointerType: 'mouse', pointerId: 1, [axis]: where }))
  await act(async () => void at('pointerdown', from))
  await act(async () => void at('pointermove', to))
  await act(async () => void at('pointerup', to))
}

/** The test DOM lays nothing out: give a panel a size, as a browser would. */
function sized(panel: Element, width: number, height: number) {
  panel.getBoundingClientRect = () => ({ x: 0, y: 0, left: 0, top: 0, right: width, bottom: height, width, height, toJSON: () => ({}) })
}

test('Resizable: keys and a drag move the handle within min and max, and it reports the size', async () => {
  const seen: number[][] = []
  const view = await mount(
    <Resizable onSizesChange={(sizes) => seen.push(sizes)}>
      <ResizablePanel defaultSize={30} min={20} max={60} label='Danh sách'>a</ResizablePanel>
      <ResizablePanel min={30}>b</ResizablePanel>
    </Resizable>
  )
  const group = view.querySelector('.vui-resizable')!
  const [first, second] = [...group.querySelectorAll<HTMLElement>('.vui-resizable-panel')]
  const handle = group.querySelector<HTMLElement>('[role="separator"]')!
  const now = () => Number(handle.getAttribute('aria-valuenow'))
  expect(handle.tabIndex).toBe(0)
  expect(handle.getAttribute('aria-orientation')).toBe('vertical')
  expect(handle.getAttribute('aria-controls')).toBe(first.id)
  expect(handle.getAttribute('aria-label')).toBe('Đổi cỡ khung: Danh sách')
  expect([now(), handle.getAttribute('aria-valuemin'), handle.getAttribute('aria-valuemax')]).toEqual([30, '20', '60'])
  expect([first.style.flexGrow, second.style.flexGrow]).toEqual(['30', '70'])

  await focus(handle)
  await press('ArrowRight')
  expect(now()).toBe(35)
  expect(seen.at(-1)).toEqual([35, 65])
  await press('ArrowLeft')
  await press('ArrowLeft')
  await press('ArrowLeft')
  await press('ArrowLeft')
  // 15 would be under the minimum
  expect(now()).toBe(20)
  await press('End')
  expect(now()).toBe(60)
  await press('ArrowRight')
  expect(now()).toBe(60)
  await press('Home')
  expect(now()).toBe(20)
  // Up and Down belong to a vertical group
  await press('ArrowDown')
  expect(now()).toBe(20)

  sized(first, 200, 400)
  sized(second, 800, 400)
  await drag(handle, 200, 300)
  expect(now()).toBe(30)
  expect([first.style.flexGrow, second.style.flexGrow]).toEqual(['30', '70'])
  expect(group.hasAttribute('data-dragging')).toBe(false)
  await drag(handle, 300, 950)
  expect(now()).toBe(60)
  await drag(handle, 600, 0)
  expect(now()).toBe(20)
})

test('Resizable: right to left the first panel is on the right; vertical uses Up and Down; a collapsible panel folds', async () => {
  const rtl = await mount(
    <div dir='rtl' style={{ direction: 'rtl' }}>
      <Resizable locale='en'>
        <ResizablePanel defaultSize={40}>a</ResizablePanel>
        <ResizablePanel>b</ResizablePanel>
        <ResizablePanel defaultSize={20}>c</ResizablePanel>
      </Resizable>
    </div>
  )
  const handles = [...rtl.querySelectorAll<HTMLElement>('[role="separator"]')]
  expect(handles.map((el) => el.getAttribute('aria-label'))).toEqual(['Resize panel 1', 'Resize panel 2'])
  expect(handles.map((el) => el.getAttribute('aria-valuenow'))).toEqual(['40', '40'])
  await focus(handles[0])
  await press('ArrowLeft')
  expect(handles[0].getAttribute('aria-valuenow')).toBe('45')
  // Only the two panels beside the handle change
  expect(handles[1].getAttribute('aria-valuenow')).toBe('35')
  expect(rtl.querySelectorAll<HTMLElement>('.vui-resizable-panel')[2].style.flexGrow).toBe('20')
  await press('ArrowRight')
  expect(handles[0].getAttribute('aria-valuenow')).toBe('40')
  // The two panels beside the first handle hold 80% of the group in 800px
  const beside = [...rtl.querySelectorAll('.vui-resizable-panel')]
  sized(beside[0], 400, 400)
  sized(beside[1], 400, 400)
  // Dragging towards the left grows the panel on the right
  await drag(handles[0], 600, 500)
  expect(handles[0].getAttribute('aria-valuenow')).toBe('50')
  await cleanup()

  const view = await mount(
    <Resizable orientation='vertical'>
      <ResizablePanel defaultSize={30} min={20} collapsible>a</ResizablePanel>
      <ResizablePanel>b</ResizablePanel>
    </Resizable>
  )
  const group = view.querySelector('.vui-resizable')!
  const panel = group.querySelector<HTMLElement>('.vui-resizable-panel')!
  const handle = group.querySelector<HTMLElement>('[role="separator"]')!
  const now = () => handle.getAttribute('aria-valuenow')
  expect(group.getAttribute('data-orientation')).toBe('vertical')
  expect(handle.getAttribute('aria-orientation')).toBe('horizontal')
  expect(handle.getAttribute('aria-valuemin')).toBe('0')
  await focus(handle)
  await press('ArrowDown')
  expect(now()).toBe('35')
  await press('ArrowRight')
  expect(now()).toBe('35')
  await press('Enter')
  expect(now()).toBe('0')
  expect(panel.hasAttribute('data-collapsed')).toBe(true)
  await press('Enter')
  expect(now()).toBe('35')
  expect(panel.hasAttribute('data-collapsed')).toBe(false)
  // Keys: down to the minimum first, then folded; one step up brings the minimum back
  await press('ArrowUp')
  await press('ArrowUp')
  await press('ArrowUp')
  expect(now()).toBe('20')
  await press('ArrowUp')
  expect(now()).toBe('0')
  await press('ArrowDown')
  expect(now()).toBe('20')
  // A drag folds it once past half the minimum
  sized(panel, 300, 200)
  sized(group.querySelectorAll('.vui-resizable-panel')[1], 300, 800)
  await drag(handle, 200, 120, 'clientY')
  expect(now()).toBe('20')
  await drag(handle, 200, 50, 'clientY')
  expect(now()).toBe('0')
})

test('Tree: ids stay apart for look-alike item ids; keys in a control or with a modifier are left alone; a word typed stays on its item', async () => {
  const items: TreeNode[] = [
    { id: 'Văn', label: 'Văn' },
    { id: 'Vân', label: 'Vân' },
    { id: 'a/b', label: 'Bính' },
    { id: 'a.b', label: <>Bảo <input aria-label='Ghi chú' /></>, textValue: 'Bảo' }
  ]
  const host = await mount(<Tree aria-label='Tên' items={items} />)
  const rows = [...host.querySelectorAll<HTMLElement>('[role=treeitem]')]
  expect(new Set(rows.map((row) => row.querySelector('.vui-tree-label')!.id)).size).toBe(4)
  await focus(rows[0])
  await press('ArrowDown')
  expect(document.activeElement).toBe(rows[1])
  // Alt + arrow is the browser's
  await act(async () => {
    rows[1].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', altKey: true, bubbles: true, cancelable: true }))
  })
  expect(document.activeElement).toBe(rows[1])
  // A key typed in the note field stays there
  const note = rows[3].querySelector('input')!
  await focus(note)
  await press('ArrowUp')
  await press('v')
  expect(document.activeElement).toBe(note)
  // "B" then "Bi": the second letter keeps the word on Bính instead of hopping on
  await focus(rows[0])
  await act(async () => {
    for (const key of ['b', 'i']) rows[0].ownerDocument.activeElement!.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }))
  })
  expect(document.activeElement).toBe(rows[2])
})

test('VietQR: props that cannot make a code show a note in its place instead of breaking the page', async () => {
  const error = console.error
  console.error = () => {}
  try {
    const host = await mount(<VietQR bin='970415' account='' amount={0} />)
    expect(host.querySelector('svg')).toBeNull()
    expect(host.querySelector('.vui-vietqr-invalid[role=alert]')).not.toBeNull()
  } finally {
    console.error = error
  }
})

test('RatingDisplay: a score is drawn to the nearest half flower', async () => {
  const host = await mount(
    <>
      <RatingDisplay value={4.5} label='4,5 trên 5' />
      <RatingDisplay value={4.8} label='4,8 trên 5' />
    </>
  )
  const [half, full] = [...host.querySelectorAll('.vui-rating')].map((el) => [...el.children].map((item) => item.getAttribute('data-on')))
  expect(half).toEqual(['', '', '', '', 'half'])
  expect(full).toEqual(['', '', '', '', ''])
})

test('resizePanels: a fold the other panel cannot take stops at the nearest size both accept, not where the drag began', () => {
  const limits = [
    { min: 40, max: 100, collapsible: true },
    { min: 10, max: 70, collapsible: false }
  ]
  expect(resizePanels([50, 50], limits, 0, -45, 'drag')).toEqual([40, 60])
})

test('Command: a key event without a key is ignored; closed by the parent, it opens again with an empty search', async () => {
  let setOpen: (open: boolean) => void = () => {}
  function Host() {
    const [open, set] = useState(true)
    setOpen = set
    return <Command items={commands} open={open} onOpenChange={set} hotkey='k' />
  }
  await mount(<Host />)
  await act(async () => {
    document.dispatchEvent(new KeyboardEvent('keydown', { bubbles: true }))
  })
  const search = await until(() => document.querySelector<HTMLInputElement>('.vui-command input'), 'the search field')
  await type(search, 'luu')
  await act(async () => setOpen(false))
  await act(async () => setOpen(true))
  const again = await until(() => document.querySelector<HTMLInputElement>('.vui-command input'), 'the search field again')
  expect(again.value).toBe('')
})

test('SkipLink shows only while it has the focus; Enter takes the focus to the content, not the address', async () => {
  const css = await Bun.file(new URL('../../src/css/components/skip-link.css', import.meta.url)).text()
  const host = await mount(
    <>
      <style>{css}</style>
      <SkipLink href='#content' />
      <main id='content'>Page</main>
    </>
  )
  const link = host.querySelector('a')!
  const hidden = () => {
    // happy-dom keeps the computed style over a change of focus; a changed attribute renews it
    link.toggleAttribute('data-renew')
    return getComputedStyle(link).clipPath === 'inset(50%)'
  }
  expect(hidden()).toBe(true)
  await focus(link)
  expect(hidden()).toBe(false)
  const before = location.href
  await press('Enter')
  expect(document.activeElement).toBe(host.querySelector('main'))
  expect(location.href).toBe(before)
  expect(hidden()).toBe(true)
})

test('toast: the same id takes the place of the one on screen, and Infinity stays until closed', async () => {
  await mount(<Toaster />)
  let close!: () => void
  await act(async () => void toast({ id: 'session', title: 'first', duration: 1 }))
  await act(async () => void (close = toast.error('second', { id: 'session', duration: Infinity })))
  await until(() => $('.vui-toast')?.textContent?.includes('second'), 'the second')
  await act(async () => new Promise((resolve) => setTimeout(resolve, 30)))
  expect(document.querySelectorAll('.vui-toast')).toHaveLength(1)
  expect($('.vui-toast')!.getAttribute('data-tone')).toBe('danger')
  await act(async () => close())
  await until(() => !$('.vui-toast'), 'it to close')
})

test('Stat with href: the label is the link of the whole tile, also through a router', async () => {
  const host = await mount(
    <Stats>
      <Stat label='To review' value={3} tone='danger' href='/review' />
      <Stat label='Orders' value={9} render={<a href='/orders' data-router='' />} />
      <Stat label='Plain' value={1} />
    </Stats>
  )
  const links = [...host.querySelectorAll('dt a.vui-stat-link')]
  expect(links.map((link) => [link.textContent, link.getAttribute('href')])).toEqual([['To review', '/review'], ['Orders', '/orders']])
  expect(links[1]!.hasAttribute('data-router')).toBe(true)
  expect(host.querySelector('.vui-stat')!.getAttribute('data-tone')).toBe('danger')
})

test('toast: onClose says whether the action was pressed, once', async () => {
  await mount(<Toaster />)
  const closed: string[] = []
  const show = (title: string, duration?: number) =>
    act(async () => void toast({ title, duration, action: { label: 'Undo', altText: 'or press Z', onClick: () => closed.push('undo') }, onClose: (how) => closed.push(`${title}: ${how}`) }))
  await show('first')
  await click(await until(() => $('.vui-toast-action'), 'the action'))
  await until(() => !$('.vui-toast'), 'it to close')
  await show('second')
  await click(await until(() => $('.vui-toast-close'), 'the close button'))
  await until(() => !$('.vui-toast'), 'it to close')
  await show('third', 1)
  await until(() => closed.length === 4, 'its time to be up')
  expect(closed).toEqual(['undo', 'first: action', 'second: closed', 'third: closed'])
})

test('toast: an error on screen is not hidden from screen readers while its buttons take focus', async () => {
  await mount(<Toaster />)
  await act(async () => void toast.error('Not saved', { duration: Infinity }))
  const shown = await until(() => $('.vui-toast'), 'the toast')
  expect(shown.closest('[aria-hidden="true"]')).toBeNull()
  expect($('.vui-toast-close')!.hasAttribute('aria-hidden')).toBe(false)
  expect($('[role="alert"]')!.textContent).toContain('Not saved')
  await click($('.vui-toast-close')!)
  await until(() => !$('.vui-toast'), 'it to close')
})

test('Combobox: Esc on a closed list keeps the chosen item, and focus selects its name', async () => {
  const provinces = [{ value: 'HN', label: 'Hà Nội' }, { value: 'HUE', label: 'Huế' }]
  const host = await mount(<Combobox label='Quê quán' items={provinces} defaultValue={provinces[0]} />)
  const input = host.querySelector('input')!
  await focus(input)
  expect([input.selectionStart, input.selectionEnd]).toEqual([0, 'Hà Nội'.length])
  await press('Escape')
  expect(input.value).toBe('Hà Nội')
  // Esc still closes an open list
  await click(host.querySelector('.vui-combobox-trigger')!)
  await until(() => $('[role="option"]'), 'the list')
  await focus(input)
  await press('Escape')
  await until(() => !$('[role="option"]'), 'the list to close')
})

test('Command: on a Mac Ctrl+K opens it too, but not from a text field', async () => {
  const own = Object.getOwnPropertyDescriptor(navigator, 'platform')
  Object.defineProperty(navigator, 'platform', { configurable: true, get: () => 'MacIntel' })
  try {
    const host = await mount(<><input id='note' /><Command items={commands} /></>)
    const send = (target: EventTarget, init: KeyboardEventInit) => act(async () => void target.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', bubbles: true, cancelable: true, ...init })))
    await send(host.querySelector('#note')!, { ctrlKey: true })
    expect($('[role="dialog"]')).toBeNull()
    await send(document.body, { ctrlKey: true })
    await until(() => $('[role="dialog"]'), 'the palette')
  } finally {
    if (own) Object.defineProperty(navigator, 'platform', own)
    else delete (navigator as { platform?: string }).platform
  }
})

test('TableSortHeader: figures start from the largest, and a third press takes the order off', async () => {
  const told: TableSort[] = []
  function Sorted() {
    const [sort, setSort] = useState<TableSort>(null)
    return (
      <Table label='Costs' sort={sort} onSortChange={(next) => (told.push(next), setSort(next))}>
        <thead><tr><TableSortHeader column='cost' first='descending' clearable>Cost</TableSortHeader></tr></thead>
      </Table>
    )
  }
  const host = await mount(<Sorted />)
  for (let i = 0; i < 4; i++) await click(host.querySelector('th button')!)
  expect(told.map((one) => one?.direction ?? null)).toEqual(['descending', 'ascending', null, 'descending'])
})

test('Input: countBy measures the text its own way; action stands beside the box', async () => {
  const bytes = (text: string) => new TextEncoder().encode(text).length
  const host = await mount(<Input label='Name' maxCount={5} countBy={bytes} defaultValue='Huế' action={<Button>Check</Button>} />)
  const count = () => host.querySelector('.vui-field-count')!
  expect(count().textContent).toBe('5 / 5')
  await type(host.querySelector('input')!, 'Huế1')
  expect(count().textContent).toBe('6 / 5')
  expect(count().hasAttribute('data-over')).toBe(true)
  expect(host.querySelector('.vui-input-row > input + button')!.textContent).toBe('Check')
})

test('Avatar with an icon keeps its name; Button pressed says so; Stat can say that less is better', async () => {
  const host = await mount(
    <>
      <Avatar name='Review team' icon='🐢' />
      <Button pressed>Only mine</Button>
      <Button pressed={false}>Only open</Button>
      <Button>Plain</Button>
      <Stat label='Errors' value={3} trend='down' goodTrend='down' />
    </>
  )
  const avatar = host.querySelector('.vui-avatar')!
  expect([avatar.textContent, avatar.getAttribute('aria-label')]).toEqual(['🐢', 'Review team'])
  expect([...host.querySelectorAll('button')].map((el) => el.getAttribute('aria-pressed'))).toEqual(['true', 'false', null])
  expect(host.querySelector('.vui-stat-trend')!.getAttribute('data-good')).toBe('down')
})

test('SegmentBar: the list says every part, the bar leaves out the empty ones', async () => {
  const host = await mount(<SegmentBar label='Tasks' hideLegend segments={[{ name: 'Done', value: 3, tone: 'success' }, { name: 'Blocked', value: 0, tone: 'danger' }, { name: 'To do', value: 1 }]} />)
  const list = host.querySelector('ul')!
  expect([...list.children].map((el) => el.textContent)).toEqual(['Done 3', 'Blocked 0', 'To do 1'])
  expect(referenced(list, 'aria-labelledby')).toEqual(['Tasks'])
  expect(host.querySelectorAll('.vui-segment-bar-part')).toHaveLength(2)
})

test('DrawerActions: toasts get room above the buttons while the drawer is open', async () => {
  const room = () => document.documentElement.style.getPropertyValue('--vui-toaster-inset')
  const box = HTMLElement.prototype.getBoundingClientRect
  HTMLElement.prototype.getBoundingClientRect = function (this: HTMLElement) {
    return this.className === 'vui-drawer-actions' ? new DOMRect(0, window.innerHeight - 70, 400, 70) : box.call(this)
  }
  try {
    await mount(
      <Drawer defaultOpen>
        <DrawerContent>
          <DrawerTitle>Order</DrawerTitle>
          <DrawerActions><Button>Save</Button></DrawerActions>
        </DrawerContent>
      </Drawer>
    )
    await act(async () => void window.dispatchEvent(new Event('resize')))
    expect(room()).toBe('70px')
    await cleanup()
    expect(room()).toBe('')
  } finally {
    HTMLElement.prototype.getBoundingClientRect = box
  }
})
