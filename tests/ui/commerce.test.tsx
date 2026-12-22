// The commerce screens: what is copied, what is sent and what the invoice adds up to.
import { afterEach, expect, test } from 'bun:test'
import { act, useState } from 'react'

import { BankTransfer } from '../../registry/vui/blocks/bank-transfer'
import { Invoice, invoiceTotals } from '../../registry/vui/blocks/invoice'
import { ShippingAddressForm } from '../../registry/vui/blocks/shipping-address'
import { vietQRMemo } from '../../registry/vui/lib/vietqr'
import { docSoTienVND, formatVND } from '../../registry/vui/lib/vnd'
import { cleanup, click, mount, type, until } from './dom'

const clipboard = navigator.clipboard
let copied: string[] = []
const setClipboard = (writeText: (text: string) => Promise<void>) =>
  Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText } })

afterEach(async () => {
  await cleanup()
  copied = []
  Object.defineProperty(navigator, 'clipboard', { configurable: true, value: clipboard })
})

const order = { bin: '970415', bankName: 'VietinBank', account: 'CT1111', accountName: 'BAN VAN DONG', amount: 1150200, memo: 'Đơn hàng 2012' }

test('BankTransfer: each row copies its raw value, and says which one', async () => {
  setClipboard(async (text) => void copied.push(text))
  const host = await mount(<BankTransfer {...order} />)
  const buttons = [...host.querySelectorAll('dd button')]
  const said = host.querySelector('dl + [role=status]')!
  for (const [i, button] of buttons.entries()) {
    await click(button)
    await until(() => copied.length === i + 1, 'the copy')
    const name = button.closest('div')!.querySelector('dt')!.textContent!.toLowerCase()
    await until(() => said.textContent!.includes(name), `a note naming ${name}`)
  }
  expect(copied).toEqual([order.bankName, order.account, order.accountName, '1150200', vietQRMemo(order.memo)])
})

test('BankTransfer: a refused clipboard is said, not shown as copied', async () => {
  setClipboard(() => Promise.reject(new Error('denied')))
  const host = await mount(<BankTransfer {...order} />)
  const button = host.querySelector('dd button')!
  const before = button.textContent
  await click(button)
  await until(() => host.querySelector('dl + [role=status]')!.textContent, 'the note')
  expect(button.textContent).toBe(before)
})

test('BankTransfer: the code goes when the hold runs out or the money is in; copying stops only for the first', async () => {
  setClipboard(async (text) => void copied.push(text))
  let expired = 0
  const now = Date.now()
  function Order() {
    const [until, setUntil] = useState(now + 3_600_000)
    return (
      <>
        <button id='late' onClick={() => setUntil(Date.now() + 10)} />
        <BankTransfer {...order} expiresAt={until} onExpire={() => expired++} />
      </>
    )
  }
  const host = await mount(<Order />)
  expect(host.querySelector('.vui-vietqr-code')).not.toBeNull()
  expect(host.querySelector('[role=timer]')).not.toBeNull()
  await click(host.querySelector('#late')!)
  await until(() => expired, 'onExpire')
  expect(host.querySelector('.vui-vietqr-code, [role=timer]')).toBeNull()
  await click(host.querySelector('dd button')!)
  expect(copied).toEqual([])
  expect(expired).toBe(1)

  const paid = await mount(<BankTransfer {...order} status='received' expiresAt={now} onExpire={() => expired++} />)
  expect(paid.querySelector('.vui-vietqr-code, [role=timer]')).toBeNull()
  expect(paid.querySelector('[data-tone=success]')).not.toBeNull()
  await click(paid.querySelector('dd button')!)
  await until(() => copied.length, 'the copy')
  expect(expired).toBe(1)
})

const wards = [{ code: '00004', name: 'Ba Đình', kind: 'phường' as const }]

