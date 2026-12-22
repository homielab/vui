'use client'

import { useState, type ComponentProps, type ReactNode } from 'react'

import { useNativeError } from '@/registry/vui/lib/use-validity'
import type { Ward } from '@/registry/vui/lib/vn-address'
import { AddressSelect, type AddressValue } from '@/registry/vui/ui/address-select'
import { Button } from '@/registry/vui/ui/button'
import { Card, type CardProps } from '@/registry/vui/ui/card'
import { PhoneInput } from '@/registry/vui/ui/id-input'
import { Input } from '@/registry/vui/ui/input'
import { Textarea } from '@/registry/vui/ui/textarea'

/** The fields as a saved address has them. */
export interface ShippingAddressValue {
  fullName?: string
  phone?: string
  /** The official codes of the province and the ward. */
  address?: AddressValue
  street?: string
  note?: string
}

export interface ShippingAddressFormProps extends Omit<ComponentProps<'form'>, 'title' | 'defaultValue'> {
  title?: ReactNode
  headingLevel?: CardProps['headingLevel']
  /** An address saved before. */
  defaultValue?: ShippingAddressValue
  /** What your server refused, by field. */
  errors?: { fullName?: ReactNode; phone?: ReactNode; address?: ReactNode; street?: ReactNode; note?: ReactNode }
  submitLabel?: ReactNode
  /** While the form is being sent. */
  loading?: boolean
  /** Where the wards of a province come from; the data file of that province by default. */
  loadWards?: (provinceCode: string) => Promise<Ward[]>
}

// The numbers PhoneInput reads: a mobile (10 digits) or a landline (11), from 0 or +84, however it is spaced
const PHONE = '(\\+?84|0084|0)([ .\\-]*0)?[ .\\-]*([35789]([ .\\-]*\\d){8}|2([ .\\-]*\\d){9})'
const NOWHERE: AddressValue = { province: null, ward: null }

/**
 * Where to deliver, as Vietnamese addresses are since 1 July 2025: a name and phone for the courier,
 * province then ward, house number and street, a note. A plain form: it sends `fullName`, `phone`,
 * `address.province`, `address.provinceName`, `address.ward`, `address.wardName`, `address.street` and `note`.
 */
export function ShippingAddressForm({
  title = 'Địa chỉ giao hàng',
  headingLevel = 2,
  defaultValue = {},
  errors = {},
  submitLabel = 'Giao tới địa chỉ này',
  loading,
  loadWards,
  style,
  ...props
}: ShippingAddressFormProps) {
  const [place, setPlace] = useState<AddressValue>(defaultValue.address ?? NOWHERE)
  const phone = useNativeError(errors.phone)
  // A ward can only be missing once there is a province: the field to blame is the first one empty
  const missing = useNativeError(errors.address)

  return (
    <Card title={title} headingLevel={headingLevel} style={{ inlineSize: '100%', maxInlineSize: '36rem', marginInline: 'auto', ...style }}>
      <form method='post' style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 'var(--vui-space-4)', marginBlockStart: 'var(--vui-space-3)' }} {...props}>
        <Input label='Họ và tên người nhận' name='fullName' autoComplete='shipping name' defaultValue={defaultValue.fullName} error={errors.fullName} required />
        <PhoneInput
          label='Số điện thoại'
          name='phone'
          autoComplete='shipping tel'
          hint='Người giao hàng gọi số này trước khi tới.'
          defaultValue={defaultValue.phone}
          error={errors.phone || phone.message}
          pattern={PHONE}
          title='số di động 10 số như 0912 345 678, hoặc số máy bàn 11 số'
          onInvalid={phone.onInvalid}
          onInput={phone.onInput}
          required
        />
        <div onInvalid={missing.onInvalid}>
          <AddressSelect
            legend='Nơi nhận'
            name='address'
            value={place}
            onValueChange={(next) => {
              setPlace(next)
              missing.clear()
            }}
            loadWards={loadWards}
            error={errors.address}
            provinceError={place.province ? undefined : missing.message}
            wardError={place.province ? missing.message : undefined}
            required
          />
        </div>
        <Input
          label='Số nhà, tên đường'
          name='address.street'
          autoComplete='shipping street-address'
          hint='Ở xã thì ghi thôn, xóm, ấp; ở chung cư thì ghi toà và số căn hộ.'
          defaultValue={defaultValue.street}
          error={errors.street}
          required
        />
        <Textarea label='Ghi chú cho người giao (không bắt buộc)' name='note' rows={2} maxLength={200} showCount defaultValue={defaultValue.note} error={errors.note} />
        <Button type='submit' size='lg' loading={loading}>
          {submitLabel}
        </Button>
      </form>
    </Card>
  )
}
