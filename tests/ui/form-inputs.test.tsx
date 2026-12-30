// Inputs as people use them: a caller's ref, Backspace on a separator, form.reset(), today from
// the browser's clock, keys that belong to the system, a code completed once, a year cleared.
import { afterEach, expect, setSystemTime, test } from 'bun:test'
import { act, createRef, useState } from 'react'
import { hydrateRoot } from 'react-dom/client'
import { renderToString } from 'react-dom/server'

import { Calendar } from '../../registry/vui/ui/calendar'
import { CurrencyInput } from '../../registry/vui/ui/currency-input'
import { DatePicker } from '../../registry/vui/ui/date-picker'
import { HoaGiapPicker } from '../../registry/vui/ui/hoa-giap'
import { PhoneInput } from '../../registry/vui/ui/id-input'
import { Input } from '../../registry/vui/ui/input'
import { OtpInput } from '../../registry/vui/ui/otp'
import { Textarea } from '../../registry/vui/ui/textarea'
import { blur, cleanup, click, focus, mount, press, type } from './dom'

afterEach(cleanup)

/** Puts the caret at `at` in a field and presses a key there. */
async function keyAt(el: HTMLInputElement, at: number, key: string) {
  await focus(el)
  el.setSelectionRange(at, at)
  await press(key)
}

test('CurrencyInput and PhoneInput: a caller ref gets the input and the caret still follows the digits', async () => {
  const money = createRef<HTMLInputElement>()
  const phone = createRef<HTMLInputElement>()
  const host = await mount(
    <>
      <CurrencyInput label='Số tiền' ref={money} />
      <PhoneInput label='Số điện thoại' ref={phone} />
    </>
  )
  const [a, b] = host.querySelectorAll('input:not([type=hidden])')
  expect(money.current).toBe(a as HTMLInputElement)
  expect(phone.current).toBe(b as HTMLInputElement)
  await type(money.current!, '1000')
  // Typed 0 after the 1 of 1.000: the caret stays after "10", not at the end
  await act(async () => {
    const el = money.current!
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(el, '10.000'.replace('.', ''))
    el.setSelectionRange(2, 2)
    el.dispatchEvent(new Event('input', { bubbles: true }))
  })
  expect(money.current!.value).toBe('10.000')
  expect(money.current!.selectionStart).toBe(2)
})

test('Backspace and Delete on a separator delete the digit beyond it', async () => {
  const host = await mount(
    <>
      <CurrencyInput label='Số tiền' defaultValue={1_234_567} />
      <PhoneInput label='Số điện thoại' defaultValue='0912345678' />
    </>
  )
  const [money, phone] = host.querySelectorAll<HTMLInputElement>('input:not([type=hidden])')
  expect(money.value).toBe('1.234.567')
  await keyAt(money, 2, 'Backspace')
  expect(money.value).toBe('234.567')
  expect(money.selectionStart).toBe(0)
  await keyAt(money, 3, 'Delete')
  expect(money.value).toBe('23.467')
  expect(phone.value).toBe('0912 345 678')
  await keyAt(phone, 5, 'Backspace')
  expect(phone.value).toBe('0913 456 78')
  expect(phone.selectionStart).toBe(3)
})

test('CurrencyInput: a fractional amount is rounded to whole đồng instead of failing', async () => {
  const host = await mount(<CurrencyInput label='Số tiền' name='tien' defaultValue={100000 * 1.1} />)
  expect(host.querySelector<HTMLInputElement>('.vui-currency-input')!.value).toBe('110.000')
  expect(host.querySelector<HTMLInputElement>('input[name=tien]')!.value).toBe('110000')
})

test('form.reset() brings CurrencyInput, PhoneInput and DatePicker back to their default values', async () => {
  const host = await mount(
    <form>
      <CurrencyInput label='Số tiền' name='tien' defaultValue={5000} />
      <PhoneInput label='Số điện thoại' name='dt' />
      <DatePicker id='d' label='Ngày' name='ngay' defaultValue={new Date(2026, 1, 17)} />
    </form>
  )
  const form = host.querySelector('form')!
  const [money, phone] = host.querySelectorAll<HTMLInputElement>('.vui-currency-input, .vui-id-input')
  const date = host.querySelector<HTMLInputElement>('#d')!
  await type(money, '9.000')
  await type(phone, '0912')
  await blur(phone)
  await type(date, '31/02/2026')
  await blur(date)
  expect(host.querySelectorAll('[role=alert]').length).toBe(2)
  await act(async () => form.reset())
  const sent = new FormData(form)
  expect([sent.get('tien'), sent.get('dt'), sent.get('ngay')]).toEqual(['5000', '', '2026-02-17'])
  expect(money.value).toBe('5.000')
  expect(phone.value).toBe('')
  expect(host.querySelectorAll('[role=alert]').length).toBe(0)
})

