'use client'

import { useEffect, useId, useMemo, useRef, useState, type ReactNode } from 'react'

import { useVuiLocale } from '@/registry/vui/lib/locale'
import { addressSelectText } from '@/registry/vui/lib/messages'
import {
  ALSO_KNOWN_AS,
  PROVINCES,
  loadWards as loadWardFile,
  matchesPlace,
  provinceFullName,
  sortByName,
  type Province,
  type Ward
} from '@/registry/vui/lib/vn-address'
import { cx } from '@/registry/vui/lib/vui'
import { Combobox, type ComboboxItem } from '@/registry/vui/ui/combobox'

/** The official codes of what is chosen; null where nothing is. */
export interface AddressValue {
  province: string | null
  ward: string | null
}

export interface AddressSelectProps {
  /** The question the two fields answer: 'Địa chỉ thường trú'. */
  legend: ReactNode
  /** Controlled: the codes chosen. */
  value?: AddressValue
  defaultValue?: AddressValue
  /** The codes, then the province and ward themselves (code, name, kind). */
  onValueChange?: (value: AddressValue, chosen: { province: Province | null; ward: Ward | null }) => void
  /**
   * Where the wards of a province come from. The default imports the data file of that
   * province; give your own to fetch them from your API.
   */
  loadWards?: (provinceCode: string) => Promise<Ward[]>
  /** The provinces offered; all 34 by default. */
  provinces?: Province[]
  /**
   * Sent with the form as four fields: `<name>.province` and `<name>.ward` hold the codes,
   * `<name>.provinceName` and `<name>.wardName` the official names.
   */
  name?: string
  required?: boolean
  disabled?: boolean
  /** lg: 48px tall with 17px text, for touch screens. */
  size?: 'md' | 'lg'
  /** A note under both fields. */
  hint?: ReactNode
  /** An error of the whole address; replaces the hint and is read out when it appears. */
  error?: ReactNode
  /** An error of one field, under that field. */
  provinceError?: ReactNode
  wardError?: ReactNode
  /** Words shown or read out; Vietnamese by default, English under `<VuiProvider locale='en'>`. */
  labels?: {
    province?: ReactNode
    ward?: ReactNode
    provincePlaceholder?: string
    wardPlaceholder?: string
    /** Under the ward field while no province is chosen. */
    provinceFirst?: ReactNode
    loading?: ReactNode
    empty?: ReactNode
    loadError?: ReactNode
    retry?: ReactNode
    /** Names of the two small buttons in each field, for screen readers. */
    clear?: string
    open?: string
  }
  className?: string
}

const NOTHING: AddressValue = { province: null, ward: null }

/**
 * An address in Vietnam as it is since 1 July 2025: a province or city, then its ward, commune
 * or special zone. The wards of a province are fetched when it is chosen; changing the province
 * clears the ward. Typing ignores marks, and 'hcm', 'hn' or a merged province's old name work.
 */
