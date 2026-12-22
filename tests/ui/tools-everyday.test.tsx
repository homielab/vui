// The everyday tools of the docs site: Tết countdown, text without marks, old provinces, citizen ID.
import { afterEach, expect, setSystemTime, test } from 'bun:test'
import { act } from 'react'

import { lunarYearName } from '../../registry/vui/lib/lunar'
import { PROVINCES } from '../../registry/vui/lib/vn-address'
import { cccdProblem, EXAMPLE_CCCD } from '../../site/src/tools/cccd-check'
import CccdTool from '../../site/src/tools/cccd-tool'
import { lunarYearFacts, vietnamMidnight } from '../../site/src/tools/lunar-year'
import { findOldProvinces, OLD_PROVINCES } from '../../site/src/tools/old-provinces'
import OldProvincesTool from '../../site/src/tools/old-provinces-tool'
import { plainText, slugLines } from '../../site/src/tools/plain-text'
import RemoveMarksTool from '../../site/src/tools/remove-marks-tool'
import TetTool from '../../site/src/tools/tet-tool'
import { cleanup, click, mount, type, until } from './dom'

afterEach(async () => {
  await cleanup()
  setSystemTime()
})

test('the Tết tool shows the coming Tết and the next five', async () => {
  const midnight = vietnamMidnight(lunarYearFacts(2027).tet)
  setSystemTime(new Date(midnight - 60_000))
  const host = await mount(<TetTool builtAt={midnight - 86_400_000} />)
  expect(host.querySelector('[role=timer]')!.getAttribute('aria-label')).toContain(lunarYearName(2027))
  const years = [...host.querySelectorAll('tbody th')].map((th) => th.textContent)
  expect(years).toEqual([2027, 2028, 2029, 2030, 2031].map((year) => `${lunarYearName(year)} ${year}`))
})

test('at giao thừa the open page moves on to the following Tết', async () => {
  const midnight = vietnamMidnight(lunarYearFacts(2027).tet)
  setSystemTime(new Date(midnight - 5))
  const host = await mount(<TetTool builtAt={midnight - 86_400_000} />)
  setSystemTime(new Date(midnight + 5))
  await until(() => host.querySelector('[role=timer]')!.getAttribute('aria-label')!.includes(lunarYearName(2028)), 'the countdown to move on')
  expect(host.querySelector('tbody th')!.textContent).toContain('2028')
})

test('text without marks: NFC, NFD, capitals, đ / Đ and line breaks', () => {
  const text = 'Đường Nguyễn Huệ\n\nđặc sản: PHỞ BÒ, Ế ẨM!'
  for (const form of ['NFC', 'NFD'] as const) {
    expect(plainText(text.normalize(form))).toBe('Duong Nguyen Hue\n\ndac san: PHO BO, E AM!')
    expect(slugLines(text.normalize(form))).toBe('duong-nguyen-hue\n\ndac-san-pho-bo-e-am')
  }
  expect(slugLines('Hà Nội\r\nHuế')).toBe('ha-noi\nhue')
  // Other scripts are not taken apart
  expect(plainText('한국')).toBe('한국'.normalize('NFC'))
})

test('the remove-marks tool shows both results and offers to copy them', async () => {
  const host = await mount(<RemoveMarksTool />)
  expect(host.querySelector('button')).toBeNull()
  const area = host.querySelector('textarea')!
  await act(async () => {
    Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value')!.set!.call(area, 'Đà Nẵng\nCần Thơ')
    area.dispatchEvent(new Event('input', { bubbles: true }))
  })
  expect(host.querySelector('[data-result=plain]')!.textContent).toBe('Da Nang\nCan Tho')
  expect(host.querySelector('[data-result=slug]')!.textContent).toBe('da-nang\ncan-tho')
  expect(host.querySelectorAll('button')).toHaveLength(2)
})

