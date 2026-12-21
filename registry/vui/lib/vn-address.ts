// Addresses in Vietnam from 1 July 2025: two levels, 34 provinces and cities, then 3,321
// wards (phường), communes (xã) and special zones (đặc khu). Districts no longer exist.
// Names and codes are the official ones of the National Statistics Office; the data files
// next to this one are written by scripts/tools/vn-address.py and never edited by hand.

import { PROVINCES, WARD_FILES } from './vn-provinces'

export { PROVINCES }

export interface Province {
  /** Official two-digit code: '01' Hà Nội, '79' Hồ Chí Minh. */
  code: string
  /** Without its kind: 'Hà Nội', 'Cao Bằng'. */
  name: string
  kind: 'thanh-pho' | 'tinh'
  /** Provinces merged into this one in 2025; typing an old name still finds the new one. */
  formerly?: string[]
}

export interface Ward {
  /** Official five-digit code: '00004'. */
  code: string
  /** With its kind, as on official papers: 'Phường Ba Đình'. */
  name: string
  kind: 'phuong' | 'xa' | 'dac-khu'
}

/** A ward as the data files keep it: [code, name with its kind]. */
export type WardRow = [code: string, name: string]

/** 'Thành phố Hà Nội', 'Tỉnh Cao Bằng': the name as official papers write it. */
export function provinceFullName(province: Province) {
  return `${province.kind === 'thanh-pho' ? 'Thành phố' : 'Tỉnh'} ${province.name}`
}

const KINDS: Array<[prefix: string, kind: Ward['kind']]> = [
  ['Phường ', 'phuong'],
  ['Xã ', 'xa'],
  ['Đặc khu ', 'dac-khu']
]

/** A row of a data file as a Ward. */
export function toWard([code, name]: WardRow): Ward {
  return { code, name, kind: KINDS.find(([prefix]) => name.startsWith(prefix))?.[1] ?? 'xa' }
}

/** 'Phường Ba Đình' → 'Ba Đình': what a list is sorted by. */
export function bareName(name: string) {
  return name.replace(/^(Thành phố|Tỉnh|Phường|Xã|Đặc khu) /, '')
}

/** Vietnamese alphabet order, numbers by value: Phường 2 before Phường 10. */
export function sortByName<T extends { name: string }>(places: T[]): T[] {
  const collator = new Intl.Collator('vi', { numeric: true })
  return [...places].sort((a, b) => collator.compare(bareName(a.name), bareName(b.name)))
}

/**
 * The wards of a province, sorted by name. Each province is its own file, fetched on the
 * first call (a dynamic import), so a page never downloads all 3,321.
 */
export async function loadWards(provinceCode: string): Promise<Ward[]> {
  const file = WARD_FILES[provinceCode]
  if (!file) throw new Error(`No province with code ${provinceCode}`)
  return sortByName((await file()).default.map(toWard))
}

const fold = (text: string) =>
  text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[đĐÐ]/g, 'd')
    .replace(/[’']/g, '')
    .toLowerCase()

/**
 * Does what was typed find this place? Marks and case are ignored ('ha noi'), initials
 * count ('hcm', 'tphcm', 'hn'), and so do other names the place goes by and their initials
 * (`also`: the provinces merged into it, 'Sài Gòn', 'brvt').
 */
export function matchesPlace(name: string, query: string, also: string[] = []) {
  const typed = fold(query).trim().replace(/\s+/g, ' ')
  if (!typed) return true
  if ([name, ...also].some((text) => fold(text).includes(typed))) return true
  const letters = typed.replace(/[\s.]/g, '')
  const initials = (text: string) =>
    fold(text)
      .split(/[\s-]+/)
      .map((word) => word[0])
      .join('')
  return letters.length >= 2 && [name, ...also].some((text) => initials(text).includes(letters))
}

/** Names people still type that are in no official list. */
export const ALSO_KNOWN_AS: Record<string, string[]> = { '46': ['Thừa Thiên Huế'], '79': ['Sài Gòn'] }
