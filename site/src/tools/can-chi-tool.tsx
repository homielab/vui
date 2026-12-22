// Tool page "can chi, con giáp and tuổi mụ of a year": HoaGiapPicker for the year, AgeCard for the exact day.
import { useState, useSyncExternalStore } from 'react'

import { AgeCard } from '../../../registry/vui/blocks/age-card'
import { VuiProvider } from '../../../registry/vui/lib/locale'
import { lunarYearName, lunarYearOf, zodiac } from '../../../registry/vui/lib/lunar'
import { HoaGiapPicker } from '../../../registry/vui/ui/hoa-giap'
import { ZodiacIcon } from '../../../registry/vui/ui/zodiac'

const TEXT = {
  vi: {
    legend: 'Năm âm lịch',
    year: 'Năm can chi',
    animal: 'Con giáp',
    age: 'Tuổi mụ năm nay',
    notBorn: 'Chưa tới năm này',
    ageOf: (n: number) => `${n} tuổi`,
    animalOf: (chi: string, vi: string) => `${chi} (con ${vi.toLowerCase()})`,
    cardTitle: 'Tính theo ngày sinh',
    cardDescription: 'Sinh tháng 1 hay tháng 2 dương lịch thì có thể thuộc năm âm lịch trước. Nhập ngày sinh dương lịch để biết chắc.'
  },
  en: {
    legend: 'Lunar year',
    year: 'Can chi name',
    animal: 'Zodiac animal',
    age: 'Traditional age this year',
    notBorn: 'This year has not come yet',
    ageOf: (n: number) => `${n}`,
    animalOf: (chi: string, _vi: string, en: string) => `${chi} (${en})`,
    cardTitle: 'From the exact birthday',
    cardDescription: 'A birthday in January or February may belong to the lunar year before. Enter the solar birthday to be sure.'
  }
}

const subscribe = () => () => {}

export default function CanChiTool({ lang = 'vi' }: { lang?: 'vi' | 'en' }) {
  const t = TEXT[lang]
  const [year, setYear] = useState(1990)
  // The visitor's year is known in the browser only
  const inBrowser = useSyncExternalStore(subscribe, () => true, () => false)
  const now = new Date()
  const thisYear = inBrowser ? lunarYearOf({ year: now.getFullYear(), month: now.getMonth() + 1, day: now.getDate() }) : undefined
  const { chi, animal, en } = zodiac(year)
  return (
    <VuiProvider locale={lang}>
      <div className='vui-tool-body'>
        <HoaGiapPicker legend={t.legend} name='nam' value={year} onValueChange={setYear} min={1900} max={2100} today={thisYear} />
        <dl className='vui-tool-facts' aria-live='polite'>
          <div>
            <dt>{t.year}</dt>
            <dd lang='vi'>
              <ZodiacIcon year={year} decorative /> {lunarYearName(year)} ({year})
            </dd>
          </div>
          <div>
            <dt>{t.animal}</dt>
            <dd>{t.animalOf(chi, animal, en)}</dd>
          </div>
          {thisYear !== undefined && (
            <div>
              <dt>{t.age}</dt>
              <dd>{year > thisYear ? t.notBorn : t.ageOf(thisYear - year + 1)}</dd>
            </div>
          )}
        </dl>
        <AgeCard title={t.cardTitle} description={t.cardDescription} defaultValue={null} headingLevel={3} />
      </div>
    </VuiProvider>
  )
}
