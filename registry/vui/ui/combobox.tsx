'use client'

import { Combobox as BaseCombobox } from '@base-ui/react/combobox'
import { useId, type ReactNode } from 'react'

import { useVuiLocale } from '@/registry/vui/lib/locale'
import { comboboxText } from '@/registry/vui/lib/messages'
import { khongDau, timKhongDau } from '@/registry/vui/lib/vi'
import { cx } from '@/registry/vui/lib/vui'

export interface ComboboxItem {
  /** Sent with the form. */
  value: string
  /** Shown in the list, and what typing is matched against. */
  label: string
  disabled?: boolean
}

/** Lower case without tone or vowel marks, and đ as d: 'Hà Nội' → 'ha noi'. The same function as `khongDau` of `lib/vi`. */
export const foldVietnamese = khongDau

const matches = (item: ComboboxItem, query: string) => timKhongDau(item.label, query)

type RootProps<Multiple extends boolean | undefined> = BaseCombobox.Root.Props<ComboboxItem, Multiple>

export type ComboboxProps<Multiple extends boolean | undefined = false> = Omit<
  RootProps<Multiple>,
  'children' | 'items' | 'filter' | 'itemToStringLabel' | 'itemToStringValue' | 'isItemEqualToValue'
> & {
  /** Always shown. */
  label: ReactNode
  hint?: ReactNode
  /** Replaces the hint, in danger colour with a warning mark, and is read out when it appears. */
  error?: ReactNode
  items: ComboboxItem[]
  placeholder?: string
  /** lg: 48px tall with 17px text, for touch screens. */
  size?: 'md' | 'lg'
  /** The list is being fetched: the popup says so instead of "nothing found". */
  loading?: boolean
  /** Custom matching; the default ignores case and Vietnamese marks. */
  filter?: (item: ComboboxItem, query: string) => boolean
  /** Words read out or shown; Vietnamese by default, English under `<VuiProvider locale='en'>`. */
  labels?: {
    empty?: ReactNode
    loading?: ReactNode
    clear?: string
    open?: string
    /** Name of a chosen item's remove button: ('Hà Nội') => 'Bỏ Hà Nội'. */
    remove?: (label: string) => string
  }
  /** Classes for the input; fieldClassName for the wrapper. */
  className?: string
  fieldClassName?: string
  'aria-describedby'?: string
}

const cross = (
  <svg width='12' height='12' viewBox='0 0 12 12' fill='none' stroke='currentColor' strokeWidth='1.6' strokeLinecap='round' aria-hidden='true'>
    <path d='M2.5 2.5l7 7M9.5 2.5l-7 7' />
  </svg>
)

/**
 * Type to narrow a list, then choose from it: one item, or several with `multiple` (they show
 * as tags in the frame). ↓ ↑ move, Enter chooses, Esc closes; only items of the list can be chosen.
 */
