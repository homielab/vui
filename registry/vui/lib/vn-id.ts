// Vietnamese phone numbers and citizen ID (CCCD) numbers: read what was typed, check it and
// write it in groups. Nothing leaves the page. Each function is self-contained (no helpers
// outside it), so its source can also be shipped as a script.

export interface PhoneVN {
  /** The number as dialled inside Vietnam: 0912345678. */
  national: string
  /** The same number for calls from abroad (E.164): +84912345678. */
  international: string
  /** mobile: 10 digits from a mobile prefix in use (032–039, 052, 055, 056, 058, 059, 070, 076–079, 081–089, 090–094, 096–099); landline: 11 digits from 02. */
  kind: 'mobile' | 'landline'
}

/**
 * Reads a Vietnamese phone number typed as 0912 345 678, 0912.345.678, +84 912 345 678,
 * +84 (0) 912… or 0084…; spaces, dots, dashes and brackets are ignored. Returns null unless
 * it is a whole mobile number (10 digits from a prefix the carriers use: 032–039, 052, 055, 056, 058,
 * 059, 070, 076–079, 081–089, 090–094, 096–099) or landline (11 digits from 02).
 */
export function parsePhoneVN(text: string): PhoneVN | null {
  let s = String(text).replace(/[\s.\-()]/g, '')
  if (/^\+84/.test(s)) s = s.slice(3)
  else if (/^0084/.test(s)) s = s.slice(4)
  else if (/^84\d{9,10}$/.test(s)) s = s.slice(2)
  else if (!/^0/.test(s)) return null
  const national = '0' + s.replace(/^0/, '')
  let kind: PhoneVN['kind']
  // Prefixes given to carriers; 030, 031, 050, 051, 053, 054, 057, 071–075, 080 and 095 are not
  if (/^0(3[2-9]|5[25689]|7[06-9]|8[1-9]|9[0-46-9])\d{7}$/.test(national)) kind = 'mobile'
  else if (/^02\d{9}$/.test(national)) kind = 'landline'
  else return null
  return { national, international: '+84' + national.slice(1), kind }
}

/**
 * Groups a phone number, also one still being typed: 0912 345 678, 024 3825 1234 (Hà Nội and
 * TP.HCM), 0236 382 1234 (other landlines), +84 912 345 678, 84 912 345 678. Keeps a leading +
 * and the digits, drops everything else.
 */
export function formatPhoneVN(text: string): string {
  const raw = String(text).trim()
  const plus = raw.startsWith('+')
  let d = raw.replace(/\D/g, '')
  const cut = (s: string, sizes: number[]) => {
    const out: string[] = []
    let at = 0
    for (const size of sizes) {
      if (at >= s.length) break
      out.push(s.slice(at, at + size))
      at += size
    }
    if (at < s.length) out.push(s.slice(at))
    return out.join(' ')
  }
  // After the country code, without the trunk 0
  const rest = (s: string) => (/^2[48]/.test(s) ? cut(s, [2, 4, 4]) : /^2/.test(s) ? cut(s, [3, 3, 4]) : cut(s, [3, 3, 3]))
  if (plus) {
    if (d.length <= 2) return '+' + d
    if (d.startsWith('84')) {
      d = d.slice(2).replace(/^0/, '')
      return d ? '+84 ' + rest(d) : '+84'
    }
    return '+' + cut(d, [2, 3, 3, 3])
  }
  // 84 without the +: the country code, as a national number starts with 0
  if (d.startsWith('84') && d.length > 2) {
    d = d.slice(2).replace(/^0/, '')
    return d ? '84 ' + rest(d) : '84'
  }
  if (d.startsWith('0')) {
    const s = d.slice(1)
    return /^2[48]/.test(s) ? cut(d, [3, 4, 4]) : /^2/.test(s) ? cut(d, [4, 3, 4]) : cut(d, [4, 3, 3])
  }
  return cut(d, [3, 3, 3, 3])
}

export interface CccdVN {
  /** The 12 digits. */
  digits: string
  /** Code of the province where the birth was registered (first 3 digits): 001. */
  provinceCode: string
  /** That province as the code was given out (the 63 provinces before the 2025 merger). */
  province: string
  sex: 'nam' | 'nữ'
  birthYear: number
}

/**
 * Reads a citizen ID number (căn cước công dân / số định danh cá nhân, 12 digits; spaces and
 * dots ignored): 3 digits of province code, 1 of sex and century, 2 of birth year, 6 more.
 * Returns null unless the province code is one in use and the birth year is not in the future.
 */
export function parseCCCD(text: string, now: Date = new Date()): CccdVN | null {
  const digits = String(text).replace(/[\s.]/g, '')
  if (!/^\d{12}$/.test(digits)) return null
  const provinces =
    '001Hà Nội|002Hà Giang|004Cao Bằng|006Bắc Kạn|008Tuyên Quang|010Lào Cai|011Điện Biên|012Lai Châu|014Sơn La|' +
    '015Yên Bái|017Hoà Bình|019Thái Nguyên|020Lạng Sơn|022Quảng Ninh|024Bắc Giang|025Phú Thọ|026Vĩnh Phúc|' +
    '027Bắc Ninh|030Hải Dương|031Hải Phòng|033Hưng Yên|034Thái Bình|035Hà Nam|036Nam Định|037Ninh Bình|' +
    '038Thanh Hoá|040Nghệ An|042Hà Tĩnh|044Quảng Bình|045Quảng Trị|046Thừa Thiên Huế|048Đà Nẵng|049Quảng Nam|' +
    '051Quảng Ngãi|052Bình Định|054Phú Yên|056Khánh Hoà|058Ninh Thuận|060Bình Thuận|062Kon Tum|064Gia Lai|' +
    '066Đắk Lắk|067Đắk Nông|068Lâm Đồng|070Bình Phước|072Tây Ninh|074Bình Dương|075Đồng Nai|077Bà Rịa - Vũng Tàu|' +
    '079TP. Hồ Chí Minh|080Long An|082Tiền Giang|083Bến Tre|084Trà Vinh|086Vĩnh Long|087Đồng Tháp|089An Giang|' +
    '091Kiên Giang|092Cần Thơ|093Hậu Giang|094Sóc Trăng|095Bạc Liêu|096Cà Mau'
  const provinceCode = digits.slice(0, 3)
  const found = provinces.split('|').find((p) => p.startsWith(provinceCode))
  if (!found) return null
  // 0/1: born 1900–1999, 2/3: 2000–2099 (even: nam, odd: nữ); later centuries are not here yet
  const code = Number(digits[3])
  if (code > 3) return null
  const birthYear = (code < 2 ? 1900 : 2000) + Number(digits.slice(4, 6))
  if (birthYear > now.getFullYear()) return null
  return { digits, provinceCode, province: found.slice(3), sex: code % 2 ? 'nữ' : 'nam', birthYear }
}

/** Groups a citizen ID number in threes, also one still being typed: 001 090 012 345. */
export function formatCCCD(text: string): string {
  return (String(text).replace(/\D/g, '').slice(0, 12).match(/\d{1,3}/g) ?? []).join(' ')
}
