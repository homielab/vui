// The charts on the docs pages as plain SVG: the React components rendered to markup at build
// time, so the copied markup and the components never drift apart.
import type { ReactElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'

import { VuiProvider, type VuiLocale } from '../../registry/vui/lib/locale'
import { BarChart } from '../../registry/vui/ui/bar-chart'
import { DonutChart } from '../../registry/vui/ui/donut-chart'
import { LineChart } from '../../registry/vui/ui/line-chart'
import { Sparkline } from '../../registry/vui/ui/sparkline'

/** Markup with a readable id, and tooltips on one line: the printed copy is re-indented. */
function markup(id: string, locale: VuiLocale, chart: ReactElement) {
  const html = renderToStaticMarkup(<VuiProvider locale={locale}>{chart}</VuiProvider>)
  const made = html.match(/aria-labelledby="([^" ]+)"/)?.[1]
  return (made ? html.replaceAll(made, id) : html).replace(/<title>[^<]*<\/title>/g, (title) => title.replaceAll('\n', ' · '))
}

const pick = (locale: VuiLocale, vi: string, en: string) => (locale === 'en' ? en : vi)

const views = (locale: VuiLocale) =>
  markup(
    'views',
    locale,
    <BarChart
      width={340}
      title={pick(locale, 'Lượt xem gia phả theo quý, năm 2024', 'Family book views per quarter, 2024')}
      labelHeading={pick(locale, 'Quý', 'Quarter')}
      labels={['Q1', 'Q2', 'Q3', 'Q4']}
      series={[
        { name: pick(locale, 'Chi trưởng', 'Eldest branch'), values: [120, 150, 90, 210] },
        { name: pick(locale, 'Chi thứ', 'Second branch'), values: [80, 110, 70, 160] },
        { name: pick(locale, 'Chi út', 'Youngest branch'), values: [40, 60, 55, 130] }
      ]}
    />
  )

const hamlets = (locale: VuiLocale) =>
  markup(
    'hamlets',
    locale,
    <BarChart
      width={340}
      orientation='horizontal'
      showValues
      format={(value) => pick(locale, `${value} tr`, `${value}M`)}
      title={pick(locale, 'Đóng góp sửa đình theo xóm (triệu ₫)', 'Gifts for the communal house, by hamlet (million ₫)')}
      labelHeading={pick(locale, 'Xóm', 'Hamlet')}
      labels={['Xóm Giếng Nước', 'Xóm Đường Thượng', 'Xóm Nghề', 'Xóm Bãi ngoài đê']}
      series={[{ name: pick(locale, 'Đóng góp', 'Gifts'), values: [62, 48, 35, 21] }]}
    />
  )

const traffic = (locale: VuiLocale) =>
  markup(
    'traffic',
    locale,
    <BarChart
      width={340}
      stacked
      showValues
      title={pick(locale, 'Khách dự hội làng theo ngày', 'Visitors to the village festival, by day')}
      labelHeading={pick(locale, 'Ngày', 'Day')}
      labels={[pick(locale, 'Mồng 8', '8th'), pick(locale, 'Mồng 9', '9th'), pick(locale, 'Mồng 10', '10th'), pick(locale, 'Mồng 11', '11th')]}
      series={[
        { name: pick(locale, 'Người làng', 'Villagers'), values: [320, 410, 560, 280] },
        { name: pick(locale, 'Làng bên', 'Next villages'), values: [90, 180, 340, 120] },
        { name: pick(locale, 'Khách xa', 'From afar'), values: [40, 110, 260, 70] }
      ]}
    />
  )

const temperatures = (locale: VuiLocale) =>
  markup(
    'temperatures',
    locale,
    <LineChart
      width={340}
      title={pick(locale, 'Nhiệt độ trung bình theo tháng (°C)', 'Average temperature by month (°C)')}
      summary={pick(locale, 'Trung bình khí hậu nhiều năm, làm tròn, để minh hoạ.', 'Long-term climate averages, rounded, for illustration.')}
      labelHeading={pick(locale, 'Tháng', 'Month')}
      labels={Array.from({ length: 12 }, (_, i) => pick(locale, `T${i + 1}`, `M${i + 1}`))}
      series={[
        { name: 'Hà Nội', values: [16.4, 17, 20.2, 23.7, 27.3, 28.8, 29.3, 28.6, 27.5, 24.9, 21.5, 18.2] },
        { name: 'Huế', values: [20, 20.9, 23.1, 26, 28.3, 29.3, 29.4, 28.9, 27.1, 25.1, 23.1, 20.8] },
        { name: pick(locale, 'TP.HCM', 'HCMC'), values: [26, 26.8, 28, 29.2, 28.8, 27.8, 27.5, 27.4, 27.2, 27, 26.7, 25.7] }
      ]}
    />
  )