test('Calendar: today is marked by the browser clock after hydration, not by the server', async () => {
  const calendar = <Calendar defaultMonth={new Date(2027, 0, 1)} />
  setSystemTime(new Date(2027, 0, 9))
  const host = document.body.appendChild(document.createElement('div'))
  host.innerHTML = renderToString(calendar)
  expect(host.querySelector('[aria-current=date]')).toBeNull()
  setSystemTime(new Date(2027, 0, 10))
  const errors: unknown[] = []
  const root = await act(async () => hydrateRoot(host, calendar, { onRecoverableError: (error) => errors.push(error) }))
  expect(host.querySelector('[aria-current=date]')!.textContent).toBe('10')
  expect(errors).toEqual([])
  await act(async () => root.unmount())
  setSystemTime()
})

test('Calendar: an arrow with Alt, Cmd or Ctrl is left to the browser', async () => {
  const host = await mount(<Calendar defaultValue={new Date(2026, 1, 17)} />)
  await focus(host.querySelector<HTMLElement>('.vui-calendar-day[tabindex="0"]')!)
  for (const modifier of ['altKey', 'metaKey', 'ctrlKey']) {
    await act(async () => {
      document.activeElement!.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', [modifier]: true, bubbles: true, cancelable: true }))
    })
    expect(document.activeElement!.textContent).toBe('17')
  }
  await press('ArrowRight')
  expect(document.activeElement!.textContent).toBe('18')
})

test('OtpInput: onComplete fires once per code, not again on extra keys', async () => {
  const codes: string[] = []
  const host = await mount(<OtpInput label='Mã' length={4} onComplete={(code) => codes.push(code)} />)
  const input = host.querySelector<HTMLInputElement>('input')!
  await type(input, '1234')
  await type(input, '12345')
  await type(input, '123456')
  expect(codes).toEqual(['1234'])
  await type(input, '123')
  await type(input, '1239')
  expect(codes).toEqual(['1234', '1239'])
})

test('HoaGiapPicker: a controlled value can be cleared with null', async () => {
  let clear = () => {}
  function Form() {
    const [year, setYear] = useState<number | null>(1990)
    clear = () => setYear(null)
    return (
      <form>
        <HoaGiapPicker legend='Năm sinh' name='nam' value={year} onValueChange={setYear} />
      </form>
    )
  }
  const host = await mount(<Form />)
  const form = host.querySelector('form')!
  expect(new FormData(form).get('nam')).toBe('1990')
  await act(async () => clear())
  expect(new FormData(form).get('nam')).toBeNull()
  expect(host.querySelectorAll('input:checked').length).toBe(0)
  await click(host.querySelector('input[value="1991"]')!)
  expect(new FormData(form).get('nam')).toBe('1991')
})

test('HoaGiapPicker: disabled sends nothing with the form, enabled sends its year', async () => {
  function Demo() {
    const [off, setOff] = useState(true)
    return (
      <form>
        <HoaGiapPicker legend='Năm sinh' name='nam' defaultValue={1990} disabled={off} />
        <button type='button' id='bat' onClick={() => setOff(false)} />
      </form>
    )
  }
  const host = await mount(<Demo />)
  const form = host.querySelector('form')!
  expect(new FormData(form).has('nam')).toBe(false)
  expect(host.querySelectorAll('input[type=radio]:not(:disabled)').length).toBe(0)
  await click(host.querySelector('#bat')!)
  expect(new FormData(form).get('nam')).toBe('1990')
})

