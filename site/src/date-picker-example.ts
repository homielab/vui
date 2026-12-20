// The plain-HTML date picker shown on the Date picker docs pages: the frame, a native popover
// and one month from calendar-example.ts, with the short script that joins them.
import { calendarMarkup, calendarScript } from './calendar-example.ts'

interface Options {
  id: string
  label: string
  hint: string
  locale: 'vi' | 'en'
  year: number
  /** 1–12 */
  month: number
  /** The chosen day of that month. */
  day: number
  lunar?: boolean
}

const two = (n: number) => String(n).padStart(2, '0')

export function datePickerMarkup({ id, label, hint, locale, year, month, day, lunar = false }: Options) {
  const vi = locale === 'vi'
  const calendar = calendarMarkup({ id: `${id}-lich`, year, month, locale, lunar, selected: day })
  const html = (grid: string) => `<div class="vui-field">
  <label class="vui-label" for="${id}">${label}</label>
  <div class="vui-date-picker">
    <input class="vui-date-picker-input" id="${id}" inputmode="numeric" autocomplete="off" placeholder="dd/mm/yyyy" value="${two(day)}/${two(month)}/${year}" aria-describedby="${id}-hint">
    <button class="vui-date-picker-trigger" type="button" aria-label="${vi ? 'Mở lịch' : 'Open the calendar'}" popovertarget="${id}-popup">
      <span class="vui-date-picker-icon" aria-hidden="true"></span>
    </button>
  </div>
  <input type="hidden" name="${id}" value="${year}-${two(month)}-${two(day)}">
  <div class="vui-hint" id="${id}-hint">${hint}</div>
</div>
<div class="vui-popover vui-date-picker-popup" id="${id}-popup" popover aria-label="${vi ? 'Chọn ngày' : 'Choose a date'}" data-month="${year}-${two(month)}">
${grid}
</div>`
  return { code: html(calendar.code), shown: html(calendar.shown) }
}

/** Picking from the popover, typing dd/mm/yyyy, and focus back on the field; after the Calendar's own script. */
export const datePickerScript = `${calendarScript}

for (const picker of document.querySelectorAll('.vui-date-picker')) {
  const trigger = picker.querySelector('[popovertarget]')
  if (!trigger) continue
  const input = picker.querySelector('.vui-date-picker-input')
  const hidden = picker.parentElement.querySelector('input[type="hidden"]')
  const popup = document.getElementById(trigger.getAttribute('popovertarget'))
  const two = (n) => String(n).padStart(2, '0')
  const set = (iso, ok) => {
    hidden.value = iso
    input.setCustomValidity(ok ? '' : 'dd/mm/yyyy')
    if (ok) input.removeAttribute('aria-invalid')
    else input.setAttribute('aria-invalid', 'true')
  }
  popup.addEventListener('toggle', (event) => {
    if (event.newState === 'open') popup.querySelector('[tabindex="0"]').focus()
    // Esc hands focus to the button: pass it on to the field
    else if (document.activeElement === trigger) input.focus()
  })
  popup.addEventListener('click', (event) => {
    const day = event.target.closest('.vui-calendar-day')
    if (!day || day.getAttribute('aria-disabled') === 'true') return
    const number = two(day.firstChild.textContent.trim())
    const [year, month] = popup.dataset.month.split('-')
    input.value = [number, month, year].join('/')
    set([year, month, number].join('-'), true)
    popup.hidePopover()
    input.focus()
  })
  input.addEventListener('change', () => {
    const typed = input.value.trim()
    const [d, m, y] = typed.split(/\\D+/).map(Number)
    const date = new Date(y, m - 1, d)
    const real = y > 999 && date.getMonth() === m - 1 && date.getDate() === d
    set(real ? [y, two(m), two(d)].join('-') : '', real || typed === '')
  })
}`
