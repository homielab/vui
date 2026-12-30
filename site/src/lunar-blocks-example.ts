// Plain-HTML versions of the lunar calendar blocks, shared by the vi and en docs pages.
// A server or a template fills in the result with the functions of lunar.ts; here the
// build does. Each comes in Vietnamese and in English (the `…En` exports), in the words of the React blocks.
import { anniversaryFacts, type AnniversaryFacts, type DeathDay } from '../../registry/vui/blocks/anniversary-card.tsx'
import { solarOfLunar } from '../../registry/vui/blocks/lunar-converter.tsx'
import type { VuiLocale } from '../../registry/vui/lib/locale.tsx'
import { ageCardText, anniversaryCardText, countdownText, dateText, lunarConverterText } from '../../registry/vui/lib/messages.ts'
import { ZODIAC_ANIMALS as ZODIAC_KEYS } from '../../registry/vui/ui/zodiac.tsx'
import { fromJulianDay, fromLunar, julianDay, lunarMonthName, lunarYearName, lunarYearOf, toLunar, tuoiMu, zodiac, type LunarDate, type SolarDate } from '../../registry/vui/lib/lunar.ts'

const two = (n: number) => String(n).padStart(2, '0')
const iso = ({ year, month, day }: SolarDate) => `${year}-${two(month)}-${two(day)}`
const local = ({ year, month, day }: SolarDate) => new Date(year, month - 1, day)
const options = (count: number, chosen: number, text: (n: number) => string | number) =>
  Array.from({ length: count }, (_, i) => `<option value="${i + 1}"${i + 1 === chosen ? ' selected' : ''}>${text(i + 1)}</option>`).join('')
const monthOption = (locale: VuiLocale) => (month: number) => (locale === 'en' ? month : lunarMonthName(month))

/** What only the plain-HTML versions say: their forms have buttons, where the React blocks answer at once. */
const FORM = {
  vi: {
    age: 'Xem tuổi',
    anniversary: 'Xem ngày giỗ',
    converter: 'Nhập một bên rồi bấm nút của bên ấy. Lịch âm tính theo giờ Việt Nam.',
    toLunar: 'Đổi sang âm',
    toSolar: 'Đổi sang dương'
  },
  en: {
    age: 'Show the age',
    anniversary: 'Show the anniversary',
    converter: 'Fill in one side and press its button. The lunar calendar is reckoned in Vietnam time.',
    toLunar: 'Convert to lunar',
    toSolar: 'Convert to solar'
  }
}

/** The age card for one birthday, as a server would send it on `today`. */
export function ageCardMarkup(birth: SolarDate, today: SolarDate, locale: VuiLocale = 'vi', id = 'ngay-sinh') {
  const words = ageCardText[locale]
  const date = (day: SolarDate) => dateText[locale].date(local(day))
  const lunar = toLunar(birth)
  const yearName = lunarYearName(lunar.year)
  const animal = zodiac(lunar.year)
  const tet = fromLunar({ year: birth.year, month: 1, day: 1, leap: false })!
  const solarName = lunarYearName(birth.year)
  const why =
    lunar.year < birth.year
      ? `<div class="vui-alert" data-tone="info">
        <p class="vui-alert-title">${words.whyTitle(yearName, solarName)}</p>
        <p class="vui-alert-text">${words.why({ name: yearName, year: lunar.year, chi: animal.chi, solarName, solarChi: zodiac(birth.year).chi, tet: date(tet), birth: date(birth) })}</p>
      </div>`
      : `<p class="vui-card-text">${words.afterTet(yearName, date(tet), lunar.year)}</p>`
  return `<article class="vui-card" style="width:100%;max-width:30rem;margin-inline:auto">
  <div class="vui-card-body" style="display:grid;gap:var(--vui-space-4)">
    <div style="display:flex;align-items:center;gap:var(--vui-space-3)">
      <span class="vui-seal" data-size="lg" aria-hidden="true"><span><span>${yearName.split(' ').join('</span><span>')}</span></span></span>
      <div style="display:grid;gap:var(--vui-space-1);min-width:0">
        <h2 class="vui-card-title">${words.title}</h2>
        <p class="vui-card-text">${words.description}</p>
      </div>
    </div>
    <form method="get" style="display:flex;flex-wrap:wrap;align-items:end;gap:var(--vui-space-3)">
      <div class="vui-field" style="flex:1 1 12rem">
        <label class="vui-label" for="${id}">${words.birthday}</label>
        <input class="vui-input" type="date" id="${id}" name="ngay-sinh" value="${iso(birth)}" max="${iso(today)}" required>
      </div>
      <button class="vui-btn" data-variant="primary" type="submit">${FORM[locale].age}</button>
    </form>
    <div role="status" style="display:grid;gap:var(--vui-space-4)">
      <dl class="vui-stats" data-orientation="vertical">
        <div class="vui-stat">
          <dt class="vui-stat-label">${words.lunarBirthday}</dt>
          <dd class="vui-stat-value">${words.lunarDay(lunar.day, lunarMonthName(lunar.month, locale), lunar.leap)}</dd>
          <dd class="vui-stat-desc">${words.lunarYear(yearName, lunar.year)}</dd>
        </div>
        <div class="vui-stat">
          <dt class="vui-stat-label">${words.animal}</dt>
          <dd class="vui-stat-value">${locale === 'en' ? animal.en : animal.animal}</dd>
          <dd class="vui-stat-desc">${words.animalYear(animal.chi)}</dd>
        </div>
        <div class="vui-stat">
          <dt class="vui-stat-label">${words.age}</dt>
          <dd class="vui-stat-value">${words.years(tuoiMu(birth, today))}</dd>
          <dd class="vui-stat-desc">${words.ageRule(lunarYearName(lunarYearOf(today)))}</dd>
        </div>
      </dl>
      ${why}
    </div>
  </div>
</article>`
}

