// The Vietnamese lunar calendar: solar ↔ lunar dates, computed for Vietnam's time
// zone: UTC+7 from 1968, UTC+8 before (see `timeZone`). Hồ Ngọc Đức's published
// algorithm (astronomical new moons and solar terms, after Jean Meeus), no
// dependencies. https://www.xemamlich.uhm.vn/calrules.html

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

// Vietnam's calendar has been reckoned at UTC+7 since 1 January 1968 (Julian day
// 2439857). Before that it followed the one computed for UTC+8, so a new moon
// between 23:00 and midnight Hanoi time began the month a day later than UTC+7
// gives: Tết 1965 was 2 February. Checked against the year tables Hồ Ngọc Đức
// publishes (1900–1967: all but 5 months agree; four of those predate 1929).
// The South kept UTC+8 until 1975; like those tables, this follows the North.
const UTC7_FROM = 2439857
const timeZone = (day: number) => (day < UTC7_FROM ? 8 : 7)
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

/**
 * The sun's longitude (radians, 0–2π) at a Julian day. `apparent` adds nutation and
 * aberration (about 12 minutes later): the 24 terms use it, as printed calendars do;
 * the months keep the geometric longitude of the published rules.
 */
function sunLongitude(jdn: number, apparent = false) {
  const t = (jdn - 2451545.0) / 36525
  const t2 = t * t
  const m = 357.5291 + 35999.0503 * t - 0.0001559 * t2 - 0.00000048 * t * t2
  const l0 = 280.46645 + 36000.76983 * t + 0.0003032 * t2
  let dl = (1.9146 - 0.004817 * t - 0.000014 * t2) * Math.sin(DR * m)
  dl += (0.019993 - 0.000101 * t) * Math.sin(DR * 2 * m) + 0.00029 * Math.sin(DR * 3 * m)
  const correction = apparent ? 0.00569 + 0.00478 * Math.sin((125.04 - 1934.136 * t) * DR) : 0
  const l = (l0 + dl - correction) * DR
  return l - 2 * Math.PI * int(l / (2 * Math.PI))
}

/** Which of the 12 major solar terms (0–11) a local day falls in. */
function solarTerm(dayNumber: number) {
  return int((sunLongitude(dayNumber - 0.5 - timeZone(dayNumber) / 24) / Math.PI) * 6)
}