test('ShippingAddressForm sends every field, the phone as a plain number', async () => {
  let sent: Record<string, FormDataEntryValue> = {}
  const host = await mount(
    <ShippingAddressForm
      loadWards={async () => wards}
      defaultValue={{ fullName: 'Vạn Thị Sen', phone: '+84 912 345 678', address: { province: '01', ward: '00004' }, street: '12 Đội Cấn', note: 'Gọi trước' }}
      onSubmit={(event) => {
        event.preventDefault()
        sent = Object.fromEntries(new FormData(event.currentTarget))
      }}
    />
  )
  await until(() => host.querySelector<HTMLInputElement>('[name="address.ward"]')!.value, 'the ward')
  await act(async () => host.querySelector('form')!.requestSubmit())
  expect(sent).toEqual({
    fullName: 'Vạn Thị Sen',
    phone: '0912345678',
    'address.province': '01',
    'address.provinceName': 'Thành phố Hà Nội',
    'address.ward': '00004',
    'address.wardName': 'Ba Đình',
    'address.street': '12 Đội Cấn',
    note: 'Gọi trước'
  })
})

test('ShippingAddressForm: empty and unfinished fields stop the form, each with its own message', async () => {
  let sent = 0
  const host = await mount(<ShippingAddressForm loadWards={async () => wards} onSubmit={(event) => (event.preventDefault(), sent++)} />)
  const form = host.querySelector('form')!
  await act(async () => form.requestSubmit())
  expect(sent).toBe(0)
  // Name, phone, province, street; the ward waits for a province
  expect(host.querySelectorAll('.vui-field[data-invalid]').length).toBe(4)

  const phone = host.querySelector<HTMLInputElement>('.vui-id-input')!
  const field = phone.closest('.vui-field')!
  await type(phone, '0912 345')
  await act(async () => form.requestSubmit())
  expect(field.hasAttribute('data-invalid')).toBe(true)
  for (const good of ['0912345678', '+84912345678', '02412345678']) {
    await type(phone, good)
    expect(phone.validity.valid).toBe(true)
    expect(field.hasAttribute('data-invalid')).toBe(false)
  }
})

test('Invoice: the total in figures and in words matches the goods and the tax', async () => {
  const items = [
    { id: 'a', name: 'Chè', unit: 'kg', quantity: 0.333, price: 100000 },
    { id: 'b', name: 'Nón', unit: 'chiếc', quantity: 3, price: 85000 }
  ]
  const totals = invoiceTotals(items, 8)
  expect(totals).toEqual({ subtotal: 288300, tax: 23064, total: 311364 })
  const party = { name: 'Hàng Quê' }
  const host = await mount(<Invoice number='1' date='2026-12-20' seller={party} buyer={party} items={items} taxRate={8} paid />)
  const amounts = [...host.querySelectorAll('dl dd')].map((dd) => dd.textContent)
  expect(amounts).toEqual([totals.subtotal, totals.tax, totals.total].map(formatVND))
  const lines = [...host.querySelectorAll('tbody tr')].map((row) => row.lastElementChild!.textContent)
  expect(lines).toEqual([33300, 255000].map(formatVND))
  expect(host.textContent).toContain(docSoTienVND(totals.total))
  expect(host.querySelector('caption')).not.toBeNull()
  expect(host.querySelector('.vui-seal')).not.toBeNull()

  const plain = await mount(<Invoice number='2' date='2026-12-20' seller={party} buyer={party} items={items} />)
  expect([...plain.querySelectorAll('dl dd')].map((dd) => dd.textContent)).toEqual([formatVND(288300)])
  expect(plain.querySelector('.vui-seal')).toBeNull()
})

test('Invoice: its print button marks it for the paper until printing is over', async () => {
  const print = window.print
  let marked = false
  window.print = () => void (marked = document.querySelector('[data-invoice-printing]') !== null)
  try {
    const party = { name: 'Hàng Quê' }
    const host = await mount(<Invoice number='1' date='2026-12-20' seller={party} buyer={party} items={[]} />)
    await click(host.querySelector('[data-invoice-actions] button')!)
    expect(marked).toBe(true)
    window.dispatchEvent(new Event('afterprint'))
    expect(document.querySelector('[data-invoice-printing]')).toBeNull()
  } finally {
    window.print = print
  }
})
