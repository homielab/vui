// Builds the plain-HTML month grid shown on the Calendar docs pages, with the same
// markup the React Calendar renders, so the example stays true without typing 28 cells.
import { holidays as vietnamHolidays, lunarMonthName, lunarYearName, toLunar } from '../../registry/vui/lib/lunar.ts'

interface Options {
  id: string
  year: number
  /** 1–12 */
  month: number
  locale: 'vi' | 'en'
  lunar?: boolean
  selected?: number
  disabled?: number[]
  /** Mark Vietnam's holidays and list them under the grid. */
  holidays?: boolean
}

export function calendarMarkup({ id, year, month, locale, lunar = false, selected, disabled = [], holidays = false }: Options) {
  const vi = locale === 'vi'
  const first = new Date(year, month - 1, 1)
  const days = new Date(year, month, 0).getDate()
  const lead = (first.getDay() + 6) % 7
  const full = new Intl.DateTimeFormat(locale, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
  const title = new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric' }).format(first)
  const lunarOf = (day: number) => toLunar({ year, month, day })
  const monthWords = (l: ReturnType<typeof toLunar>) =>
    vi ? `tháng ${lunarMonthName(l.month)}${l.leap ? ' nhuận' : ''}` : `${l.leap ? 'leap ' : ''}month ${l.month}`

  const marked = new Map<number, string>()
  if (holidays) for (const h of vietnamHolidays(year)) if (h.date.month === month) marked.set(h.date.day, vi ? h.name : h.en)

  let subtitle = ''
  if (lunar) {
    const a = lunarOf(1)
    const b = lunarOf(days)
    const text =
      a.year === b.year
        ? `${vi ? '' : 'Lunar '}${monthWords(a)} – ${monthWords(b)}, ${lunarYearName(a.year)}`
        : `${vi ? '' : 'Lunar '}${monthWords(a)} ${lunarYearName(a.year)} – ${monthWords(b)} ${lunarYearName(b.year)}`
    subtitle = `<span class="vui-calendar-subtitle">${text[0].toUpperCase() + text.slice(1)}</span>`
  }

  const heads = Array.from({ length: 7 }, (_, i) => new Date(2024, 0, 1 + i))
    .map((d) => {
      const long = new Intl.DateTimeFormat(locale, { weekday: 'long' }).format(d)
      const short = new Intl.DateTimeFormat(locale, { weekday: vi ? 'narrow' : 'short' }).format(d)
      return `<th scope="col" abbr="${long}">${short}</th>`
    })
    .join('')

  const cells: string[] = Array.from({ length: lead }, () => '<td></td>')
  const focus = selected ?? 1
  for (let day = 1; day <= days; day++) {
    const l = lunar ? lunarOf(day) : null
    const label = [full.format(new Date(year, month - 1, day))]
    const holiday = marked.get(day)
    if (holiday) label.push(holiday)
    if (l) label.push(vi ? `âm lịch ${l.day <= 10 ? 'mùng ' : ''}${l.day} ${monthWords(l)}` : `lunar day ${l.day}, ${monthWords(l)}`)
    const mark = l && (l.day === 1 || l.day === 15) ? ` data-lunar-day="${l.day}"` : ''
    const off = (disabled.includes(day) ? ' aria-disabled="true"' : '') + (holiday ? ' data-holiday' : '')
    const small = l ? `<span class="vui-calendar-lunar" aria-hidden="true">${l.day === 1 ? `1/${l.month}${l.leap ? (vi ? 'N' : 'L') : ''}` : l.day}</span>` : ''
    cells.push(
      `<td aria-selected="${day === selected}"><button class="vui-calendar-day" type="button" tabindex="${day === focus ? 0 : -1}" aria-label="${label.join(', ')}"${mark}${off}>${day}${small}</button></td>`
    )
  }
  while (cells.length % 7) cells.push('<td></td>')
  const rows = Array.from({ length: cells.length / 7 }, (_, i) => `<tr>${cells.slice(i * 7, i * 7 + 7).join('')}</tr>`).join('\n      ')

  const dayMonth = new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'numeric' })
  const list = marked.size
    ? `\n  <ul class="vui-calendar-holidays" aria-label="${vi ? 'Ngày lễ trong tháng' : 'Holidays this month'}">\n${[...marked]
        .map(([day, name]) => `    <li><span class="vui-calendar-holiday-date">${dayMonth.format(new Date(year, month - 1, day))}</span> ${name}</li>`)
        .join('\n')}\n  </ul>`
    : ''
  const html = (body: string) => `<div class="vui-calendar"${lunar ? ' data-lunar' : ''}>
  <div class="vui-calendar-header">
    <div class="vui-calendar-title" id="${id}-title">${title[0].toUpperCase() + title.slice(1)}${subtitle}</div>
  </div>
  <table class="vui-calendar-grid" role="grid" aria-labelledby="${id}-title">
    <thead><tr>${heads}</tr></thead>
    <tbody>
      ${body}
    </tbody>
  </table>${list}
</div>`
  const rest = vi ? 'các tuần còn lại như trên' : 'the other weeks the same way'
  // The printed copy keeps the first week that has days, so it reads at a glance.
  const firstRow = rows.split('\n      ')[0]
  return { code: html(rows), shown: html(`${firstRow}\n      <!-- ${rest} -->`) }
}

/** Keyboard (arrows, Home / End) and picking for the plain-HTML grid of one month. */
export const calendarScript = `for (const grid of document.querySelectorAll('.vui-calendar-grid')) {
  const days = [...grid.querySelectorAll('.vui-calendar-day')]
  grid.addEventListener('keydown', (event) => {
    const i = days.indexOf(document.activeElement)
    if (i < 0) return
    const rtl = getComputedStyle(grid).direction === 'rtl'
    const col = days[i].parentElement.cellIndex
    const step = { ArrowRight: rtl ? -1 : 1, ArrowLeft: rtl ? 1 : -1, ArrowDown: 7, ArrowUp: -7, Home: -col, End: 6 - col }[event.key]
    if (step === undefined) return
    event.preventDefault()
    const next = days[Math.max(0, Math.min(days.length - 1, i + step))]
    days[i].tabIndex = -1
    next.tabIndex = 0
    next.focus()
  })
  grid.addEventListener('click', (event) => {
    const day = event.target.closest('.vui-calendar-day')
    if (!day) return
    for (const d of days) d.tabIndex = -1
    day.tabIndex = 0
    if (day.getAttribute('aria-disabled') === 'true') return
    for (const d of days) d.parentElement.setAttribute('aria-selected', 'false')
    day.parentElement.setAttribute('aria-selected', 'true')
  })
}`
