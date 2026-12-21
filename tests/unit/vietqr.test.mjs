// A VietQR code carries where money goes and how much: one wrong field or a wrong checksum
// and a banking app refuses it, or pays someone else. The payload is checked field by field
// and its CRC against a second implementation; the QR drawing against a matrix a scanner read.
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import test from 'node:test'
import { qrCode, VIETQR_MEMO_MAX, vietQRMemo, vietQRPayload } from '../../registry/vui/lib/vietqr.ts'

// CRC-16/CCITT-FALSE, written the slow bit-by-bit way, apart from the library
function crc16(text) {
  let crc = 0xffff
  for (const byte of new TextEncoder().encode(text)) {
    for (let bit = 7; bit >= 0; bit--) {
      const top = (crc >> 15) & 1
      crc = (crc << 1) & 0xffff
      if (top ^ ((byte >> bit) & 1)) crc ^= 0x1021
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, '0')
}

// Reads "IDLLvalue…" into [id, value] pairs; fails on a length that does not fit
function fields(text) {
  const out = []
  let at = 0
  while (at < text.length) {
    const length = Number(text.slice(at + 2, at + 4))
    assert.ok(Number.isInteger(length) && at + 4 + length <= text.length, `bad length at ${at}`)
    out.push([text.slice(at, at + 2), text.slice(at + 4, at + 4 + length)])
    at += 4 + length
  }
  return out
}

const sample = { bin: '970415', account: '113366668888', amount: 79000, memo: 'Ung Ho Quy Vac Xin' }

test('the reference CRC is the standard one', () => {
  // The check value of CRC-16/CCITT-FALSE
  assert.equal(crc16('123456789'), '29B1')
})

test('payload: the published sample, field by field, with a valid CRC', () => {
  const payload = vietQRPayload(sample)
  // The start of the sample the vietqr libraries publish for this account
  assert.ok(payload.startsWith('00020101021238560010A0000007270126000697041501121133666688880208QRIBFTTA'))
  assert.equal(payload, '00020101021238560010A0000007270126000697041501121133666688880208QRIBFTTA53037045405790005802VN62220818Ung Ho Quy Vac Xin63043ACF')
  assert.equal(payload.slice(-4), crc16(payload.slice(0, -4)))
  const top = fields(payload)
  assert.deepEqual(top.map(([id]) => id), ['00', '01', '38', '53', '54', '58', '62', '63'])
  const value = Object.fromEntries(top)
  assert.equal(value['00'], '01')
  assert.equal(value['53'], '704')
  assert.equal(value['54'], '79000')
  assert.equal(value['58'], 'VN')
  assert.deepEqual(fields(value['38']), [['00', 'A000000727'], ['01', '0006970415011211336666' + '8888'], ['02', 'QRIBFTTA']])
  assert.deepEqual(fields(value['38'])[1][1] && fields(fields(value['38'])[1][1]), [['00', '970415'], ['01', '113366668888']])
  assert.deepEqual(fields(value['62']), [['08', 'Ung Ho Quy Vac Xin']])
})

test('payload: no amount is a reusable code (11), an amount a one-time code (12)', () => {
  // An account number with letters, as banks give to organisations
  const open = vietQRPayload({ bin: '970415', account: 'CT1111' })
  const value = Object.fromEntries(fields(open))
  assert.deepEqual(fields(fields(value['38'])[1][1]), [['00', '970415'], ['01', 'CT1111']])
  assert.equal(value['01'], '11')
  assert.ok(!('54' in value) && !('62' in value))
  assert.equal(open.slice(-4), crc16(open.slice(0, -4)))
  assert.equal(Object.fromEntries(fields(vietQRPayload(sample)))['01'], '12')
})

test('payload: a card number, and content folded to plain letters', () => {
  const memo = 'Ủng hộ đồng bào – Đức'
  const payload = vietQRPayload({ bin: '970415', account: '9704151234567890', card: true, amount: 1, memo })
  const value = Object.fromEntries(fields(payload))
  assert.equal(fields(value['38'])[2][1], 'QRIBFTTC')
  assert.equal(vietQRMemo(`  ${memo}!  `), 'Ung ho dong bao Duc')
  assert.deepEqual(fields(value['62']), [['08', vietQRMemo(memo)]])
  assert.ok(/^[\x20-\x7e]+$/.test(payload))
  assert.equal(payload.slice(-4), crc16(payload.slice(0, -4)))
})

test('payload: what a bank would refuse is refused here', () => {
  const ok = { bin: '970415', account: 'CT1111' }
  assert.throws(() => vietQRPayload({ ...ok, bin: '97041' }), RangeError)
  assert.throws(() => vietQRPayload({ ...ok, bin: 'ABCDEF' }), RangeError)
  assert.throws(() => vietQRPayload({ ...ok, account: '' }), RangeError)
  assert.throws(() => vietQRPayload({ ...ok, account: '0011 001' }), RangeError)
  assert.throws(() => vietQRPayload({ ...ok, account: '1'.repeat(20) }), RangeError)
  assert.throws(() => vietQRPayload({ ...ok, amount: 0 }), RangeError)
  assert.throws(() => vietQRPayload({ ...ok, amount: -5 }), RangeError)
  assert.throws(() => vietQRPayload({ ...ok, amount: 1000.5 }), RangeError)
})

test('payload: content of exactly VIETQR_MEMO_MAX characters passes, one more is refused', () => {
  const ok = { bin: '970415', account: 'CT1111' }
  const longest = 'a'.repeat(VIETQR_MEMO_MAX)
  assert.deepEqual(fields(Object.fromEntries(fields(vietQRPayload({ ...ok, memo: longest })))['62']), [['08', longest]])
  assert.throws(() => vietQRPayload({ ...ok, memo: longest + 'a' }), RangeError)
  // Counted after the marks are removed: these are VIETQR_MEMO_MAX letters once folded
  assert.doesNotThrow(() => vietQRPayload({ ...ok, memo: 'ộ'.repeat(VIETQR_MEMO_MAX) }))
})

test('qrCode: the drawing of the sample is the one a scanner read back', () => {
  const { size, modules, path } = qrCode(vietQRPayload(sample))
  assert.equal(size, 49)
  const drawn = modules.map((row) => row.map((dark) => (dark ? 1 : 0)).join('')).join('\n')
  // This matrix was decoded with a QR reader (Apple Vision) when the encoder was written
  assert.equal(createHash('sha256').update(drawn).digest('hex'), '23763f1b1c6989787c70ad7050be098ca3058cff6820d9c62cdaa0cbcaab1d0b')
  // The path covers the dark modules, no more
  let covered = 0
  for (const [, width] of path.matchAll(/h(\d+)v1/g)) covered += Number(width)
  assert.equal(covered, drawn.replaceAll(/[^1]/g, '').length)
})

test('qrCode: size follows the text, with the three finder patterns and the timing lines', () => {
  assert.equal(qrCode('a').size, 21)
  const { size, modules } = qrCode('x'.repeat(412))
  assert.equal(size, 77)
  const finder = ['1111111', '1000001', '1011101', '1011101', '1011101', '1000001', '1111111']
  for (const [top, left] of [[0, 0], [0, size - 7], [size - 7, 0]]) {
    for (let r = 0; r < 7; r++) {
      assert.equal(modules[top + r].slice(left, left + 7).map((dark) => (dark ? 1 : 0)).join(''), finder[r])
    }
  }
  for (let i = 8; i < size - 8; i++) {
    assert.equal(modules[6][i], i % 2 === 0)
    assert.equal(modules[i][6], i % 2 === 0)
  }
  assert.throws(() => qrCode('x'.repeat(413)), RangeError)
  assert.throws(() => qrCode('đ'.repeat(207)), RangeError)
})