export function Combobox<Multiple extends boolean | undefined = false>({
  label,
  hint,
  error,
  items,
  placeholder,
  size,
  loading = false,
  filter = matches,
  labels = {},
  className,
  fieldClassName,
  id,
  required,
  multiple,
  'aria-describedby': describedBy,
  ...props
}: ComboboxProps<Multiple>) {
  const words = comboboxText[useVuiLocale() ?? 'vi']
  const {
    empty = words.empty,
    loading: loadingText = words.loading,
    clear = words.clear,
    open = words.open,
    remove = words.remove
  } = labels
  const autoId = useId()
  const inputId = id ?? autoId
  const noteId = error || hint ? `${inputId}-note` : undefined
  // The list carries the field's name too: a listbox without one fails an audit
  const labelId = `${inputId}-label`

  const input = (
    <BaseCombobox.Input
      id={inputId}
      className={cx('vui-combobox-input', className)}
      placeholder={placeholder}
      onKeyDown={(event) => {
        // With the list closed, Esc is for the dialog around it, not for the chosen item
        if (event.key === 'Escape' && event.currentTarget.getAttribute('aria-expanded') !== 'true') event.preventBaseUIHandler()
      }}
      // Typing replaces the chosen item instead of adding to its name
      onFocus={multiple ? undefined : (event) => event.currentTarget.select()}
      aria-invalid={error ? true : undefined}
      aria-describedby={cx(describedBy, noteId) || undefined}
    />
  )

  return (
    <BaseCombobox.Root<ComboboxItem, Multiple>
      items={items}
      filter={filter}
      isItemEqualToValue={(a, b) => a.value === b.value}
      required={required}
      multiple={multiple}
      {...(props as Omit<RootProps<Multiple>, 'items' | 'filter' | 'multiple'>)}>
      <div className={cx('vui-field', fieldClassName)} data-invalid={error ? '' : undefined}>
        <label id={labelId} className='vui-label' htmlFor={inputId}>
          {label}
          {required && (
            <span className='vui-required' aria-hidden='true'>
              {' '}*
            </span>
          )}
        </label>
        <BaseCombobox.InputGroup className='vui-combobox' data-size={size === 'lg' ? 'lg' : undefined}>
          {multiple ? (
            <BaseCombobox.Chips className='vui-combobox-chips'>
              <BaseCombobox.Value>
                {(chosen: ComboboxItem[]) =>
                  chosen.map((item) => (
                    <BaseCombobox.Chip key={item.value} className='vui-tag vui-combobox-chip' data-tone='primary' aria-label={item.label}>
                      {item.label}
                      <BaseCombobox.ChipRemove className='vui-combobox-chip-remove' aria-label={remove(item.label)}>
                        {cross}
                      </BaseCombobox.ChipRemove>
                    </BaseCombobox.Chip>
                  ))
                }
              </BaseCombobox.Value>
              {input}
            </BaseCombobox.Chips>
          ) : (
            input
          )}
          {!multiple && (
            <BaseCombobox.Clear className='vui-combobox-clear' aria-label={clear}>
              {cross}
            </BaseCombobox.Clear>
          )}
          <BaseCombobox.Trigger className='vui-combobox-trigger' aria-label={open}>
            <span className='vui-combobox-icon' aria-hidden='true' />
          </BaseCombobox.Trigger>
        </BaseCombobox.InputGroup>
        {error ? (
          <div key='error' id={noteId} className='vui-hint' role='alert'>
            {error}
          </div>
        ) : (
          hint && (
            <div key='hint' id={noteId} className='vui-hint'>
              {hint}
            </div>
          )
        )}
      </div>
      <BaseCombobox.Portal>
        <BaseCombobox.Positioner sideOffset={6} className='vui-positioner'>
          <BaseCombobox.Popup className='vui-menu vui-combobox-popup'>
            {/* Both stay mounted, so screen readers hear their words change */}
            <BaseCombobox.Status className='vui-combobox-status'>
              {loading ? (
                <>
                  <span className='vui-spinner' data-size='sm' aria-hidden='true' />
                  {loadingText}
                </>
              ) : null}
            </BaseCombobox.Status>
            <BaseCombobox.Empty className='vui-combobox-empty'>{loading ? null : empty}</BaseCombobox.Empty>
            <BaseCombobox.List className='vui-combobox-list' aria-labelledby={labelId}>
              {(item: ComboboxItem) => (
                <BaseCombobox.Item key={item.value} value={item} disabled={item.disabled} className='vui-menu-item'>
                  <span className='vui-menu-check' aria-hidden='true'>
                    <BaseCombobox.ItemIndicator>
                      <svg width='16' height='16' viewBox='0 0 16 16'>
                        <path d='M3 8.2 6.4 11.5 13 4.5' fill='none' stroke='currentColor' strokeWidth='1.8' strokeLinecap='round' strokeLinejoin='round' />
                      </svg>
                    </BaseCombobox.ItemIndicator>
                  </span>
                  {item.label}
                </BaseCombobox.Item>
              )}
            </BaseCombobox.List>
          </BaseCombobox.Popup>
        </BaseCombobox.Positioner>
      </BaseCombobox.Portal>
    </BaseCombobox.Root>
  )
}