const now = new Date()
const today: SolarDate = { year: now.getFullYear(), month: now.getMonth() + 1, day: now.getDate() }
/** 20 January 1990: a week before Tết Canh Ngọ, so still the year Kỷ Tỵ. */
export const ageCard = ageCardMarkup({ year: 1990, month: 1, day: 20 }, today)
export const ageCardEn = ageCardMarkup({ year: 1990, month: 1, day: 20 }, today, 'en')

/** The anniversary card for one lunar day of death, as a server would send it on `from`. */
export function anniversaryCardMarkup(death: DeathDay, from: SolarDate, { locale = 'vi' as VuiLocale, id = 'gio', countdown = true } = {}) {
  const words = anniversaryCardText[locale]
  const units = countdownText[locale]
  const { name } = words
  const { date, weekday } = dateText[locale]
  const next = anniversaryFacts(death, from)
  const after = anniversaryFacts(death, fromJulianDay(julianDay(next.date) + 1))
  const month = lunarMonthName(death.month, locale)
  const lunarText = (facts: AnniversaryFacts) => words.lunarDay(facts.lunarDay, month, lunarYearName(facts.lunarYear))
  const isToday = julianDay(next.date) === julianDay(from)
  const alert = (title: string, text: string) => `
      <div class="vui-alert" data-tone="info">
        <p class="vui-alert-title">${title}</p>
        <p class="vui-alert-text">${text}</p>
      </div>`
  const notes = [
    death.leap && alert(words.leap, words.leapNote(month)),
    next.shortMonth && alert(words.shortTitle(month, lunarYearName(next.lunarYear)), words.shortNote),
    next.leapYear && alert(words.twiceTitle(month, lunarYearName(next.lunarYear)), words.twiceNote(month))
  ].filter(Boolean).join('')
  const timer = isToday
    ? `<p class="vui-card-text">${words.isToday(name)}</p>`
    : `<div class="vui-countdown" role="timer" aria-label="${words.countdown(name)}" data-to="${iso(next.date)}T00:00:00+07:00">
      <span class="vui-countdown-unit"><span class="vui-countdown-value">0</span><span class="vui-countdown-label">${units.days}</span></span>
      <span class="vui-countdown-unit"><span class="vui-countdown-value">00</span><span class="vui-countdown-label">${units.hours}</span></span>
      <span class="vui-countdown-unit"><span class="vui-countdown-value">00</span><span class="vui-countdown-label">${units.minutes}</span></span>
    </div>`
  return `<article class="vui-card" style="width:100%;max-width:30rem;margin-inline:auto">
  <div class="vui-card-body" style="display:grid;gap:var(--vui-space-4)">
    <div style="display:flex;align-items:center;gap:var(--vui-space-3)">
      <span class="vui-seal" data-size="lg" aria-hidden="true"><span><span>${death.day}</span><span>${words.seal(death.month)}</span></span></span>
      <div style="display:grid;gap:var(--vui-space-1);min-width:0">
        <h2 class="vui-card-title">${words.title}</h2>
        <p class="vui-card-text">${words.description(name)}</p>
      </div>
    </div>
    <form method="get" style="display:grid;gap:var(--vui-space-3)">
      <fieldset class="vui-fieldset" aria-describedby="${id}-hint">
        <legend class="vui-legend">${words.death}</legend>
        <div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:var(--vui-space-3)">
          <div class="vui-field">
            <label class="vui-label" for="${id}-ngay">${words.day}</label>
            <div class="vui-select-wrap"><select class="vui-select" id="${id}-ngay" name="ngay">${options(30, death.day, (n) => n)}</select></div>
          </div>
          <div class="vui-field">
            <label class="vui-label" for="${id}-thang">${words.month}</label>
            <div class="vui-select-wrap"><select class="vui-select" id="${id}-thang" name="thang">${options(12, death.month, monthOption(locale))}</select></div>
          </div>
        </div>
        <label class="vui-check"><input class="vui-checkbox" type="checkbox" name="nhuan"${death.leap ? ' checked' : ''}> <span>${words.leap}</span></label>
        <div class="vui-hint" id="${id}-hint">${words.deathHint}</div>
      </fieldset>
      <div><button class="vui-btn" data-variant="primary" type="submit">${FORM[locale].anniversary}</button></div>
    </form>
    <div role="status" style="display:grid;gap:var(--vui-space-4)">
      <dl class="vui-stats" data-orientation="vertical">
        <div class="vui-stat">
          <dt class="vui-stat-label">${words.next(name)}</dt>
          <dd class="vui-stat-value">${date(local(next.date))}</dd>
          <dd class="vui-stat-desc">${isToday ? words.today : weekday(local(next.date))}, ${lunarText(next)}${isToday ? '' : `, ${next.date.year === from.year ? words.thisYear : words.nextYear}`}</dd>
        </div>
        <div class="vui-stat">
          <dt class="vui-stat-label">${words.after}</dt>
          <dd class="vui-stat-value">${date(local(after.date))}</dd>
          <dd class="vui-stat-desc">${weekday(local(after.date))}, ${lunarText(after)}</dd>
        </div>
      </dl>${notes}
    </div>${countdown ? `\n    ${timer}` : ''}
  </div>
</article>`
}