const visitors = (locale: VuiLocale) =>
  markup(
    'visitors',
    locale,
    <LineChart
      width={340}
      area
      title={pick(locale, 'Khách thăm đình theo tuần', 'Visitors to the communal house per week')}
      labelHeading={pick(locale, 'Tuần', 'Week')}
      labels={Array.from({ length: 8 }, (_, i) => pick(locale, `Tuần ${i + 1}`, `Week ${i + 1}`))}
      series={[{ name: pick(locale, 'Khách', 'Visitors'), values: [180, 220, 210, 340, 520, 460, null, 390] }]}
    />
  )

const feast = (locale: VuiLocale) =>
  markup(
    'feast',
    locale,
    <DonutChart
      title={pick(locale, 'Chi phí giỗ tổ năm 2024', 'Cost of the 2024 founder’s day')}
      labelHeading={pick(locale, 'Khoản', 'Item')}
      format='vnd'
      centerValue={pick(locale, '24,6 tr', '24.6M')}
      centerLabel={pick(locale, 'đồng', 'đồng')}
      items={[
        { name: pick(locale, 'Lễ vật', 'Offerings'), value: 9_800_000 },
        { name: pick(locale, 'Cỗ', 'Feast'), value: 8_600_000 },
        { name: pick(locale, 'Hương hoa', 'Incense and flowers'), value: 2_500_000 },
        { name: pick(locale, 'Khác', 'Other'), value: 3_700_000, color: 8 }
      ]}
    />
  )

const weeks: [string, string, number[]][] = [
  ['Lịch âm', 'Lunar calendar', [31, 34, 30, 38, 42, 47, 55, 61]],
  ['Gia phả', 'Family book', [44, 41, 43, 39, 40, 36, 37, 33]],
  ['Bảng công đức', 'Merit board', [12, 12, 15, 11, 24, 13, 14, 13]]
]
const pages = (locale: VuiLocale) => `<div class="vui-table-wrap"><table class="vui-table">
  <thead><tr><th scope="col">${pick(locale, 'Trang', 'Page')}</th><th scope="col">${pick(locale, '8 tuần qua', 'Last 8 weeks')}</th><th scope="col" data-align="end">${pick(locale, 'Tuần này', 'This week')}</th></tr></thead>
  <tbody>
${weeks
  .map(([vi, en, values]) => {
    const line = markup('', locale, <Sparkline label={pick(locale, 'Lượt xem', 'Views')} values={values} />)
    return `    <tr><th scope="row">${pick(locale, vi, en)}</th><td>${line}</td><td data-align="end">${values.at(-1)}</td></tr>`
  })
  .join('\n')}
  </tbody>
</table></div>`

export const viewsChart = views('vi')
export const viewsChartEn = views('en')
export const hamletsChart = hamlets('vi')
export const hamletsChartEn = hamlets('en')
export const trafficChart = traffic('vi')
export const trafficChartEn = traffic('en')
export const temperaturesChart = temperatures('vi')
export const temperaturesChartEn = temperatures('en')
export const visitorsChart = visitors('vi')
export const visitorsChartEn = visitors('en')
export const feastChart = feast('vi')
export const feastChartEn = feast('en')
export const pagesSparkline = pages('vi')
export const pagesSparklineEn = pages('en')
/** The chart of the Dashboard screen (app-screens-example.mjs). */
export const fundsChart = markup(
  'db-chart',
  'vi',
  <BarChart
    width={680}
    height={220}
    format='vnd'
    title='Thu chi 6 tháng qua'
    labelHeading='Tháng'
    labels={['Tháng 7', 'Tháng 8', 'Tháng 9', 'Tháng 10', 'Tháng 11', 'Tháng 12']}
    series={[
      { name: 'Thu', values: [9_400_000, 12_100_000, 7_800_000, 10_500_000, 16_300_000, 18_200_000] },
      { name: 'Chi', values: [5_200_000, 8_700_000, 4_100_000, 13_600_000, 7_900_000, 6_500_000] }
    ]}
  />
)
