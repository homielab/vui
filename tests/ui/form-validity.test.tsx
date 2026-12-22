// Native form validation in Vietnamese (or English under lang="en"): submitting invalid
// fields shows the message inside the field, links it via aria-describedby, focuses the first
// invalid control, clears as the user fixes it, and yields to an explicit error prop.
import { afterEach, expect, test } from 'bun:test'
import { act } from 'react'

import { Checkbox } from '../../registry/vui/ui/checkbox'
import { Input } from '../../registry/vui/ui/input'
import { NumberField } from '../../registry/vui/ui/number-field'
import { RadioGroup } from '../../registry/vui/ui/radio-group'
import { Select } from '../../registry/vui/ui/select'
import { Textarea } from '../../registry/vui/ui/textarea'
import { cleanup, click, mount, referenced, type } from './dom'

afterEach(cleanup)

async function submit(form: HTMLFormElement) {
  await act(async () => {
    form.requestSubmit()
  })
}

test('required empty Input shows the Vietnamese message, links aria-describedby, focuses, and clears on input', async () => {
  const host = await mount(
    <form>
      <Input id='ho-ten' label='Họ và tên' name='name' required />
      <Input id='email' label='Email' name='email' type='email' required />
      <button type='submit'>Gửi</button>
    </form>
  )
  const form = host.querySelector('form')!
  const name = host.querySelector<HTMLInputElement>('#ho-ten')!
  const email = host.querySelector<HTMLInputElement>('#email')!

  await submit(form)

  const alerts = [...host.querySelectorAll('[role=alert]')]
  expect(alerts.length).toBe(2)
  expect(alerts[0].textContent).toBe('Vui lòng điền ô này.')
  expect(name.getAttribute('aria-invalid')).toBe('true')
  expect(name.getAttribute('aria-describedby')).toContain(alerts[0].id)
  expect(referenced(name, 'aria-describedby')).toEqual(['Vui lòng điền ô này.'])
  expect(name.closest('.vui-field')!.hasAttribute('data-invalid')).toBe(true)
  expect(document.activeElement).toBe(name)
  expect(document.activeElement).not.toBe(email)

  await type(name, 'Nguyễn Văn An')
  expect(name.getAttribute('aria-invalid')).toBeNull()
  expect(name.closest('.vui-field')!.hasAttribute('data-invalid')).toBe(false)
  expect(host.querySelectorAll('[role=alert]').length).toBe(1)
})

test('lang="en" ancestor switches native validation messages to English', async () => {
  const host = await mount(
    <div lang='en'>
      <form>
        <Input id='name-en' label='Full name' required />
        <button type='submit'>Submit</button>
      </form>
    </div>
  )
  const form = host.querySelector('form')!
  const input = host.querySelector<HTMLInputElement>('#name-en')!

  await submit(form)

  const alert = host.querySelector('[role=alert]')!
  expect(alert.textContent).toBe('Please fill in this field.')
  expect(input.getAttribute('aria-invalid')).toBe('true')
  expect(document.activeElement).toBe(input)
})

test('caller error prop wins over the native validation message and keeps caller handlers', async () => {
  let invalidCalls = 0
  let changeCalls = 0
  const host = await mount(
    <form>
      <Input
        id='code'
        label='Mã'
        required
        error='Mã không hợp lệ.'
        onInvalid={() => invalidCalls++}
        onChange={() => changeCalls++}
      />
      <button type='submit'>Gửi</button>
    </form>
  )
  const form = host.querySelector('form')!
  const input = host.querySelector<HTMLInputElement>('#code')!

  await submit(form)
  expect(invalidCalls).toBe(1)
  expect(host.querySelector('[role=alert]')!.textContent).toBe('Mã không hợp lệ.')

  await type(input, '123')
  expect(changeCalls).toBe(1)
  expect(host.querySelector('[role=alert]')!.textContent).toBe('Mã không hợp lệ.')
})

test('Textarea, Select, Checkbox, RadioGroup and NumberField show and clear Vietnamese messages', async () => {
  const host = await mount(
    <form>
      <Textarea id='note' label='Ghi chú' required />
      <Select id='city' label='Tỉnh' placeholder='Chọn tỉnh' required>
        <option value='hn'>Hà Nội</option>
      </Select>
      <Checkbox id='agree' label='Tôi đồng ý' required />
      <RadioGroup
        legend='Kênh liên hệ'
        name='channel'
        required
        options={[
          { value: 'email', label: 'Email' },
          { value: 'sms', label: 'Tin nhắn' },
        ]}
      />
      <NumberField id='qty' label='Số lượng' required />
      <button type='submit'>Gửi</button>
    </form>
  )
  const form = host.querySelector('form')!
  await submit(form)

  const note = host.querySelector<HTMLTextAreaElement>('#note')!
  const city = host.querySelector<HTMLSelectElement>('#city')!
  const agree = host.querySelector<HTMLInputElement>('#agree')!
  const group = host.querySelector<HTMLFieldSetElement>('[role=radiogroup]')!
  const qty = host.querySelector<HTMLInputElement>('#qty')!

  expect(referenced(note, 'aria-describedby')).toEqual(['Vui lòng điền ô này.'])
  expect(referenced(city, 'aria-describedby')).toEqual(['Vui lòng chọn một mục.'])
  expect(referenced(agree, 'aria-describedby')).toEqual(['Vui lòng đánh dấu ô này.'])
  expect(referenced(group, 'aria-describedby')).toEqual(['Vui lòng chọn một mục.'])
  expect(referenced(qty, 'aria-describedby')).toEqual(['Vui lòng điền ô này.'])
  expect(document.activeElement).toBe(note)

  // Fixing Checkbox preserves its checked state and clears the alert
  await click(agree)
  expect(agree.checked).toBe(true)
  expect(agree.getAttribute('aria-invalid')).toBeNull()

  // Picking a radio clears the RadioGroup alert
  const radio = group.querySelector<HTMLInputElement>('input[type=radio]')!
  await click(radio)
  expect(radio.checked).toBe(true)
  expect(group.getAttribute('aria-invalid')).toBeNull()

  // Incrementing NumberField clears its alert
  const inc = host.querySelector<HTMLButtonElement>('button[aria-label="Tăng"]')!
  await click(inc)
  expect(qty.getAttribute('aria-invalid')).toBeNull()
})

test('form.checkValidity() by hand moves no focus and shows no message; submit still does both', async () => {
  const host = await mount(
    <form>
      <Input id='ho-ten' label='Họ và tên' name='name' required />
      <Textarea id='ghi-chu' label='Ghi chú' name='note' required />
      <Checkbox id='dong-y' label='Đồng ý' name='agree' required />
      <button type='submit'>Gửi</button>
    </form>
  )
  const form = host.querySelector('form')!
  const name = host.querySelector<HTMLInputElement>('#ho-ten')!
  const button = host.querySelector('button')!
  button.focus()

  let valid = true
  await act(async () => {
    valid = form.checkValidity()
  })
  expect(valid).toBe(false)
  expect(document.activeElement).toBe(button)
  expect(host.querySelectorAll('[role=alert]').length).toBe(0)
  expect(host.querySelectorAll('[aria-invalid=true]').length).toBe(0)

  await act(async () => {
    valid = name.checkValidity()
  })
  expect(valid).toBe(false)
  expect(document.activeElement).toBe(button)
  expect(host.querySelectorAll('[role=alert]').length).toBe(0)

  await submit(form)
  expect(document.activeElement).toBe(name)
  expect(host.querySelectorAll('[role=alert]').length).toBe(3)
  expect(referenced(name, 'aria-describedby').length).toBe(1)
})
