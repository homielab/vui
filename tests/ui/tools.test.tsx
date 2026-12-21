// The tool pages of the docs site: each shows what the library function returns for what was typed.
import { afterEach, expect, test } from 'bun:test'
import { act } from 'react'

import { lunarYearName } from '../../registry/vui/lib/lunar'
import { qrCode, vietQRPayload } from '../../registry/vui/lib/vietqr'
import { docSoTienVND } from '../../registry/vui/lib/vnd'
import CanChiTool from '../../site/src/tools/can-chi-tool'
import MoneyTool from '../../site/src/tools/money-tool'
import VietQRTool from '../../site/src/tools/vietqr-tool'
import { BANKS } from '../../site/src/tools/banks'
import { cleanup, click, mount, type } from './dom'

afterEach(cleanup)

async function choose(select: HTMLSelectElement, value: string) {
  await act(async () => {
    Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value')!.set!.call(select, value)
    select.dispatchEvent(new Event('change', { bubbles: true }))
  })
}

test('the money tool writes the amount as docSoTienVND does, with "lẻ" on request', async () => {
  const host = await mount(<MoneyTool />)
  const output = host.querySelector('output')!
  expect(output.hasAttribute('data-empty')).toBe(true)
  expect(host.querySelector('button')).toBeNull()

  await type(host.querySelector('input:not([type=checkbox])')!, '1205000')
  expect(output.textContent).toBe(docSoTienVND(1_205_000))
  expect(output.hasAttribute('data-empty')).toBe(false)

  await click(host.querySelector('input[type=checkbox]')!)
  expect(output.textContent).toBe(docSoTienVND(1_205_000, { linh: 'lẻ' }))
  expect(output.textContent).not.toBe(docSoTienVND(1_205_000))
})

test('the VietQR tool starts empty and draws the code of vietQRPayload once bank and account are given', async () => {
  const host = await mount(<VietQRTool />)
  const field = (name: string) => host.querySelector<HTMLInputElement>(`input[name="${name}"]`)!
  expect(host.querySelector('svg path')).toBeNull()
  expect(field('account').value).toBe('')

  const bin = BANKS[0][0]
  await choose(host.querySelector('select')!, bin)
  expect(host.querySelector('[role=status] svg')).toBeNull()

  await type(field('account'), '0123 456 789')
  await type(field('memo'), 'Mừng thọ')
  const paths = () => [...host.querySelectorAll('[role=status] svg path')].map((path) => path.getAttribute('d'))
  expect(paths()).toContain(qrCode(vietQRPayload({ bin, account: '0123456789', memo: 'Mung tho' })).path)

  await type(field('account'), 'số tài khoản')
  expect(paths()).toEqual([])
  expect(field('account').getAttribute('aria-invalid')).toBe('true')

  await type(field('account'), '0123456789')
  await type(field('memo'), 'a'.repeat(26))
  expect(paths()).toEqual([])
})

test('the VietQR tool takes the BIN of a bank that is not in the list', async () => {
  const host = await mount(<VietQRTool lang='en' />)
  await choose(host.querySelector('select')!, 'other')
  const field = (name: string) => host.querySelector<HTMLInputElement>(`input[name="${name}"]`)!
  await type(field('account'), '0123456789')
  await type(field('bin'), '97041')
  expect(host.querySelector('[role=status] svg')).toBeNull()
  await type(field('bin'), '970415')
  const paths = [...host.querySelectorAll('[role=status] svg path')].map((path) => path.getAttribute('d'))
  expect(paths).toContain(qrCode(vietQRPayload({ bin: '970415', account: '0123456789' })).path)
})

test('every bank of the VietQR tool has a 6-digit BIN, once', () => {
  const bins = BANKS.map(([bin]) => bin)
  expect(bins.every((bin) => /^\d{6}$/.test(bin))).toBe(true)
  expect(new Set(bins).size).toBe(bins.length)
})

test('the can chi tool names the chosen year', async () => {
  const host = await mount(<CanChiTool />)
  expect(host.querySelector('.vui-tool-facts')!.textContent).toContain(lunarYearName(1990))
})
