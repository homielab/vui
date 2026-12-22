import { useState } from 'react'

import { AddressSelect } from '@/components/ui/address-select'
import { VuiProvider } from '@/lib/locale'

export default function AddressSelectDemo() {
  const [address, setAddress] = useState('')
  return (
    <VuiProvider locale='en'>
      <div style={{ display: 'grid', gap: '1rem', inlineSize: '100%', maxInlineSize: '40rem' }}>
        <AddressSelect
          legend='Home address'
          name='address'
          required
          hint='Try "hcm", "hn", "binh duong" or "sai gon".'
          onValueChange={(value, { province, ward }) =>
            setAddress(province && ward ? `${ward.name}, ${province.name} (codes ${value.ward}, ${value.province})` : '')
          }
        />
        <p role='status' style={{ margin: 0, minBlockSize: '1.5em' }}>
          {address}
        </p>
      </div>
    </VuiProvider>
  )
}
