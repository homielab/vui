// The Vietnamese lunar calendar: solar ↔ lunar dates, computed for Vietnam's time
// zone (UTC+7). Hồ Ngọc Đức's published algorithm (astronomical new moons and
// solar terms, after Jean Meeus), no dependencies.
// https://www.informatik.uni-leipzig.de/~duc/amlich/calrules.html

/** A day of the Gregorian calendar; `month` is 1–12. */
export interface SolarDate {
  year: number
  month: number
  day: number
}

/** A day of the lunar calendar; `month` is 1–12, `leap` marks the leap month (tháng nhuận). */
export interface LunarDate {
  year: number
  month: number
  day: number
  leap: boolean
}

const TIME_ZONE = 7
const MONTH = 29.530588853
const EPOCH = 2415021.076998695
const DR = Math.PI / 180
const int = Math.floor

/** Julian day number of a Gregorian date. */
export function julianDay({ year, month, day }: SolarDate) {
  const a = int((14 - month) / 12)
  const y = year + 4800 - a
  const m = month + 12 * a - 3
  return day + int((153 * m + 2) / 5) + 365 * y + int(y / 4) - int(y / 100) + int(y / 400) - 32045
}

/** The Gregorian date of a Julian day number. */
export function fromJulianDay(jd: number): SolarDate {
  const a = jd + 32044
  const b = int((4 * a + 3) / 146097)
  const c = a - int((146097 * b) / 4)
  const d = int((4 * c + 3) / 1461)
  const e = c - int((1461 * d) / 4)
  const m = int((5 * e + 2) / 153)
  return {
    day: e - int((153 * m + 2) / 5) + 1,
    month: m + 3 - 12 * int(m / 10),
    year: 100 * b + d - 4800 + int(m / 10),
  }
}

/** Julian day (with fraction, UTC) of the k-th new moon after 1900-01-01. */
function newMoon(k: number) {
  const t = k / 1236.85
  const t2 = t * t
  const t3 = t2 * t
  let jd = 2415020.75933 + 29.53058868 * k + 0.0001178 * t2 - 0.000000155 * t3
  jd += 0.00033 * Math.sin((166.56 + 132.87 * t - 0.009173 * t2) * DR)
  const m = 359.2242 + 29.10535608 * k - 0.0000333 * t2 - 0.00000347 * t3
  const mpr = 306.0253 + 385.81691806 * k + 0.0107306 * t2 + 0.00001236 * t3
  const f = 21.2964 + 390.67050646 * k - 0.0016528 * t2 - 0.00000239 * t3
  let c = (0.1734 - 0.000393 * t) * Math.sin(m * DR) + 0.0021 * Math.sin(2 * DR * m)
  c += -0.4068 * Math.sin(mpr * DR) + 0.0161 * Math.sin(DR * 2 * mpr)
  c += -0.0004 * Math.sin(DR * 3 * mpr)
  c += 0.0104 * Math.sin(DR * 2 * f) - 0.0051 * Math.sin(DR * (m + mpr))
  c += -0.0074 * Math.sin(DR * (m - mpr)) + 0.0004 * Math.sin(DR * (2 * f + m))
  c += -0.0004 * Math.sin(DR * (2 * f - m)) - 0.0006 * Math.sin(DR * (2 * f + mpr))
  c += 0.001 * Math.sin(DR * (2 * f - mpr)) + 0.0005 * Math.sin(DR * (2 * mpr + m))
  const deltaT =
    t < -11
      ? 0.001 + 0.000839 * t + 0.0002261 * t2 - 0.00000845 * t3 - 0.000000081 * t * t3
      : -0.000278 + 0.000265 * t + 0.000262 * t2
  return jd + c - deltaT
}

/** The sun's longitude (radians, 0–2π) at a Julian day. */
function sunLongitude(jdn: number) {
  const t = (jdn - 2451545.0) / 36525
  const t2 = t * t
  const m = 357.5291 + 35999.0503 * t - 0.0001559 * t2 - 0.00000048 * t * t2
  const l0 = 280.46645 + 36000.76983 * t + 0.0003032 * t2
  let dl = (1.9146 - 0.004817 * t - 0.000014 * t2) * Math.sin(DR * m)
  dl += (0.019993 - 0.000101 * t) * Math.sin(DR * 2 * m) + 0.00029 * Math.sin(DR * 3 * m)
  const l = (l0 + dl) * DR
  return l - 2 * Math.PI * int(l / (2 * Math.PI))
}

