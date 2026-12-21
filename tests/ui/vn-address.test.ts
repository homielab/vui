// Provinces and wards of Vietnam since 1 July 2025. A wrong code is an address a system
// rejects or files under another place, so the counts and a few known units are pinned.
// Here, not in tests/unit: the data files import each other without extensions, which bun resolves.
import assert from 'node:assert/strict'
import { test } from 'bun:test'

import { ALSO_KNOWN_AS, PROVINCES, loadWards, matchesPlace, provinceFullName, sortByName, type Ward } from '../../registry/vui/lib/vn-address'

const byName = (name: string) => PROVINCES.find((province) => province.name === name)!

test('34 provinces and cities with their official codes', () => {
  assert.equal(PROVINCES.length, 34)
  assert.equal(new Set(PROVINCES.map((province) => province.code)).size, 34)
  for (const province of PROVINCES) assert.match(province.code, /^\d\d$/, province.name)
  const cities = PROVINCES.filter((province) => province.kind === 'thanh-pho').map((province) => province.name)
  assert.deepEqual(cities, ['Hà Nội', 'Hải Phòng', 'Huế', 'Đà Nẵng', 'Hồ Chí Minh', 'Cần Thơ'])
  const codes = { 'Hà Nội': '01', 'Hải Phòng': '31', 'Huế': '46', 'Đà Nẵng': '48', 'Hồ Chí Minh': '79', 'Cần Thơ': '92', 'Cao Bằng': '04', 'Cà Mau': '96' }
  for (const [name, code] of Object.entries(codes)) assert.equal(byName(name)?.code, code, name)
  assert.equal(provinceFullName(byName('Hà Nội')), 'Thành phố Hà Nội')
  assert.equal(provinceFullName(byName('Cà Mau')), 'Tỉnh Cà Mau')
})

test('the provinces merged in 2025 are remembered under the new one', () => {
  assert.deepEqual(byName('Hồ Chí Minh').formerly, ['Bình Dương', 'Bà Rịa - Vũng Tàu'])
  assert.deepEqual(byName('Tây Ninh').formerly, ['Long An'])
  assert.deepEqual(byName('Cần Thơ').formerly, ['Hậu Giang', 'Sóc Trăng'])
  assert.equal(byName('Hà Nội').formerly, undefined)
  // 63 provinces before, 34 now: 29 names went
  assert.equal(new Set(PROVINCES.flatMap((province) => province.formerly ?? [])).size, 29)
})

test('3,321 wards, communes and special zones, each code once', async () => {
  const all = (await Promise.all(PROVINCES.map((province) => loadWards(province.code)))).flat()
  assert.equal(all.length, 3321)
  assert.equal(new Set(all.map((ward) => ward.code)).size, 3321)
  for (const ward of all) {
    assert.match(ward.code, /^\d{5}$/, ward.name)
    assert.match(ward.name, /^(Phường|Xã|Đặc khu) \S/, ward.code)
    assert.equal(ward.name, ward.name.normalize('NFC').trim(), ward.code)
  }
  const count = (kind: Ward['kind']) => all.filter((ward) => ward.kind === kind).length
  assert.deepEqual([count('phuong'), count('xa'), count('dac-khu')], [687, 2621, 13])
})

test('known wards of Hà Nội, Hồ Chí Minh and An Giang', async () => {
  const find = async (province: string, code: string) => (await loadWards(province)).find((ward) => ward.code === code)
  assert.deepEqual(await find('01', '00004'), { code: '00004', name: 'Phường Ba Đình', kind: 'phuong' })
  assert.equal((await loadWards('01')).length, 126)
  assert.equal((await find('79', '25747'))?.name, 'Phường Thủ Dầu Một')
  assert.deepEqual((await loadWards('79')).filter((ward) => ward.kind === 'dac-khu').map((ward) => ward.name), ['Đặc khu Côn Đảo'])
  assert.equal((await loadWards('79')).length, 168)
  const zones = (await loadWards('91')).filter((ward) => ward.kind === 'dac-khu').map((ward) => ward.name)
  assert.deepEqual(zones, ['Đặc khu Kiên Hải', 'Đặc khu Phú Quốc', 'Đặc khu Thổ Châu'])
  assert.equal((await loadWards('96')).some((ward) => ward.name === 'Xã Đất Mũi'), true)
  await assert.rejects(loadWards('02'), /No province/)
})

test('lists are in Vietnamese alphabet order, numbers by value', () => {
  const names = ['Phường 10', 'Xã Đức Trọng', 'Phường 2', 'Xã An Khánh', 'Phường Dĩ An', 'Xã Ea Kly'].map((name) => ({ name }))
  assert.deepEqual(sortByName(names).map((place) => place.name), ['Phường 2', 'Phường 10', 'Xã An Khánh', 'Phường Dĩ An', 'Xã Đức Trọng', 'Xã Ea Kly'])
})

test('typing without marks, by initials or by an old name finds the place', () => {
  const hcm = provinceFullName(byName('Hồ Chí Minh'))
  for (const typed of ['hcm', 'HCM', 'tphcm', 'tp hcm', 'tp. hcm', 'ho chi minh', 'Hồ Chí', ' chi minh ']) assert.equal(matchesPlace(hcm, typed), true, typed)
  assert.equal(matchesPlace(provinceFullName(byName('Hà Nội')), 'hn'), true)
  assert.equal(matchesPlace(provinceFullName(byName('Hà Nội')), 'hcm'), false)
  assert.equal(matchesPlace(hcm, 'binh duong', byName('Hồ Chí Minh').formerly), true)
  assert.equal(matchesPlace(hcm, 'binh duong'), false)
  assert.equal(matchesPlace(hcm, 'brvt', byName('Hồ Chí Minh').formerly), true)
  const hue = byName('Huế')
  for (const typed of ['thua thien hue', 'Thừa Thiên Huế', 'tth', 'hue'])
    assert.equal(matchesPlace(provinceFullName(hue), typed, [...(hue.formerly ?? []), ...(ALSO_KNOWN_AS[hue.code] ?? [])]), true, typed)
  assert.equal(matchesPlace('Phường \u00d0ống Đa', 'dong da'), true)
  assert.equal(matchesPlace('Phường Ba Đình', 'ba dinh'), true)
  assert.equal(matchesPlace('Phường B’Lao', "b'lao"), true)
  assert.equal(matchesPlace('Phường B’Lao', 'blao'), true)
  assert.equal(matchesPlace('Phường Ba Đình', ''), true)
  assert.equal(matchesPlace('Phường Ba Đình', 'q'), false)
})
