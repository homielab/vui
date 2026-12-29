// The line under the home page's title: today's lunar date and the days left until Tết.
import { fromLunar, julianDay, toLunar, type SolarDate } from '../../registry/vui/lib/lunar'

const MONTHS = ['Giêng', 'Hai', 'Ba', 'Tư', 'Năm', 'Sáu', 'Bảy', 'Tám', 'Chín', 'Mười', 'Mười Một', 'Chạp']

export function lunarToday(today: SolarDate, lang: 'vi' | 'en') {
  const { year, month, day, leap } = toLunar(today)
  const left = julianDay(fromLunar({ year: year + 1, month: 1, day: 1, leap: false })!) - julianDay(today)
  if (lang === 'en') {
    const date = `Today is day ${day} of ${leap ? 'leap ' : ''}lunar month ${month}`
    return month === 1 && day <= 3 ? `${date}. Happy Tết!` : `${date}, ${left} ${left === 1 ? 'day' : 'days'} until Tết.`
  }
  const name = day === 15 ? 'rằm' : day <= 10 ? `mùng ${day}` : String(day)
  if (month === 1 && day <= 3) return `Hôm nay là mùng ${day} Tết. Chúc mừng năm mới!`
  return `Hôm nay là ${name} tháng ${MONTHS[month - 1]}${leap ? ' nhuận' : ''}, còn ${left} ngày nữa tới Tết.`
}
