import { useState } from 'react'

import { AddressSelect } from '@/components/ui/address-select'

export default function AddressSelectDemo() {
  const [address, setAddress] = useState('')
  return (
    <div style={{ display: 'grid', gap: '1rem', inlineSize: '100%', maxInlineSize: '40rem' }}>
      <AddressSelect
        legend='Địa chỉ thường trú'
        name='address'
        required
        hint='Thử gõ "hcm", "hn", "binh duong" hay "sai gon".'
        onValueChange={(value, { province, ward }) =>
          setAddress(province && ward ? `${ward.name}, ${province.kind === 'tinh' ? 'tỉnh' : 'thành phố'} ${province.name} (mã ${value.ward}, ${value.province})` : '')
        }
      />
      <p role='status' style={{ margin: 0, minBlockSize: '1.5em' }}>
        {address}
      </p>
    </div>
  )
}