/** Mùng 10 tháng Ba, counted from the day of the build. */
const tenthOfThird = (locale: VuiLocale) => anniversaryCardMarkup({ month: 3, day: 10 }, today, { locale })
export const anniversaryCard = tenthOfThird('vi')
export const anniversaryCardEn = tenthOfThird('en')
/** Died on the 30th: the third month of Đinh Mùi (2027) has 29 days. */
const shortMonth = (locale: VuiLocale) =>
  anniversaryCardMarkup({ month: 3, day: 30 }, { year: 2027, month: 1, day: 1 }, { locale, id: 'gio-thieu', countdown: false })
export const anniversaryShort = shortMonth('vi')
export const anniversaryShortEn = shortMonth('en')
/** Died in a leap fifth month; Mậu Thân (2028) has the fifth month twice. */
const leapMonth = (locale: VuiLocale) =>
  anniversaryCardMarkup({ month: 5, day: 12, leap: true }, { year: 2028, month: 2, day: 1 }, { locale, id: 'gio-nhuan', countdown: false })
export const anniversaryLeap = leapMonth('vi')
export const anniversaryLeapEn = leapMonth('en')

/** Fills every countdown on the page from its data-to, once a second. */
export const countdownScript = `for (const timer of document.querySelectorAll('.vui-countdown[data-to]:not([data-ticking])')) {
  timer.dataset.ticking = ''
  const to = Date.parse(timer.dataset.to)
  const tick = () => {
    const s = Math.max(0, Math.floor((to - Date.now()) / 1000))
    const parts = [Math.floor(s / 86400), Math.floor(s / 3600) % 24, Math.floor(s / 60) % 60]
    timer.querySelectorAll('.vui-countdown-value').forEach((el, i) => {
      const text = i ? String(parts[i]).padStart(2, '0') : String(parts[i])
      if (el.textContent !== text) el.textContent = text
    })
    if (s > 0) setTimeout(tick, 1000 - (Date.now() % 1000))
  }
  tick()
}`

/**
 * The converter as a server would send it back: `lunar` is what the visitor asked for, and when it
 * doesn't exist the fieldset carries the error and no result is shown.
 */
