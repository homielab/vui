// Form states that must hold together: error={false} keeps a field's own message, a chosen year
// stays in the form, a server-rendered countdown catches up, and a focused day keeps its ring.
import { afterEach, expect, setSystemTime, test } from 'bun:test'
import { readFileSync } from 'node:fs'
import { act } from 'react'
import { hydrateRoot } from 'react-dom/client'
import { renderToString } from 'react-dom/server'

import { AddressSelect } from '../../registry/vui/ui/address-select'
import { Countdown } from '../../registry/vui/ui/countdown'
import { DatePicker } from '../../registry/vui/ui/date-picker'
import { HoaGiapPicker } from '../../registry/vui/ui/hoa-giap'
import { PhoneInput } from '../../registry/vui/ui/id-input'
import { parseCss, specificity } from '../unit/css-rules.mjs'
import { blur, cleanup, click, mount, type } from './dom'

afterEach(cleanup)

test('error={false} keeps the message of DatePicker, PhoneInput and the hint of AddressSelect', async () => {
  const host = await mount(
    <form>
      <DatePicker id='d' label='Ngày' error={false} />
      <PhoneInput id='p' label='Số điện thoại' error={false} />
      <AddressSelect legend='Địa chỉ' hint='Theo căn cước.' error={false} loadWards={async () => []} />
    </form>
  )
  const date = host.querySelector<HTMLInputElement>('#d')!
  await type(date, '31/02/2026')
  await blur(date)
  expect(date.getAttribute('aria-invalid')).toBe('true')
  const phone = host.querySelector<HTMLInputElement>('#p')!
  await type(phone, '0912')
  await blur(phone)
  const alerts = [...host.querySelectorAll('[role=alert]')].map((el) => el.textContent)
  expect(alerts.length).toBe(2)
  expect(alerts.every((text) => text!.length > 0)).toBe(true)
  expect(host.querySelector('.vui-address')!.textContent).toContain('Theo căn cước.')
})

test('HoaGiapPicker: the chosen year stays in the form while another cycle is shown', async () => {
  const host = await mount(
    <form>
      <HoaGiapPicker legend='Năm sinh' name='nam' defaultValue={1990} required />
    </form>
  )
  const form = host.querySelector('form')!
  await click(host.querySelector('button[aria-label="60 năm sau"]')!)
  expect(host.querySelector('input[type=radio][value="1990"]')).toBeNull()
  expect(new FormData(form).getAll('nam')).toEqual(['1990'])
  expect(form.checkValidity()).toBe(true)
  await click(host.querySelector('button[aria-label="60 năm trước"]')!)
  expect(new FormData(form).getAll('nam')).toEqual(['1990'])
})

test('Countdown: numbers rendered on the server show the time left once the page hydrates', async () => {
  const to = new Date(2027, 0, 10)
  setSystemTime(new Date(2027, 0, 1))
  const host = document.body.appendChild(document.createElement('div'))
  host.innerHTML = renderToString(<Countdown to={to} label='Còn' units={['days']} />)
  expect(host.querySelector('.vui-countdown-value')!.textContent).toBe('9')
  // Opened three days after the page was built
  setSystemTime(new Date(2027, 0, 4))
  const root = await act(async () => hydrateRoot(host, <Countdown to={to} label='Còn' units={['days']} />))
  expect(host.querySelector('.vui-countdown-value')!.textContent).toBe('6')
  await act(async () => root.unmount())
  setSystemTime()
})

// The declaration that wins on an element, or on its pseudo-element, as the cascade picks it
// (top level, not in @media)
const winning = (file: string, el: Element, prop: string, pseudo = '') => {
  const { entries } = parseCss(readFileSync(new URL(`../../src/css/components/${file}`, import.meta.url), 'utf8'))
  const matching = entries
    .map((entry, order) => ({ ...entry, order, spec: specificity(entry.sel) as number[] }))
    .filter((e) => !e.ctx.includes('@media') && e.sel.endsWith(pseudo) && e.decls.some((d: string) => d.startsWith(`${prop}:`)) && el.matches(e.sel.slice(0, e.sel.length - pseudo.length)))
  matching.sort((a, b) => a.spec[0] - b.spec[0] || a.spec[1] - b.spec[1] || a.spec[2] - b.spec[2] || a.order - b.order)
  return matching.at(-1)!.decls.findLast((d: string) => d.startsWith(`${prop}:`))!
}
const winningShadow = (file: string, el: Element) => winning(file, el, 'box-shadow')

test("today's frame stands out from its cell: on its own, chosen, and inside a range", () => {
  const frame = (cell: string) => {
    document.body.innerHTML = `<table class="vui-calendar-grid"><tbody><tr><td ${cell}><button class="vui-calendar-day" aria-current="date">1</button></td></tr></tbody></table>`
    return winning('calendar.css', document.querySelector('button')!, 'border', '::before')
  }
  expect(frame('aria-selected="false"')).toContain('--vui-color-primary-default')
  expect(frame('aria-selected="true" data-range="middle"')).toContain('--vui-color-primary-default')
  // On the solid cinnabar of a chosen day the frame takes the colour of its text
  expect(frame('aria-selected="true"')).toContain('--vui-color-primary-on')
  expect(frame('aria-selected="true" data-range="start"')).toContain('--vui-color-primary-on')
})

test('the focus ring shows on a day and a year that are both selected and current', () => {
  document.body.innerHTML = `
    <table class="vui-calendar-grid"><tbody><tr><td aria-selected="true"><button class="vui-calendar-day" aria-current="date">1</button></td></tr></tbody></table>
    <label class="vui-hoa-giap-year" aria-current="true"><input type="radio" checked></label>`
  const day = document.querySelector('button')!
  day.focus()
  expect(winningShadow('calendar.css', day)).toContain('--vui-color-focus')
  document.querySelector('input')!.focus()
  const year = document.querySelector('label')!
  expect(winningShadow('hoa-giap.css', year)).toContain('--vui-color-focus')
  expect(winningShadow('hoa-giap.css', year)).toContain('inset')
})
