// Phone and citizen ID numbers: a number read wrong is a call or a record that goes to the
// wrong person, so every accepted spelling and every rejection is checked.
import assert from 'node:assert/strict'
import test from 'node:test'
import { formatCCCD, formatPhoneVN, parseCCCD, parsePhoneVN } from '../../registry/vui/lib/vn-id.ts'

test('phone: the same mobile however it is typed', () => {
  const want = { national: '0912345678', international: '+84912345678', kind: 'mobile' }
  for (const typed of ['0912345678', '0912 345 678', '0912.345.678', '0912-345-678', '+84 912 345 678', '+84912345678', '+84 (0) 912 345 678', '0084 912 345 678', '84912345678']) {
    assert.deepEqual(parsePhoneVN(typed), want, typed)
  }
  for (const prefix of ['032', '056', '070', '081', '090']) assert.equal(parsePhoneVN(prefix + '1234567')?.kind, 'mobile')
})

test('phone: landlines have 11 digits from 02', () => {
  assert.deepEqual(parsePhoneVN('024 3825 1234'), { national: '02438251234', international: '+842438251234', kind: 'landline' })
  assert.equal(parsePhoneVN('+84 236 382 1234')?.national, '02363821234')
})

test('phone: not a whole Vietnamese number → null', () => {
  for (const typed of ['', '0912 345 67', '0912 345 6789', '0112345678', '0412345678', '0612345678', '912345678', '+1 415 555 0100', '0912a45678', '024 3825 123']) {
    assert.equal(parsePhoneVN(typed), null, typed)
  }
})

test('phone: only prefixes given to carriers are mobile numbers', () => {
  for (const prefix of ['032', '039', '052', '055', '056', '058', '059', '070', '076', '079', '081', '086', '089', '090', '094', '096', '099'])
    assert.equal(parsePhoneVN(prefix + '1234567')?.kind, 'mobile', prefix)
  for (const prefix of ['030', '031', '050', '051', '053', '054', '057', '071', '075', '080', '095'])
    assert.equal(parsePhoneVN(prefix + '1234567'), null, prefix)
})

test('phone: 84 without the + is the country code when grouping', () => {
  assert.equal(formatPhoneVN('84912345678'), '84 912 345 678')
  assert.equal(formatPhoneVN('84 24 3825 1234'), '84 24 3825 1234')
  assert.equal(formatPhoneVN('840912345678'), '84 912 345 678')
  assert.equal(formatPhoneVN('8'), '8')
  assert.equal(formatPhoneVN('84'), '84')
})

test('phone: grouped as it is typed', () => {
  assert.equal(formatPhoneVN('0912345678'), '0912 345 678')
  assert.equal(formatPhoneVN('09123'), '0912 3')
  assert.equal(formatPhoneVN('02438251234'), '024 3825 1234')
  assert.equal(formatPhoneVN('02363821234'), '0236 382 1234')
  assert.equal(formatPhoneVN('+84912345678'), '+84 912 345 678')
  assert.equal(formatPhoneVN('+840912'), '+84 912')
  assert.equal(formatPhoneVN('+8'), '+8')
  assert.equal(formatPhoneVN('+842438251234'), '+84 24 3825 1234')
  assert.equal(formatPhoneVN('abc'), '')
})

test('CCCD: province, sex and birth year from the 12 digits', () => {
  const now = new Date('2026-12-21')
  assert.deepEqual(parseCCCD('001 090 012 345', now), { digits: '001090012345', provinceCode: '001', province: 'Hà Nội', sex: 'nam', birthYear: 1990 })
  assert.deepEqual(parseCCCD('079305000001', now), { digits: '079305000001', provinceCode: '079', province: 'TP. Hồ Chí Minh', sex: 'nữ', birthYear: 2005 })
  assert.equal(parseCCCD('096199000001', now)?.province, 'Cà Mau')
  assert.equal(parseCCCD('038226000001', now)?.birthYear, 2026)
})

test('CCCD: wrong length, unknown province, future birth year → null', () => {
  const now = new Date('2026-12-21')
  for (const typed of ['', '00109001234', '0010900123456', '00109001234a', '003090012345', '097090012345', '000090012345', '001227000001', '001490012345']) {
    assert.equal(parseCCCD(typed, now), null, typed)
  }
})

test('CCCD: grouped in threes as it is typed', () => {
  assert.equal(formatCCCD('001090012345'), '001 090 012 345')
  assert.equal(formatCCCD('0010'), '001 0')
  assert.equal(formatCCCD('0010900123456789'), '001 090 012 345')
})
