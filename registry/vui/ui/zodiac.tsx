import type { ComponentProps } from 'react'

import { lunarYearName, lunarYearOf, zodiac, type SolarDate } from '@/registry/vui/lib/lunar'
import { LocaleNamed } from '@/registry/vui/lib/locale'
import { cx } from '@/registry/vui/lib/vui'

/** The twelve con giáp in order, from Tý (chuột) to Hợi (lợn): the values of `data-animal`. */
export const ZODIAC_ANIMALS = ['chuot', 'trau', 'ho', 'meo', 'rong', 'ran', 'ngua', 'de', 'khi', 'ga', 'cho', 'lon'] as const
export type ZodiacAnimal = (typeof ZODIAC_ANIMALS)[number]

// 2020 is a Tý year, so the twelve years from it name the animals in order
const TABLE = ZODIAC_ANIMALS.map((key, i) => ({ key, ...zodiac(2020 + i) }))

export interface ZodiacIconProps extends Omit<ComponentProps<'span'>, 'children'> {
  /** The lunar year whose animal to show: 1990 → Ngọ. For a date, pass `lunarYearOf(date)`. */
  year?: number
  /** Or the animal itself. */
  animal?: ZodiacAnimal
  /** `sm` is 1em, the default 1.25em, `lg` 3rem. */
  size?: 'sm' | 'lg'
  /** The accessible name; by default the branch and the animal, "Ngọ (Ngựa)" ("Ngọ (Horse)" in English). */
  label?: string
  /** The words beside it already name the animal: hide it from screen readers. */
  decorative?: boolean
}

/**
 * One of the twelve con giáp as a one-colour glyph in the text colour.
 * Vietnam's twelve: Sửu is the buffalo, Mão the cat, Mùi the goat.
 */
export function ZodiacIcon({ year, animal, size, label, decorative, className, ...props }: ZodiacIconProps) {
  const chi = year === undefined ? undefined : zodiac(year).chi
  const entry = TABLE.find((item) => (chi ? item.chi === chi : item.key === animal)) ?? TABLE[0]
  const shared = { 'data-animal': entry.key, 'data-size': size, className: cx('vui-zodiac', className), ...props }
  if (decorative) return <span aria-hidden {...shared} />
  return (
    <LocaleNamed as='span' role='img' names={{ vi: label ?? `${entry.chi} (${entry.animal})`, en: label ?? `${entry.chi} (${entry.en})` }} {...shared} />
  )
}

export interface LunarYearProps extends Omit<ComponentProps<'time'>, 'children' | 'dateTime'> {
  /** The lunar year by its number: 1990 → "Canh Ngọ (1990)". */
  year?: number
  /** Or a solar day; its lunar year turns at Tết: 20 January 1990 → "Kỷ Tỵ (1989)". */
  date?: SolarDate
  /** Show the animal's glyph before the name. */
  icon?: boolean
}

/** A lunar year in a line of text: its can chi name and its number, in a `<time>`. */
export function LunarYear({ year, date, icon, className, ...props }: LunarYearProps) {
  const lunar = year ?? (date ? lunarYearOf(date) : undefined)
  if (lunar === undefined) return null
  return (
    <time dateTime={String(lunar).padStart(4, '0')} className={cx('vui-lunar-year', className)} {...props}>
      {icon && <ZodiacIcon year={lunar} decorative />}
      {lunarYearName(lunar)} ({lunar})
    </time>
  )
}