export function lunarConverterMarkup(lunar: LunarDate, locale: VuiLocale = 'vi', id = 'doi-ngay') {
  const words = lunarConverterText[locale]
  const check = solarOfLunar(lunar, locale)
  const result = check.date
    ? `
      <dl class="vui-stats" data-orientation="vertical">
        <div class="vui-stat">
          <dt class="vui-stat-label">${words.solar}</dt>
          <dd class="vui-stat-value">${dateText[locale].date(local(check.date))}</dd>
          <dd class="vui-stat-desc">${dateText[locale].weekday(local(check.date))}</dd>
        </div>
        <div class="vui-stat">
          <dt class="vui-stat-label">${words.lunar}</dt>
          <dd class="vui-stat-value">${words.lunarDay(lunar.day, lunarMonthName(lunar.month, locale), lunar.leap)}</dd>
          <dd class="vui-stat-desc">${words.lunarYear(lunarYearName(lunar.year), lunar.year, zodiac(lunar.year)[locale === 'en' ? 'en' : 'animal'])}</dd>
        </div>
      </dl>
    `
    : ''
  return `<article class="vui-card" style="width:100%;max-width:30rem;margin-inline:auto">
  <div class="vui-card-body" style="display:grid;gap:var(--vui-space-4)">
    <div style="display:flex;align-items:center;gap:var(--vui-space-3)">
      <span class="vui-zodiac" data-animal="${ZODIAC_KEYS[(((lunar.year + 8) % 12) + 12) % 12]}" data-size="lg" aria-hidden="true"></span>
      <div style="display:grid;gap:var(--vui-space-1);min-width:0">
        <h2 class="vui-card-title">${words.title}</h2>
        <p class="vui-card-text">${FORM[locale].converter}</p>
      </div>
    </div>
    <form method="get" style="display:grid;gap:var(--vui-space-4)">
      <div style="display:flex;flex-wrap:wrap;align-items:end;gap:var(--vui-space-3)">
        <div class="vui-field" style="flex:1 1 12rem">
          <label class="vui-label" for="${id}-duong">${words.solarDate}</label>
          <input class="vui-input" type="date" id="${id}-duong" name="duong" value="${check.date ? iso(check.date) : ''}" min="1900-01-31" max="2101-01-28">
        </div>
        <button class="vui-btn" data-variant="secondary" type="submit" name="chieu" value="am">${FORM[locale].toLunar}</button>
      </div>
      <fieldset class="vui-fieldset"${check.error ? ` data-invalid aria-describedby="${id}-loi"` : ''}>
        <legend class="vui-legend">${words.lunarDate}</legend>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(6rem,1fr));gap:var(--vui-space-3)">
          <div class="vui-field">
            <label class="vui-label" for="${id}-ngay">${words.day}</label>
            <div class="vui-select-wrap"><select class="vui-select" id="${id}-ngay" name="ngay">${options(30, lunar.day, (n) => n)}</select></div>
          </div>
          <div class="vui-field">
            <label class="vui-label" for="${id}-thang">${words.month}</label>
            <div class="vui-select-wrap"><select class="vui-select" id="${id}-thang" name="thang">${options(12, lunar.month, monthOption(locale))}</select></div>
          </div>
          <div class="vui-field">
            <label class="vui-label" for="${id}-nam">${words.year}</label>
            <input class="vui-input" type="number" inputmode="numeric" id="${id}-nam" name="nam" value="${lunar.year}" min="1900" max="2100">
          </div>
        </div>
        <label class="vui-check"><input class="vui-checkbox" type="checkbox" name="nhuan"${lunar.leap ? ' checked' : ''}> <span>${words.leap}</span></label>${
          check.error ? `\n        <div class="vui-hint" id="${id}-loi" role="alert">${check.error}</div>` : ''
        }
      </fieldset>
      <div><button class="vui-btn" data-variant="secondary" type="submit" name="chieu" value="duong">${FORM[locale].toSolar}</button></div>
    </form>
    <div role="status">${result}</div>
  </div>
</article>`
}

/** Tết Đinh Mùi: mùng 1 tháng Giêng is 06/02/2027. */
const TET: LunarDate = { year: 2027, month: 1, day: 1, leap: false }
export const lunarConverter = lunarConverterMarkup(TET)
export const lunarConverterEn = lunarConverterMarkup(TET, 'en')
/** The third month of Đinh Mùi (2027) has 29 days: there is no 30th to convert. */
const NO_30TH: LunarDate = { year: 2027, month: 3, day: 30, leap: false }
export const lunarConverterShort = lunarConverterMarkup(NO_30TH, 'vi', 'doi-thieu')
export const lunarConverterShortEn = lunarConverterMarkup(NO_30TH, 'en', 'doi-thieu')
/** Bính Ngọ (2026) has no leap month at all. */
const NO_LEAP: LunarDate = { year: 2026, month: 5, day: 1, leap: true }
export const lunarConverterLeap = lunarConverterMarkup(NO_LEAP, 'vi', 'doi-nhuan')
export const lunarConverterLeapEn = lunarConverterMarkup(NO_LEAP, 'en', 'doi-nhuan')
