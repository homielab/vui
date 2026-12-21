// Plain-HTML versions of the lunar calendar blocks, shared by the vi and en docs pages.
// A server or a template fills in the result with the functions of lunar.ts; here the
// build does. Sample content is Vietnamese, as in the React blocks.
import { anniversaryFacts, type AnniversaryFacts, type DeathDay } from '../../registry/vui/blocks/anniversary-card.tsx'
import { solarOfLunar } from '../../registry/vui/blocks/lunar-converter.tsx'
import { ZODIAC_ANIMALS as ZODIAC_KEYS } from '../../registry/vui/ui/zodiac.tsx'
import { fromJulianDay, fromLunar, julianDay, lunarMonthName, lunarYearName, lunarYearOf, toLunar, tuoiMu, zodiac, type LunarDate, type SolarDate } from '../../registry/vui/lib/lunar.ts'

const two = (n: number) => String(n).padStart(2, '0')
const iso = ({ year, month, day }: SolarDate) => `${year}-${two(month)}-${two(day)}`
const vi = ({ year, month, day }: SolarDate) => `${two(day)}/${two(month)}/${year}`

/** The age card for one birthday, as a server would send it on `today`. */
export function ageCardMarkup(birth: SolarDate, today: SolarDate, id = 'ngay-sinh') {
  const lunar = toLunar(birth)
  const yearName = lunarYearName(lunar.year)
  const animal = zodiac(lunar.year)
  const tet = fromLunar({ year: birth.year, month: 1, day: 1, leap: false })!
  const solarName = lunarYearName(birth.year)
  const why =
    lunar.year < birth.year
      ? `<div class="vui-alert" data-tone="info">
        <p class="vui-alert-title">Vì sao là ${yearName} mà không phải ${solarName}?</p>
        <p class="vui-alert-text">Năm âm lịch đổi ở Tết chứ không ở ngày 1 tháng 1. Tết ${solarName} rơi vào ngày ${vi(tet)}, sau ngày sinh ${vi(birth)}, nên người sinh ngày này vẫn thuộc năm ${yearName} (${lunar.year}), tuổi ${animal.chi}, không phải tuổi ${zodiac(birth.year).chi}.</p>
      </div>`
      : `<p class="vui-card-text">Sinh sau Tết ${yearName} (${vi(tet)}) nên năm âm lịch trùng với năm dương lịch ${lunar.year}.</p>`
  return `<article class="vui-card" style="width:100%;max-width:30rem;margin-inline:auto">
  <div class="vui-card-body" style="display:grid;gap:var(--vui-space-4)">
    <div style="display:flex;align-items:center;gap:var(--vui-space-3)">
      <span class="vui-seal" data-size="lg" aria-hidden="true"><span><span>${yearName.split(' ').join('</span><span>')}</span></span></span>
      <div style="display:grid;gap:var(--vui-space-1);min-width:0">
        <h2 class="vui-card-title">Tuổi theo âm lịch</h2>
        <p class="vui-card-text">Nhập ngày sinh dương lịch để xem năm can chi, con giáp và tuổi mụ.</p>
      </div>
    </div>
    <form method="get" style="display:flex;flex-wrap:wrap;align-items:end;gap:var(--vui-space-3)">
      <div class="vui-field" style="flex:1 1 12rem">
        <label class="vui-label" for="${id}">Ngày sinh (dương lịch)</label>
        <input class="vui-input" type="date" id="${id}" name="ngay-sinh" value="${iso(birth)}" max="${iso(today)}" required>
      </div>
      <button class="vui-btn" data-variant="primary" type="submit">Xem tuổi</button>
    </form>
    <div role="status" style="display:grid;gap:var(--vui-space-4)">
      <dl class="vui-stats" data-orientation="vertical">
        <div class="vui-stat">
          <dt class="vui-stat-label">Ngày sinh âm lịch</dt>
          <dd class="vui-stat-value">${lunar.day} tháng ${lunarMonthName(lunar.month)}${lunar.leap ? ' nhuận' : ''}</dd>
          <dd class="vui-stat-desc">năm ${yearName} (${lunar.year})</dd>
        </div>
        <div class="vui-stat">
          <dt class="vui-stat-label">Con giáp</dt>
          <dd class="vui-stat-value">${animal.animal}</dd>
          <dd class="vui-stat-desc">tuổi ${animal.chi}</dd>
        </div>
        <div class="vui-stat">
          <dt class="vui-stat-label">Tuổi mụ</dt>
          <dd class="vui-stat-value">${tuoiMu(birth, today)} tuổi</dd>
          <dd class="vui-stat-desc">trong năm ${lunarYearName(lunarYearOf(today))}: một tuổi lúc chào đời, thêm một tuổi mỗi Tết</dd>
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

const weekday = ({ year, month, day }: SolarDate) => {
  const name = new Intl.DateTimeFormat('vi', { weekday: 'long' }).format(new Date(year, month - 1, day))
  return name.charAt(0).toUpperCase() + name.slice(1)
}

/** The anniversary card for one lunar day of death, as a server would send it on `from`. */
export function anniversaryCardMarkup(death: DeathDay, from: SolarDate, { id = 'gio', name = 'cụ Vạn Văn Phúc', countdown = true } = {}) {
  const next = anniversaryFacts(death, from)
  const after = anniversaryFacts(death, fromJulianDay(julianDay(next.date) + 1))
  const month = lunarMonthName(death.month)
  const lunarText = (facts: AnniversaryFacts) => `${facts.lunarDay} tháng ${month} năm ${lunarYearName(facts.lunarYear)}`
  const isToday = julianDay(next.date) === julianDay(from)
  const alert = (title: string, text: string) => `
      <div class="vui-alert" data-tone="info">
        <p class="vui-alert-title">${title}</p>
        <p class="vui-alert-text">${text}</p>
      </div>`
  const notes = [
    death.leap && alert('Mất vào tháng nhuận', `Tháng ${month} nhuận nhiều năm mới có một lần, nên giỗ giữ ở tháng ${month} thường hằng năm.`),
    next.shortMonth && alert(`Tháng ${month} năm ${lunarYearName(next.lunarYear)} thiếu`, 'Tháng này chỉ có 29 ngày, không có ngày 30, nên giỗ làm vào ngày 29, ngày cuối tháng.'),
    next.leapYear && alert(`Năm ${lunarYearName(next.lunarYear)} có hai tháng ${month}`, `Giỗ làm ở tháng ${month} đầu (tháng thường), không làm ở tháng nhuận sau đó.`)
  ].filter(Boolean).join('')
  const options = (count: number, chosen: number, text: (n: number) => string | number) =>
    Array.from({ length: count }, (_, i) => `<option value="${i + 1}"${i + 1 === chosen ? ' selected' : ''}>${text(i + 1)}</option>`).join('')
  const timer = isToday
    ? `<p class="vui-card-text">Hôm nay là ngày giỗ ${name}.</p>`
    : `<div class="vui-countdown" role="timer" aria-label="Còn tới ngày giỗ ${name}" data-to="${iso(next.date)}T00:00:00+07:00">
      <span class="vui-countdown-unit"><span class="vui-countdown-value">0</span><span class="vui-countdown-label">ngày</span></span>
      <span class="vui-countdown-unit"><span class="vui-countdown-value">00</span><span class="vui-countdown-label">giờ</span></span>
      <span class="vui-countdown-unit"><span class="vui-countdown-value">00</span><span class="vui-countdown-label">phút</span></span>
    </div>`
  return `<article class="vui-card" style="width:100%;max-width:30rem;margin-inline:auto">
  <div class="vui-card-body" style="display:grid;gap:var(--vui-space-4)">
    <div style="display:flex;align-items:center;gap:var(--vui-space-3)">
      <span class="vui-seal" data-size="lg" aria-hidden="true"><span><span>${death.day}</span><span>T${death.month}</span></span></span>
      <div style="display:grid;gap:var(--vui-space-1);min-width:0">
        <h2 class="vui-card-title">Ngày giỗ</h2>
        <p class="vui-card-text">Giỗ ${name} tính theo âm lịch. Chọn ngày mất để biết năm nay giỗ rơi vào ngày dương nào.</p>
      </div>
    </div>
    <form method="get" style="display:grid;gap:var(--vui-space-3)">
      <fieldset class="vui-fieldset" aria-describedby="${id}-hint">
        <legend class="vui-legend">Ngày mất (âm lịch)</legend>
        <div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:var(--vui-space-3)">
          <div class="vui-field">
            <label class="vui-label" for="${id}-ngay">Ngày</label>
            <div class="vui-select-wrap"><select class="vui-select" id="${id}-ngay" name="ngay">${options(30, death.day, (n) => n)}</select></div>
          </div>
          <div class="vui-field">
            <label class="vui-label" for="${id}-thang">Tháng</label>
            <div class="vui-select-wrap"><select class="vui-select" id="${id}-thang" name="thang">${options(12, death.month, lunarMonthName)}</select></div>
          </div>
        </div>
        <label class="vui-check"><input class="vui-checkbox" type="checkbox" name="nhuan"${death.leap ? ' checked' : ''}> <span>Mất vào tháng nhuận</span></label>
        <div class="vui-hint" id="${id}-hint">Ngày ghi trong gia phả hoặc trên bia mộ, không phải ngày dương.</div>
      </fieldset>
      <div><button class="vui-btn" data-variant="primary" type="submit">Xem ngày giỗ</button></div>
    </form>
    <div role="status" style="display:grid;gap:var(--vui-space-4)">
      <dl class="vui-stats" data-orientation="vertical">
        <div class="vui-stat">
          <dt class="vui-stat-label">Giỗ ${name} sắp tới</dt>
          <dd class="vui-stat-value">${vi(next.date)}</dd>
          <dd class="vui-stat-desc">${isToday ? 'Hôm nay' : weekday(next.date)}, ngày ${lunarText(next)}${isToday ? '' : next.date.year === from.year ? ', trong năm nay' : ', sang năm dương lịch'}</dd>
        </div>
        <div class="vui-stat">
          <dt class="vui-stat-label">Lần sau đó</dt>
          <dd class="vui-stat-value">${vi(after.date)}</dd>
          <dd class="vui-stat-desc">${weekday(after.date)}, ngày ${lunarText(after)}</dd>
        </div>
      </dl>${notes}
    </div>${countdown ? `\n    ${timer}` : ''}
  </div>
</article>`
}

/** Mùng 10 tháng Ba, counted from the day of the build. */
export const anniversaryCard = anniversaryCardMarkup({ month: 3, day: 10 }, today)
/** Died on the 30th: the third month of Đinh Mùi (2027) has 29 days. */
export const anniversaryShort = anniversaryCardMarkup({ month: 3, day: 30 }, { year: 2027, month: 1, day: 1 }, { id: 'gio-thieu', countdown: false })
/** Died in a leap fifth month; Mậu Thân (2028) has the fifth month twice. */
export const anniversaryLeap = anniversaryCardMarkup({ month: 5, day: 12, leap: true }, { year: 2028, month: 2, day: 1 }, { id: 'gio-nhuan', countdown: false })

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
export function lunarConverterMarkup(lunar: LunarDate, id = 'doi-ngay') {
  const check = solarOfLunar(lunar)
  const options = (count: number, chosen: number, text: (n: number) => string | number) =>
    Array.from({ length: count }, (_, i) => `<option value="${i + 1}"${i + 1 === chosen ? ' selected' : ''}>${text(i + 1)}</option>`).join('')
  const result = check.date
    ? `
      <dl class="vui-stats" data-orientation="vertical">
        <div class="vui-stat">
          <dt class="vui-stat-label">Dương lịch</dt>
          <dd class="vui-stat-value">${vi(check.date)}</dd>
          <dd class="vui-stat-desc">${weekday(check.date)}</dd>
        </div>
        <div class="vui-stat">
          <dt class="vui-stat-label">Âm lịch</dt>
          <dd class="vui-stat-value">${lunar.day} tháng ${lunarMonthName(lunar.month)}${lunar.leap ? ' nhuận' : ''}</dd>
          <dd class="vui-stat-desc">Năm ${lunarYearName(lunar.year)} (${lunar.year}), năm con ${zodiac(lunar.year).animal.toLowerCase()}</dd>
        </div>
      </dl>
    `
    : ''
  return `<article class="vui-card" style="width:100%;max-width:30rem;margin-inline:auto">
  <div class="vui-card-body" style="display:grid;gap:var(--vui-space-4)">
    <div style="display:flex;align-items:center;gap:var(--vui-space-3)">
      <span class="vui-zodiac" data-animal="${ZODIAC_KEYS[(((lunar.year + 8) % 12) + 12) % 12]}" data-size="lg" aria-hidden="true"></span>
      <div style="display:grid;gap:var(--vui-space-1);min-width:0">
        <h2 class="vui-card-title">Đổi ngày dương, ngày âm</h2>
        <p class="vui-card-text">Nhập một bên rồi bấm nút của bên ấy. Lịch âm tính theo giờ Việt Nam.</p>
      </div>
    </div>
    <form method="get" style="display:grid;gap:var(--vui-space-4)">
      <div style="display:flex;flex-wrap:wrap;align-items:end;gap:var(--vui-space-3)">
        <div class="vui-field" style="flex:1 1 12rem">
          <label class="vui-label" for="${id}-duong">Ngày dương lịch</label>
          <input class="vui-input" type="date" id="${id}-duong" name="duong" value="${check.date ? iso(check.date) : ''}" min="1900-01-31" max="2101-01-28">
        </div>
        <button class="vui-btn" type="submit" name="chieu" value="am">Đổi sang âm</button>
      </div>
      <fieldset class="vui-fieldset"${check.error ? ` data-invalid aria-describedby="${id}-loi"` : ''}>
        <legend class="vui-legend">Ngày âm lịch</legend>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(6rem,1fr));gap:var(--vui-space-3)">
          <div class="vui-field">
            <label class="vui-label" for="${id}-ngay">Ngày</label>
            <div class="vui-select-wrap"><select class="vui-select" id="${id}-ngay" name="ngay">${options(30, lunar.day, (n) => n)}</select></div>
          </div>
          <div class="vui-field">
            <label class="vui-label" for="${id}-thang">Tháng</label>
            <div class="vui-select-wrap"><select class="vui-select" id="${id}-thang" name="thang">${options(12, lunar.month, lunarMonthName)}</select></div>
          </div>
          <div class="vui-field">
            <label class="vui-label" for="${id}-nam">Năm</label>
            <input class="vui-input" type="number" inputmode="numeric" id="${id}-nam" name="nam" value="${lunar.year}" min="1900" max="2100">
          </div>
        </div>
        <label class="vui-check"><input class="vui-checkbox" type="checkbox" name="nhuan"${lunar.leap ? ' checked' : ''}> <span>Tháng nhuận</span></label>${
          check.error ? `\n        <div class="vui-hint" id="${id}-loi" role="alert">${check.error}</div>` : ''
        }
      </fieldset>
      <div><button class="vui-btn" type="submit" name="chieu" value="duong">Đổi sang dương</button></div>
    </form>
    <div role="status">${result}</div>
  </div>
</article>`
}

/** Tết Đinh Mùi: mùng 1 tháng Giêng is 06/02/2027. */
export const lunarConverter = lunarConverterMarkup({ year: 2027, month: 1, day: 1, leap: false })
/** The third month of Đinh Mùi (2027) has 29 days: there is no 30th to convert. */
export const lunarConverterShort = lunarConverterMarkup({ year: 2027, month: 3, day: 30, leap: false }, 'doi-thieu')
/** Bính Ngọ (2026) has no leap month at all. */
export const lunarConverterLeap = lunarConverterMarkup({ year: 2026, month: 5, day: 1, leap: true }, 'doi-nhuan')
