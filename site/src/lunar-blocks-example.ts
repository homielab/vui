// Plain-HTML versions of the lunar calendar blocks, shared by the vi and en docs pages.
// A server or a template fills in the result with the functions of lunar.ts; here the
// build does. Sample content is Vietnamese, as in the React blocks.
import { fromLunar, lunarMonthName, lunarYearName, lunarYearOf, toLunar, tuoiMu, zodiac, type SolarDate } from '../../registry/vui/lib/lunar.ts'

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
/** 20 January 1990: a week before Tết Canh Ngọ, so still the year Kỷ Tỵ. */
export const ageCard = ageCardMarkup({ year: 1990, month: 1, day: 20 }, { year: now.getFullYear(), month: now.getMonth() + 1, day: now.getDate() })
