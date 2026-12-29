import { Tag, type TagProps } from '@homielab/vui-react/tag'

/** The words and the tone of each state: { paid: { label: 'Paid', tone: 'success' } }. */
export type StatusMap<S extends string = string> = Record<S, { label: string; tone?: TagProps['tone'] }>

export interface StatusBadgeProps<S extends string = string> {
  status: S
  /** Written once per kind of record and shared by the table, the sheet and the filter. */
  map: StatusMap<S>
}

/** The state of a record in words and colour. A state the map does not know shows as it is. */
export function StatusBadge<S extends string>({ status, map }: StatusBadgeProps<S>) {
  const known = Object.hasOwn(map, status) ? map[status] : undefined
  return <Tag tone={known?.tone}>{known?.label ?? status}</Tag>
}
