'use client'

import { useState, type ReactNode } from 'react'

import { Drawer, DrawerActions, DrawerContent, DrawerDescription, DrawerTitle } from '@homielab/vui-react/drawer'

export interface RecordField {
  label: string
  value: ReactNode
}

export interface RecordSheetProps<T> {
  /** The record on show; null closes the sheet. */
  record: T | null
  onClose: () => void
  /** lg: wider, for a form or a table inside. */
  size?: 'md' | 'lg'
  title: (record: T) => ReactNode
  description?: (record: T) => ReactNode
  /** Its details, a name and a value on each line. */
  fields?: (record: T) => RecordField[]
  /** Buttons kept in view at the bottom. */
  actions?: (record: T) => ReactNode
  /** Under the fields: a form, a history. */
  children?: (record: T) => ReactNode
}

/** The details of one row in a panel at the side, with the list still behind it. */
export function RecordSheet<T>({ record, onClose, size, title, description, fields, actions, children }: RecordSheetProps<T>) {
  // Keeps the last record while the panel slides away
  const [shown, setShown] = useState(record)
  if (record !== null && record !== shown) setShown(record)
  const current = record ?? shown
  return (
    <Drawer open={record !== null} onOpenChange={(open) => !open && onClose()}>
      {current !== null && (
        <DrawerContent size={size}>
          <DrawerTitle>{title(current)}</DrawerTitle>
          {description && <DrawerDescription>{description(current)}</DrawerDescription>}
          {fields && (
            <dl style={{ display: 'grid', gap: 'var(--vui-space-3)', margin: 0 }}>
              {fields(current).map(({ label, value }) => (
                <div key={label}>
                  <dt style={{ fontSize: 'var(--vui-font-size-small)', color: 'var(--vui-color-text-muted)' }}>{label}</dt>
                  <dd style={{ margin: 0, overflowWrap: 'anywhere' }}>{value ?? '–'}</dd>
                </div>
              ))}
            </dl>
          )}
          {children?.(current)}
          {actions && <DrawerActions>{actions(current)}</DrawerActions>}
        </DrawerContent>
      )}
    </Drawer>
  )
}
