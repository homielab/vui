'use client'

import { useState, useSyncExternalStore, type ComponentProps } from 'react'

import { useVuiLocale } from '@/registry/vui/lib/locale'
import { fromLunar, lunarMonthName, lunarYearName, lunarYearOf, toLunar, tuoiMu, zodiac, type SolarDate } from '@/registry/vui/lib/lunar'
import { ageCardText, dateText } from '@/registry/vui/lib/messages'
import { cx } from '@/registry/vui/lib/vui'
import { Alert } from '@/registry/vui/ui/alert'
import { DatePicker } from '@/registry/vui/ui/date-picker'
import { Seal } from '@/registry/vui/ui/seal'
import { Stat, Stats } from '@/registry/vui/ui/stat'

const solar = (date: Date): SolarDate => ({ year: date.getFullYear(), month: date.getMonth() + 1, day: date.getDate() })

const subscribe = () => () => {}

export interface AgeCardProps extends Omit<ComponentProps<'article'>, 'title' | 'defaultValue'> {
  /** Default 'Tuổi theo âm lịch' ('Age by the lunar calendar' in English). */
  title?: string
  /** A line under the title. */
  description?: string
  /** The birthday shown first, on the solar calendar; null starts empty. */
  defaultValue?: Date | null
  /** The day tuổi mụ is counted on; the visitor's today by default. */
  today?: Date
  /** null when the field is emptied. */
  onValueChange?: (birth: Date | null) => void
  headingLevel?: 2 | 3 | 4 | 5 | 6
}

/**
 * A card that reads a solar birthday the lunar way: the lunar date, the can chi year, the con giáp
 * and tuổi mụ. A birthday before Tết belongs to the lunar year before, and the card says why.
 */
export function AgeCard({
  title,
  description,
  defaultValue = new Date(1990, 0, 20),
  today,
  onValueChange,
  headingLevel = 2,
  className,
  style,
  ...props
}: AgeCardProps) {
  const Heading = `h${headingLevel}` as const
  const locale = useVuiLocale() ?? 'vi'
  const words = ageCardText[locale]
  const { date } = dateText[locale]
  const [birth, setBirth] = useState<Date | null>(defaultValue)
  // The visitor's day is known in the browser only: a server would print its own
  const inBrowser = useSyncExternalStore(subscribe, () => true, () => false)
  const now = today ?? (inBrowser ? new Date() : null)

  const lunar = birth && toLunar(solar(birth))
  const yearName = lunar && lunarYearName(lunar.year)
  const animal = lunar && zodiac(lunar.year)
  // Tết of the solar year of birth: born before it, the lunar year is still the one before
  const tet = birth && fromLunar({ year: birth.getFullYear(), month: 1, day: 1, leap: false })
  const tetText = tet ? date(new Date(tet.year, tet.month - 1, tet.day)) : ''
  const beforeTet = birth && lunar && lunar.year < birth.getFullYear()

  return (
    <article className={cx('vui-card', className)} style={{ inlineSize: '100%', maxInlineSize: '30rem', marginInline: 'auto', ...style }} {...props}>
      <div className='vui-card-body' style={{ display: 'grid', gap: 'var(--vui-space-4)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--vui-space-3)' }}>
          {/* The card's one accent: the can chi year as the seal on a family book */}
          <Seal size='lg' decorative>
            {yearName ? yearName.split(' ') : ['Can', 'Chi']}
          </Seal>
          <div style={{ display: 'grid', gap: 'var(--vui-space-1)', minInlineSize: 0 }}>
            <Heading className='vui-card-title'>{title ?? words.title}</Heading>
            <p className='vui-card-text'>{description ?? words.description}</p>
          </div>
        </div>
        <DatePicker
          label={words.birthday}
          name='ngay-sinh'
          hint={words.hint}
          lunar
          defaultValue={defaultValue}
          max={now ?? undefined}
          onValueChange={(value: Date | null) => {
            setBirth(value)
            onValueChange?.(value)
          }}
        />
        {/* Read out whole each time the birthday changes */}
        <div role='status' style={{ display: 'grid', gap: 'var(--vui-space-4)' }}>
          {birth && lunar && yearName && animal ? (
            <>
              <Stats orientation='vertical'>
                <Stat
                  label={words.lunarBirthday}
                  value={words.lunarDay(lunar.day, lunarMonthName(lunar.month, locale), lunar.leap)}
                  description={words.lunarYear(yearName, lunar.year)}
                />
                <Stat label={words.animal} value={locale === 'en' ? animal.en : animal.animal} description={words.animalYear(animal.chi)} />
                {now && (
                  <Stat
                    label={words.age}
                    value={words.years(tuoiMu(solar(birth), solar(now)))}
                    description={words.ageRule(lunarYearName(lunarYearOf(solar(now))))}
                  />
                )}
              </Stats>
              {beforeTet && tet ? (
                <Alert title={words.whyTitle(yearName, lunarYearName(birth.getFullYear()))} toneLabel={null}>
                  {words.why({
                    name: yearName,
                    year: lunar.year,
                    chi: animal.chi,
                    solarName: lunarYearName(birth.getFullYear()),
                    solarChi: zodiac(birth.getFullYear()).chi,
                    tet: tetText,
                    birth: date(birth)
                  })}
                </Alert>
              ) : (
                <p className='vui-card-text'>{words.afterTet(yearName, tetText, lunar.year)}</p>
              )}
            </>
          ) : (
            <p className='vui-card-text'>{words.empty}</p>
          )}
        </div>
      </div>
    </article>
  )
}
