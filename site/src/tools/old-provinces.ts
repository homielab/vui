// The 63 provinces and cities before 1 July 2025 and where each is now, from the registry's
// vn-address.ts: a province that took others in kept its own name or took one of theirs.
import { ALSO_KNOWN_AS, PROVINCES, matchesPlace, type Province } from '../../../registry/vui/lib/vn-address'
import { khongDau } from '../../../registry/vui/lib/vi'

export interface OldProvince {
  name: string
  /** The province or city it belongs to now. */
  now: Province
  /** Other ways people write it. */
  also: string[]
}

const SPELLINGS: Record<string, string[]> = {
  'Đắk Lắk': ['Đắc Lắc', 'Đăk Lăk'],
  'Đắk Nông': ['Đắc Nông', 'Đăk Nông'],
  'Bà Rịa - Vũng Tàu': ['Bà Rịa Vũng Tàu']
}

export const OLD_PROVINCES: OldProvince[] = PROVINCES.flatMap((now) =>
  [now.name, ...(now.formerly ?? [])].map((name) => ({
    name,
    now,
    also: [name.replace(/\s/g, ''), ...(SPELLINGS[name] ?? []), ...(name === now.name ? (ALSO_KNOWN_AS[now.code] ?? []) : [])]
  }))
)

/** The old provinces a typed name may mean, the closest first; [] for an empty query. */
export function findOldProvinces(query: string): OldProvince[] {
  const typed = khongDau(query)
    .trim()
    .replace(/\s+/g, ' ')
    .replace(/^(tinh |thanh pho |tp[ .]*)/, '')
    .trim()
  if (!typed) return []
  const rank = ({ name, also }: OldProvince) => {
    const names = [name, ...also].map(khongDau)
    return names.includes(typed) ? 0 : names.some((n) => n.startsWith(typed)) ? 1 : 2
  }
  return OLD_PROVINCES.filter((old) => matchesPlace(old.name, typed, old.also)).sort((a, b) => rank(a) - rank(b))
}