/** Which of the 12 major solar terms (0–11) a local day falls in. */
function solarTerm(dayNumber: number) {
  return int((sunLongitude(dayNumber - 0.5 - TIME_ZONE / 24) / Math.PI) * 6)
}

/** The local day on which the k-th new moon falls. */
function newMoonDay(k: number) {
  return int(newMoon(k) + 0.5 + TIME_ZONE / 24)
}

/** First day of the 11th lunar month (the one holding the winter solstice) of a year. */
function month11(year: number) {
  const k = int((julianDay({ year, month: 12, day: 31 }) - 2415021) / MONTH)
  const day = newMoonDay(k)
  return solarTerm(day) >= 9 ? newMoonDay(k - 1) : day
}

/** How many months after month 11 the leap month comes, in a 13-month year. */
function leapMonthOffset(a11: number) {
  const k = int((a11 - EPOCH) / MONTH + 0.5)
  let i = 1
  let term = solarTerm(newMoonDay(k + i))
  let last
  do {
    last = term
    i++
    term = solarTerm(newMoonDay(k + i))
  } while (term !== last && i < 14)
  return i - 1
}

/** The lunar date of a Gregorian date, as reckoned in Vietnam. */
export function toLunar(date: SolarDate): LunarDate {
  const dayNumber = julianDay(date)
  const k = int((dayNumber - EPOCH) / MONTH)
  let monthStart = newMoonDay(k + 1)
  if (monthStart > dayNumber) monthStart = newMoonDay(k)
  let a11 = month11(date.year)
  let b11 = a11
  let year: number
  if (a11 >= monthStart) {
    year = date.year
    a11 = month11(date.year - 1)
  } else {
    year = date.year + 1
    b11 = month11(date.year + 1)
  }
  const diff = int((monthStart - a11) / 29)
  let month = diff + 11
  let leap = false
  if (b11 - a11 > 365) {
    const leapDiff = leapMonthOffset(a11)
    if (diff >= leapDiff) {
      month = diff + 10
      leap = diff === leapDiff
    }
  }
  if (month > 12) month -= 12
  if (month >= 11 && diff < 4) year -= 1
  return { year, month, day: dayNumber - monthStart + 1, leap }
}

/** The Gregorian date of a lunar date, or null when that month has no leap month. */
export function fromLunar({ year, month, day, leap }: LunarDate): SolarDate | null {
  const a11 = month < 11 ? month11(year - 1) : month11(year)
  const b11 = month < 11 ? month11(year) : month11(year + 1)
  const k = int(0.5 + (a11 - EPOCH) / MONTH)
  let offset = month - 11
  if (offset < 0) offset += 12
  if (b11 - a11 > 365) {
    const leapOffset = leapMonthOffset(a11)
    let leapMonth = leapOffset - 2
    if (leapMonth < 0) leapMonth += 12
    if (leap && month !== leapMonth) return null
    if (leap || offset >= leapOffset) offset += 1
  } else if (leap) {
    return null
  }
  return fromJulianDay(newMoonDay(k + offset) + day - 1)
}

const CAN = ['Giáp', 'Ất', 'Bính', 'Đinh', 'Mậu', 'Kỷ', 'Canh', 'Tân', 'Nhâm', 'Quý']
const CHI = ['Tý', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tỵ', 'Ngọ', 'Mùi', 'Thân', 'Dậu', 'Tuất', 'Hợi']

/** The can chi name of a lunar year: 2026 → "Bính Ngọ". */
export function lunarYearName(year: number) {
  return `${CAN[(((year + 6) % 10) + 10) % 10]} ${CHI[(((year + 8) % 12) + 12) % 12]}`
}

const MONTH_NAMES = ['Giêng', 'Hai', 'Ba', 'Tư', 'Năm', 'Sáu', 'Bảy', 'Tám', 'Chín', 'Mười', 'Mười một', 'Chạp']

/** The Vietnamese name of a lunar month: 1 → "Giêng", 12 → "Chạp". */
export function lunarMonthName(month: number) {
  return MONTH_NAMES[month - 1]
}
