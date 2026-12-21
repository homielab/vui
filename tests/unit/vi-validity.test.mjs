// Vietnamese and English validation messages from ValidityState (thongBaoLoi).
import assert from 'node:assert/strict'
import test from 'node:test'

import { thongBaoLoi } from '../../registry/vui/lib/vi.ts'

const flag = (name) => ({ valid: false, [name]: true })

test('valid state returns an empty string in both languages', () => {
  assert.equal(thongBaoLoi({ valid: true }), '')
  assert.equal(thongBaoLoi({ valid: true }, { lang: 'en', type: 'email' }), '')
})

test('customError returns validationMessage ahead of every other flag', () => {
  const validity = { valid: false, customError: true, valueMissing: true }
  assert.equal(thongBaoLoi(validity, { validationMessage: 'Tên đăng nhập đã tồn tại.' }), 'Tên đăng nhập đã tồn tại.')
  assert.equal(thongBaoLoi(validity, { lang: 'en', validationMessage: 'Username is taken.' }), 'Username is taken.')
  assert.ok(thongBaoLoi(flag('customError')).length > 0)
  assert.ok(thongBaoLoi(flag('customError'), { lang: 'en' }).length > 0)
})

test('valueMissing adapts to checkbox, radio, select, file and default fields', () => {
  const v = flag('valueMissing')
  assert.equal(thongBaoLoi(v), 'Vui lòng điền ô này.')
  assert.equal(thongBaoLoi(v, { lang: 'en' }), 'Please fill in this field.')

  assert.match(thongBaoLoi(v, { type: 'checkbox' }), /đánh dấu/)
  assert.match(thongBaoLoi(v, { lang: 'en', type: 'checkbox' }), /tick/)

  for (const type of ['radio', 'select-one', 'select-multiple']) {
    assert.match(thongBaoLoi(v, { type }), /chọn/)
    assert.match(thongBaoLoi(v, { lang: 'en', type }), /choose/)
  }

  assert.match(thongBaoLoi(v, { type: 'file' }), /tệp/)
  assert.match(thongBaoLoi(v, { lang: 'en', type: 'file' }), /file/)
})

test('typeMismatch gives an example for email and url, and a fallback otherwise', () => {
  const v = flag('typeMismatch')
  assert.match(thongBaoLoi(v, { type: 'email' }), /@/)
  assert.match(thongBaoLoi(v, { lang: 'en', type: 'email' }), /@/)
  assert.match(thongBaoLoi(v, { type: 'url' }), /https:\/\//)
  assert.match(thongBaoLoi(v, { lang: 'en', type: 'url' }), /https:\/\//)
  assert.ok(thongBaoLoi(v, { type: 'tel' }).length > 0)
  assert.ok(thongBaoLoi(v, { lang: 'en', type: 'tel' }).length > 0)
})

test('badInput handles number fields and other inputs', () => {
  const v = flag('badInput')
  assert.match(thongBaoLoi(v, { type: 'number' }), /số/)
  assert.match(thongBaoLoi(v, { lang: 'en', type: 'number' }), /number/)
  assert.ok(thongBaoLoi(v).length > 0)
  assert.ok(thongBaoLoi(v, { lang: 'en' }).length > 0)
})

test('tooShort and tooLong include the limit and current length (from valueLength or value)', () => {
  const shortVi = thongBaoLoi(flag('tooShort'), { minLength: 8, valueLength: 3 })
  assert.match(shortVi, /8/)
  assert.match(shortVi, /3/)
  const shortFromValue = thongBaoLoi(flag('tooShort'), { minLength: 8, value: 'abc' })
  assert.equal(shortFromValue, shortVi)
  const shortEn = thongBaoLoi(flag('tooShort'), { lang: 'en', minLength: 8, valueLength: 3 })
  assert.match(shortEn, /8/)
  assert.match(shortEn, /3/)

  const longVi = thongBaoLoi(flag('tooLong'), { maxLength: 1000, valueLength: 1050 })
  assert.match(longVi, /1\.000/)
  assert.match(longVi, /1\.050/)
  const longEn = thongBaoLoi(flag('tooLong'), { lang: 'en', maxLength: 1000, valueLength: 1050 })
  assert.match(longEn, /1,000/)
  assert.match(longEn, /1,050/)
})

test('rangeUnderflow and rangeOverflow format numbers and dd/mm/yyyy dates', () => {
  assert.match(thongBaoLoi(flag('rangeUnderflow'), { type: 'number', min: '1000' }), /1\.000/)
  assert.match(thongBaoLoi(flag('rangeUnderflow'), { lang: 'en', type: 'number', min: '1000' }), /1,000/)
  assert.match(thongBaoLoi(flag('rangeOverflow'), { type: 'range', max: '2500.5' }), /2\.500,5/)
  assert.match(thongBaoLoi(flag('rangeOverflow'), { lang: 'en', type: 'range', max: '2500.5' }), /2,500\.5/)

  assert.match(thongBaoLoi(flag('rangeUnderflow'), { type: 'date', min: '2026-02-17' }), /17\/02\/2026/)
  assert.match(thongBaoLoi(flag('rangeUnderflow'), { lang: 'en', type: 'date', min: '2026-02-17' }), /2026-02-17/)
  assert.match(thongBaoLoi(flag('rangeOverflow'), { type: 'time', max: '18:00' }), /18:00/)
})

test('stepMismatch states the step and optional starting min', () => {
  const stepOnlyVi = thongBaoLoi(flag('stepMismatch'), { type: 'number', step: '50000' })
  assert.match(stepOnlyVi, /50\.000/)
  const withMinVi = thongBaoLoi(flag('stepMismatch'), { type: 'number', step: '50', min: '1000' })
  assert.match(withMinVi, /50/)
  assert.match(withMinVi, /1\.000/)

  const withMinEn = thongBaoLoi(flag('stepMismatch'), { lang: 'en', type: 'number', step: '50', min: '1000' })
  assert.match(withMinEn, /50/)
  assert.match(withMinEn, /1,000/)
})

test('patternMismatch includes title when present and falls back without it', () => {
  const v = flag('patternMismatch')
  assert.match(thongBaoLoi(v, { title: '12 chữ số' }), /12 chữ số/)
  assert.match(thongBaoLoi(v, { lang: 'en', title: '12 digits' }), /12 digits/)
  assert.ok(thongBaoLoi(v).length > 0)
  assert.ok(thongBaoLoi(v, { lang: 'en' }).length > 0)
})