test('Calendar: with no value or defaultMonth, hydration keeps the server month, then follows the browser clock', async () => {
  const calendar = <Calendar />
  const shown = (host: Element) => host.querySelector('[data-day]')!.getAttribute('data-day')!.split('-').slice(0, 2).join('-')
  setSystemTime(new Date(2027, 0, 31, 12))
  const host = document.body.appendChild(document.createElement('div'))
  host.innerHTML = renderToString(calendar)
  expect(shown(host)).toBe('2027-1')
  const days = host.querySelectorAll('.vui-calendar-day').length
  setSystemTime(new Date(2027, 1, 1, 12))
  const errors: unknown[] = []
  const logged = console.error
  console.error = (...args: unknown[]) => errors.push(args)
  const root = await act(async () => hydrateRoot(host, calendar, { onRecoverableError: (error) => errors.push(error) }))
  console.error = logged
  expect(errors).toEqual([])
  expect(days).toBeGreaterThan(0)
  expect(shown(host)).toBe('2027-2')
  expect(host.querySelector('[aria-current=date]')!.textContent).toBe('1')
  await act(async () => root.unmount())
  host.remove()
  setSystemTime()
})

test('DatePicker and PhoneInput: the reset listener is attached once across re-renders and reset restores the default', async () => {
  const added: string[] = []
  const add = HTMLFormElement.prototype.addEventListener
  HTMLFormElement.prototype.addEventListener = function (this: HTMLFormElement, ...args: Parameters<typeof add>) {
    added.push(args[0])
    return add.apply(this, args)
  } as typeof add
  try {
    function Demo() {
      const [, setCount] = useState(0)
      return (
        <form>
          <DatePicker id='d' label='Ngày' name='ngay' defaultValue={new Date(2026, 1, 17)} />
          <PhoneInput label='Số điện thoại' name='dt' defaultValue='0912345678' />
          <button type='button' id='ve' onClick={() => setCount((n) => n + 1)} />
        </form>
      )
    }
    const host = await mount(<Demo />)
    const form = host.querySelector('form')!
    const resets = () => added.filter((type) => type === 'reset').length
    const before = resets()
    expect(before).toBeGreaterThan(0)
    const before_sent = [...new FormData(form).entries()]
    for (let i = 0; i < 3; i++) await click(host.querySelector('#ve')!)
    expect(resets()).toBe(before)

    const date = host.querySelector<HTMLInputElement>('#d')!
    const phone = host.querySelector<HTMLInputElement>('.vui-id-input')!
    await type(date, '01/03/2026')
    await blur(date)
    await type(phone, '0987654321')
    await blur(phone)
    expect([...new FormData(form).entries()]).not.toEqual(before_sent)
    await act(async () => form.reset())
    expect([...new FormData(form).entries()]).toEqual(before_sent)
    expect(resets()).toBe(before)
  } finally {
    HTMLFormElement.prototype.addEventListener = add
  }
})

test('Input and Textarea with maxCount count past the limit without stopping the typing', async () => {
  const ref = createRef<HTMLInputElement>()
  const host = await mount(
    <form>
      <Input label='Tiêu đề' maxCount={5} defaultValue='abc' ref={ref} />
      <Textarea label='Mô tả' maxCount={5} value='abcdefg' onChange={() => {}} />
    </form>
  )
  const [own, controlled] = host.querySelectorAll('.vui-field')
  const count = (field: Element) => field.querySelector<HTMLElement>('.vui-field-count')!
  const input = own!.querySelector('input')!
  expect(ref.current).toBe(input)
  expect(input.hasAttribute('maxlength')).toBe(false)
  expect(count(own!).textContent).toBe('3 / 5')
  expect(input.getAttribute('aria-describedby')).toContain(count(own!).id)
  await type(input, 'abcdef')
  expect(count(own!).textContent).toBe('6 / 5')
  expect(count(own!).hasAttribute('data-over')).toBe(true)
  expect(own!.querySelector('[role="status"]')!.textContent).toContain('1')
  await act(async () => host.querySelector('form')!.reset())
  expect(count(own!).textContent).toBe('3 / 5')
  expect(count(controlled!).textContent).toBe('7 / 5')
})

test('the count follows a default value that arrives late', async () => {
  let fill!: (text: string) => void
  function Late() {
    const [text, setText] = useState('')
    fill = setText
    return <Input label='Tên' maxCount={10} defaultValue={text} />
  }
  const host = await mount(<Late />)
  await act(async () => fill('hello'))
  expect(host.querySelector('.vui-field-count')!.textContent).toBe('5 / 10')
})