/** The local day on which the k-th new moon falls. */
function newMoonDay(k: number) {
  const jd = newMoon(k) + 0.5
  return int(jd + timeZone(jd + 7 / 24) / 24)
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
  // k is an estimate from the mean month: near a late new moon it is one month ahead
  if (monthStart > dayNumber) monthStart = newMoonDay(k - 1)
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

/**
 * The Gregorian date of a lunar date, or null when no such day exists: a leap month the year
 * doesn't have, the 30th of a 29-day month, a month outside 1–12 or a day outside 1–30.
 */
export function fromLunar(lunar: LunarDate): SolarDate | null {
  const { year, month, day, leap } = lunar
  if (![year, month, day].every(Number.isInteger) || month < 1 || month > 12 || day < 1 || day > 30) return null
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
  const date = fromJulianDay(newMoonDay(k + offset) + day - 1)
  // Days are counted from the 1st, so a 30th of a 29-day month would be the 1st of the next
  const back = toLunar(date)
  return back.day === day && back.month === month && back.leap === leap && back.year === year ? date : null
}

const CAN = ['Giáp', 'Ất', 'Bính', 'Đinh', 'Mậu', 'Kỷ', 'Canh', 'Tân', 'Nhâm', 'Quý']
const CHI = ['Tý', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tỵ', 'Ngọ', 'Mùi', 'Thân', 'Dậu', 'Tuất', 'Hợi']

/** The can chi name of a lunar year: 2026 → "Bính Ngọ". */
export function lunarYearName(year: number) {
  return `${CAN[(((year + 6) % 10) + 10) % 10]} ${CHI[(((year + 8) % 12) + 12) % 12]}`
}

/** The can chi name of a day: 1 January 2000 → "Mậu Ngọ". The 60-day cycle runs on without regard to months. */
export function dayName(date: SolarDate) {
  const jd = julianDay(date)
  return `${CAN[(jd + 9) % 10]} ${CHI[(jd + 1) % 12]}`
}

/**
 * The can chi name of a lunar month: Giêng is always Dần, and its can follows the year
 * (Giêng of Bính Ngọ 2026 → "Canh Dần"). A leap month has the name of the month it repeats.
 */
export function lunarMonthCanChi({ year, month }: Pick<LunarDate, 'year' | 'month'>) {
  return `${CAN[(year * 12 + month + 3) % 10]} ${CHI[(month + 1) % 12]}`
}

/** How many days the lunar month of a day has: 30 (tháng đủ) or 29 (tháng thiếu). */
export function lunarMonthDays(date: SolarDate): 29 | 30 {
  const first = julianDay(date) - toLunar(date).day + 1
  return toLunar(fromJulianDay(first + 29)).day === 30 ? 30 : 29
}

// The 24 solar terms (tiết khí), from the sun's longitude 0° (the spring equinox), 15° each
const TERMS = [
  ['Xuân phân', 'Spring equinox'],
  ['Thanh minh', 'Clear and bright'],
  ['Cốc vũ', 'Grain rain'],
  ['Lập hạ', 'Start of summer'],
  ['Tiểu mãn', 'Grain buds'],
  ['Mang chủng', 'Grain in ear'],
  ['Hạ chí', 'Summer solstice'],
  ['Tiểu thử', 'Lesser heat'],
  ['Đại thử', 'Greater heat'],
  ['Lập thu', 'Start of autumn'],
  ['Xử thử', 'End of heat'],
  ['Bạch lộ', 'White dew'],
  ['Thu phân', 'Autumn equinox'],
  ['Hàn lộ', 'Cold dew'],
  ['Sương giáng', 'Frost descends'],
  ['Lập đông', 'Start of winter'],
  ['Tiểu tuyết', 'Lesser snow'],
  ['Đại tuyết', 'Greater snow'],
  ['Đông chí', 'Winter solstice'],
  ['Tiểu hàn', 'Lesser cold'],
  ['Đại hàn', 'Greater cold'],
  ['Lập xuân', 'Start of spring'],
  ['Vũ thủy', 'Rain water'],
  ['Kinh trập', 'Awakening of insects']
]

/** One of the 24 solar terms (tiết khí). */
export interface SolarTerm {
  /** 0–23, counted from the spring equinox (Xuân phân). */
  index: number
  /** "Đông chí" */
  name: string
  /** "Winter solstice" */
  en: string
}

/**
 * The solar term that begins on a day (Vietnam's time), or null on the other days:
 * 22 December 2026 → Đông chí. The sun's position is approximate (within a quarter of an hour
 * of the published times), so a term that begins right at midnight may land a day off the
 * printed calendar.
 */
export function solarTermOn(date: SolarDate): SolarTerm | null {
  const jd = julianDay(date)
  const at = (day: number) => int((sunLongitude(day - 0.5 - timeZone(day) / 24, true) / Math.PI) * 12)
  const index = at(jd + 1)
  if (index === at(jd)) return null
  return { index, name: TERMS[index][0], en: TERMS[index][1] }
}

const MONTH_NAMES = ['Giêng', 'Hai', 'Ba', 'Tư', 'Năm', 'Sáu', 'Bảy', 'Tám', 'Chín', 'Mười', 'Mười một', 'Chạp']

const ENGLISH_MONTHS = ['1st', '2nd', '3rd', '4th', '5th', '6th', '7th', '8th', '9th', '10th', '11th', '12th']

/** The Vietnamese name of a lunar month: 1 → "Giêng", 12 → "Chạp"; with 'en' its place in the year, "1st", "12th". */
export function lunarMonthName(month: number, locale: 'vi' | 'en' = 'vi') {
  return (locale === 'en' ? ENGLISH_MONTHS : MONTH_NAMES)[month - 1]
}

/** A holiday or festival on a given day of the Gregorian calendar. */
export interface Holiday {
  /** Stable key, to filter or to style one: 'tet', 'hung-kings', 'mid-autumn'… */
  id: string
  date: SolarDate
  /** Vietnamese name: "Tết Nguyên đán". */
  name: string
  /** English name: "Lunar New Year". */
  en: string
  /** Fixed by the lunar calendar, so its solar date moves each year. */
  lunar: boolean
  /** A paid day off under the Labour Code 2019, article 112 (the days around it are announced each year). */
  dayOff: boolean
}

type HolidayRule = Omit<Holiday, 'date' | 'lunar'> & { month: number; day: number }

const SOLAR_HOLIDAYS: HolidayRule[] = [
  { id: 'new-year', month: 1, day: 1, name: 'Tết Dương lịch', en: "New Year's Day", dayOff: true },
  { id: 'women', month: 3, day: 8, name: 'Quốc tế Phụ nữ', en: "International Women's Day", dayOff: false },
  { id: 'reunification', month: 4, day: 30, name: 'Ngày Giải phóng miền Nam, thống nhất đất nước', en: 'Reunification Day', dayOff: true },
  { id: 'labour', month: 5, day: 1, name: 'Quốc tế Lao động', en: 'International Workers’ Day', dayOff: true },
  { id: 'children', month: 6, day: 1, name: 'Quốc tế Thiếu nhi', en: "Children's Day", dayOff: false },
  { id: 'national', month: 9, day: 2, name: 'Quốc khánh', en: 'National Day', dayOff: true },
  { id: 'vietnamese-women', month: 10, day: 20, name: 'Ngày Phụ nữ Việt Nam', en: "Vietnamese Women's Day", dayOff: false },
  { id: 'teachers', month: 11, day: 20, name: 'Ngày Nhà giáo Việt Nam', en: "Vietnamese Teachers' Day", dayOff: false },
]

const LUNAR_HOLIDAYS: HolidayRule[] = [
  { id: 'tet', month: 1, day: 1, name: 'Tết Nguyên đán', en: 'Lunar New Year (Tết)', dayOff: true },
  { id: 'lantern', month: 1, day: 15, name: 'Rằm tháng Giêng', en: 'First Full Moon', dayOff: false },
  { id: 'cold-food', month: 3, day: 3, name: 'Tết Hàn thực', en: 'Cold Food Festival', dayOff: false },
  { id: 'hung-kings', month: 3, day: 10, name: 'Giỗ Tổ Hùng Vương', en: 'Hùng Kings’ Commemoration', dayOff: true },
  { id: 'buddha', month: 4, day: 15, name: 'Lễ Phật đản', en: 'Buddha’s Birthday', dayOff: false },
  { id: 'doan-ngo', month: 5, day: 5, name: 'Tết Đoan ngọ', en: 'Double Fifth Festival', dayOff: false },
  { id: 'vu-lan', month: 7, day: 15, name: 'Lễ Vu lan', en: 'Vu Lan (Ghost Festival)', dayOff: false },
  { id: 'mid-autumn', month: 8, day: 15, name: 'Tết Trung thu', en: 'Mid-Autumn Festival', dayOff: false },
  { id: 'kitchen-gods', month: 12, day: 23, name: 'Ông Công ông Táo', en: 'Kitchen Gods’ Day', dayOff: false },
]

const solarKey = ({ year, month, day }: SolarDate) => year * 10000 + month * 100 + day

/**
 * Vietnam's holidays and festivals that fall in a Gregorian year, in date order: solar ones
 * (1/1, 30/4, 1/5, 2/9…) and lunar ones on their solar day (Tết, Giỗ Tổ Hùng Vương, Trung thu…),
 * plus New Year's Eve (Giao thừa), the last day of the lunar year, the 29th or the 30th.
 * A lunar feast in a year with that month twice is held in the first (not the leap) month.
 */
export function holidays(year: number): Holiday[] {
  const list: Holiday[] = SOLAR_HOLIDAYS.map(({ month, day, ...rest }) => ({ ...rest, date: { year, month, day }, lunar: false }))
  // Ông Táo and Giao thừa of the lunar year before often land in January or February
  for (const lunarYear of [year - 1, year]) {
    for (const { month, day, ...rest } of LUNAR_HOLIDAYS) {
      const date = fromLunar({ year: lunarYear, month, day, leap: false })
      if (date?.year === year) list.push({ ...rest, date, lunar: true })
    }
    const tet = fromLunar({ year: lunarYear + 1, month: 1, day: 1, leap: false })
    const eve = tet && fromJulianDay(julianDay(tet) - 1)
    if (eve?.year === year) list.push({ id: 'new-year-eve', date: eve, name: 'Giao thừa', en: 'Lunar New Year’s Eve', lunar: true, dayOff: false })
  }
  return list.sort((a, b) => solarKey(a.date) - solarKey(b.date))
}

const ANIMALS = [
  ['Chuột', 'Rat'],
  ['Trâu', 'Buffalo'],
  ['Hổ', 'Tiger'],
  ['Mèo', 'Cat'],
  ['Rồng', 'Dragon'],
  ['Rắn', 'Snake'],
  ['Ngựa', 'Horse'],
  ['Dê', 'Goat'],
  ['Khỉ', 'Monkey'],
  ['Gà', 'Rooster'],
  ['Chó', 'Dog'],
  ['Lợn', 'Pig'],
]

/** The animal of a lunar year as Vietnam counts it: Sửu is the buffalo, Mão the cat, Hợi the pig. */
export interface Zodiac {
  /** The earthly branch: "Ngọ". */
  chi: string
  /** The animal in Vietnamese: "Ngựa". */
  animal: string
  /** The animal in English: "Horse". */
  en: string
}

/** The con giáp of a lunar year (not a solar one: see `lunarYearOf`): 2026 → { chi: "Ngọ", animal: "Ngựa", en: "Horse" }. */
export function zodiac(lunarYear: number): Zodiac {
  const i = (((lunarYear + 8) % 12) + 12) % 12
  return { chi: CHI[i], animal: ANIMALS[i][0], en: ANIMALS[i][1] }
}

/** The lunar year a day belongs to; it turns at Tết, not on 1 January: 20 January 1990 → 1989 (Kỷ Tỵ). */
export function lunarYearOf(date: SolarDate) {
  return toLunar(date).year
}

/**
 * Tuổi mụ, the age counted the traditional way: one at birth, one more at each Tết.
 * A baby born on 29 Chạp is two the next day.
 */
export function tuoiMu(birth: SolarDate, today: SolarDate) {
  return lunarYearOf(today) - lunarYearOf(birth) + 1
}

/**
 * The next death anniversary (ngày giỗ) on or after `from`, for a death on the lunar day `death`.
 * As families keep it: a death in a leap month is remembered in the ordinary month of that number,
 * and a death on the 30th, in a year whose month has 29 days, on the 29th (its last day).
 * The first one is a year after the death.
 */
export function nextAnniversary(death: LunarDate, from: SolarDate): SolarDate {
  const start = julianDay(from)
  for (let year = Math.max(lunarYearOf(from), death.year + 1); ; year++) {
    // A 30th in a year whose month has 29 days: the 29th, its last day
    const date =
      fromLunar({ year, month: death.month, day: death.day, leap: false }) ??
      (death.day === 30 ? fromLunar({ year, month: death.month, day: 29, leap: false }) : null)
    if (!date) throw new RangeError(`No lunar day ${death.day}/${death.month}`)
    if (julianDay(date) >= start) return date
  }
}