export function AddressSelect({
  legend,
  value,
  defaultValue,
  onValueChange,
  loadWards = loadWardFile,
  provinces = PROVINCES,
  name,
  required,
  disabled,
  size,
  hint,
  error,
  provinceError,
  wardError,
  labels = {},
  className
}: AddressSelectProps) {
  const words = addressSelectText[useVuiLocale() ?? 'vi']
  const {
    province: provinceLabel = words.province,
    ward: wardLabel = words.ward,
    provincePlaceholder = words.provincePlaceholder,
    wardPlaceholder,
    provinceFirst = words.provinceFirst,
    loading: loadingText,
    empty,
    loadError = words.loadError,
    retry = words.retry,
    clear,
    open
  } = labels
  const [own, setOwn] = useState<AddressValue>(defaultValue ?? NOTHING)
  const current = value ?? own
  const noteId = useId()

  // The wards on screen belong to one province and one attempt; anything else is still loading.
  const [attempt, setAttempt] = useState(0)
  const [loaded, setLoaded] = useState<{ key: string; wards: Ward[] | null } | null>(null)
  const key = current.province ? `${current.province}/${attempt}` : null
  const load = useRef(loadWards)
  useEffect(() => {
    load.current = loadWards
  })
  useEffect(() => {
    if (!key) return
    let stale = false
    const done = (wards: Ward[] | null) => {
      if (!stale) setLoaded({ key, wards })
    }
    load.current(key.split('/')[0]).then(done, () => done(null))
    return () => {
      stale = true
    }
  }, [key])
  const settled = key !== null && loaded?.key === key
  const wards = settled ? loaded.wards : null
  const failed = settled && !wards
  const loading = key !== null && !settled
  // "Thử lại" vanishes once pressed: focus moves to the ward field it reloads, not to the page
  const wardId = `${noteId}-ward`
  const refocus = useRef(false)
  useEffect(() => {
    if (!refocus.current || failed) return
    refocus.current = false
    document.getElementById(wardId)?.focus()
  })

  const byCode = useMemo(() => new Map(provinces.map((province) => [province.code, province])), [provinces])
  const provinceItems = useMemo<ComboboxItem[]>(
    () => sortByName(provinces).map((province) => ({ value: province.code, label: province.name })),
    [provinces]
  )
  const wardItems = useMemo<ComboboxItem[]>(() => (wards ?? []).map((ward) => ({ value: ward.code, label: ward.name })), [wards])
  const province = current.province ? (byCode.get(current.province) ?? null) : null
  const ward = wards?.find((candidate) => candidate.code === current.ward) ?? null

  const change = (next: AddressValue, chosenWard: Ward | null) => {
    if (value === undefined) setOwn(next)
    onValueChange?.(next, { province: next.province ? (byCode.get(next.province) ?? null) : null, ward: chosenWard })
  }
  const findProvince = (item: ComboboxItem, query: string) => {
    const place = byCode.get(item.value)
    if (!place) return false
    return matchesPlace(provinceFullName(place), query, [...(place.formerly ?? []), ...(ALSO_KNOWN_AS[place.code] ?? [])])
  }
  const note = error || hint

  return (
    <fieldset
      className={cx('vui-fieldset vui-address', className)}
      data-invalid={error ? '' : undefined}
      disabled={disabled}
      aria-describedby={note ? noteId : undefined}>
      <legend className='vui-legend'>{legend}</legend>
      <div className='vui-address-fields'>
        <Combobox
          label={provinceLabel}
          items={provinceItems}
          value={provinceItems.find((item) => item.value === current.province) ?? null}
          onValueChange={(item) => {
            const code = item?.value ?? null
            if (code !== current.province) change({ province: code, ward: null }, null)
          }}
          filter={findProvince}
          placeholder={provincePlaceholder}
          error={provinceError}
          required={required}
          disabled={disabled}
          size={size}
          labels={{ empty, clear, open }}
        />
        <Combobox
          id={wardId}
          label={wardLabel}
          items={wardItems}
          value={wardItems.find((item) => item.value === current.ward) ?? null}
          onValueChange={(item) =>
            change({ province: current.province, ward: item?.value ?? null }, wards?.find((candidate) => candidate.code === item?.value) ?? null)
          }
          filter={(item, query) => matchesPlace(item.label, query)}
          placeholder={wardPlaceholder}
          loading={loading}
          hint={province ? undefined : provinceFirst}
          error={
            failed ? (
              <span className='vui-address-failed'>
                {loadError}{' '}
                <button type='button' className='vui-btn' data-variant='secondary' data-size='sm' onClick={() => {
                    refocus.current = true
                    setAttempt(attempt + 1)
                  }}>
                  {retry}
                </button>
              </span>
            ) : (
              wardError
            )
          }
          required={required}
          disabled={disabled || !province || failed}
          size={size}
          labels={{ empty, loading: loadingText, clear, open }}
        />
      </div>
      {name && (
        <>
          <input type='hidden' name={`${name}.province`} value={province?.code ?? ''} />
          <input type='hidden' name={`${name}.provinceName`} value={province ? provinceFullName(province) : ''} />
          <input type='hidden' name={`${name}.ward`} value={ward?.code ?? ''} />
          <input type='hidden' name={`${name}.wardName`} value={ward?.name ?? ''} />
        </>
      )}
      {note && (
        <div key={error ? 'error' : 'hint'} id={noteId} className='vui-hint' role={error ? 'alert' : undefined}>
          {note}
        </div>
      )}
    </fieldset>
  )
}
