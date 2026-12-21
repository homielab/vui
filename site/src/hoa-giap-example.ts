// The plain HTML of the Hoa giáp page: sixty cells are written by a loop, as a server would.
import { lunarYearName } from '../../registry/vui/lib/lunar.ts'

const years = (start: number) => Array.from({ length: 60 }, (_, index) => start + index)
const name = (year: number) => lunarYearName(year).split(' ').map((word) => `<span>${word}</span>`).join(' ')

/** The sixty names alone, the name of 2026 marked. */
export const picture = `<ol class="vui-hoa-giap" aria-label="Sáu mươi tên năm của một vòng hoa giáp">
${years(1984).map((year) => `  <li class="vui-hoa-giap-year"${year === 2026 ? ' aria-current="true"' : ''}>${name(year)}</li>`).join('\n')}
</ol>`

/** A year picker without a script: native radios; the two buttons ask the server for another cycle. */
export const picker = `<form>
  <fieldset class="vui-fieldset">
    <legend class="vui-legend" id="nam-sinh-ten">Năm sinh của cụ</legend>
    <div class="vui-hoa-giap-header">
      <button class="vui-btn" data-variant="quiet" data-size="sm" data-icon type="submit" name="hoi" value="1864" aria-label="60 năm trước"><span aria-hidden="true">‹</span></button>
      <div class="vui-hoa-giap-range" id="nam-sinh-hoi">1924 – 1983</div>
      <button class="vui-btn" data-variant="quiet" data-size="sm" data-icon type="submit" name="hoi" value="1984" aria-label="60 năm sau"><span aria-hidden="true">›</span></button>
    </div>
    <div class="vui-hoa-giap" role="radiogroup" aria-labelledby="nam-sinh-ten nam-sinh-hoi">
${years(1924).map((year) => `      <label class="vui-hoa-giap-year"><input type="radio" name="nam" value="${year}"${year === 1938 ? ' checked' : ''}>${name(year)} <small>${year}</small></label>`).join('\n')}
    </div>
  </fieldset>
</form>`