// Resolution 202/2025/QH15, article 1: what each new unit took in; the rest stayed as they were
const TOOK_IN: Record<string, string[]> = {
  'Tuyên Quang': ['Hà Giang'],
  'Lào Cai': ['Yên Bái'],
  'Thái Nguyên': ['Bắc Kạn'],
  'Phú Thọ': ['Vĩnh Phúc', 'Hòa Bình'],
  'Bắc Ninh': ['Bắc Giang'],
  'Hưng Yên': ['Thái Bình'],
  'Hải Phòng': ['Hải Dương'],
  'Ninh Bình': ['Hà Nam', 'Nam Định'],
  'Quảng Trị': ['Quảng Bình'],
  'Đà Nẵng': ['Quảng Nam'],
  'Quảng Ngãi': ['Kon Tum'],
  'Gia Lai': ['Bình Định'],
  'Khánh Hòa': ['Ninh Thuận'],
  'Lâm Đồng': ['Đắk Nông', 'Bình Thuận'],
  'Đắk Lắk': ['Phú Yên'],
  'Hồ Chí Minh': ['Bà Rịa - Vũng Tàu', 'Bình Dương'],
  'Đồng Nai': ['Bình Phước'],
  'Tây Ninh': ['Long An'],
  'Cần Thơ': ['Sóc Trăng', 'Hậu Giang'],
  'Vĩnh Long': ['Bến Tre', 'Trà Vinh'],
  'Đồng Tháp': ['Tiền Giang'],
  'Cà Mau': ['Bạc Liêu'],
  'An Giang': ['Kiên Giang']
}
const UNCHANGED = ['Hà Nội', 'Huế', 'Cao Bằng', 'Điện Biên', 'Lai Châu', 'Sơn La', 'Lạng Sơn', 'Quảng Ninh', 'Thanh Hóa', 'Nghệ An', 'Hà Tĩnh']

test('all 63 old names find their new province first, with marks or without', () => {
  const pairs = [...UNCHANGED.map((name) => [name, name]), ...Object.entries(TOOK_IN).flatMap(([now, old]) => [now, ...old].map((name) => [name, now]))]
  expect(pairs).toHaveLength(63)
  expect(OLD_PROVINCES).toHaveLength(63)
  expect(PROVINCES).toHaveLength(34)
  expect(new Set(OLD_PROVINCES.map((old) => old.now.code)).size).toBe(34)
  // Hoà and Hòa are two spellings of one name: compare without marks
  for (const [name, now] of pairs) {
    for (const typed of [name, name.normalize('NFD'), plainText(name).toLowerCase(), `tỉnh ${name}`]) {
      const [first] = findOldProvinces(typed)
      expect([typed, plainText(first?.name ?? ''), plainText(first?.now.name ?? '')]).toEqual([typed, plainText(name), plainText(now)])
    }
  }
})

test('other ways to write a province find it too', () => {
  const cases = {
    'Thừa Thiên Huế': 'Huế',
    'sai gon': 'Hồ Chí Minh',
    'TP.HCM': 'Hồ Chí Minh',
    brvt: 'Hồ Chí Minh',
    'Bà Rịa Vũng Tàu': 'Hồ Chí Minh',
    daklak: 'Đắk Lắk',
    'Đắc Nông': 'Lâm Đồng'
  }
  for (const [typed, now] of Object.entries(cases)) expect([typed, findOldProvinces(typed)[0]?.now.name]).toEqual([typed, now])
  expect(findOldProvinces('  ')).toEqual([])
  expect(findOldProvinces('Atlantis')).toEqual([])
})

test('the old provinces tool lists the new province', async () => {
  const host = await mount(<OldProvincesTool />)
  expect(host.querySelector('li')).toBeNull()
  await type(host.querySelector('input')!, 'binh duong')
  expect(host.querySelectorAll('li')).toHaveLength(1)
  expect(host.querySelector('li strong')!.textContent).toContain('Hồ Chí Minh')
})

test('a citizen ID that cannot be read says which digits are wrong', () => {
  const now = new Date(2026, 11, 23)
  expect(cccdProblem(EXAMPLE_CCCD, now)).toBeNull()
  expect(cccdProblem('001 190', now)).toBe('length')
  expect(cccdProblem('003190000000', now)).toBe('province')
  expect(cccdProblem('001490000000', now)).toBe('century')
  expect(cccdProblem('001299000000', now)).toBe('year')
})

test('the citizen ID tool reads the example and reports a wrong number', async () => {
  const host = await mount(<CccdTool />)
  const input = host.querySelector('input')!
  expect(input.value).toBe('')
  await click([...host.querySelectorAll('button')].at(-1)!)
  const facts = host.querySelector('.vui-tool-facts')!.textContent
  for (const part of ['Hà Nội', '001', 'Nữ', '1990']) expect(facts).toContain(part)
  await type(input, '003190000000')
  expect(host.querySelector('.vui-tool-facts')).toBeNull()
  expect(host.querySelector('[role=alert]')).not.toBeNull()
})
