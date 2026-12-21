import { useState } from 'react'

import { AddressSelect } from '@/components/ui/address-select'

export default function AddressSelectDemo() {
  const [address, setAddress] = useState('')
  return (
    <div style={{ display: 'grid', gap: '1rem', inlineSize: '100%', maxInlineSize: '40rem' }}>
      <AddressSelect
        legend='Home address'
        name='address'
        required
        hint='Try "hcm", "hn", "binh duong" or "sai gon".'
        labels={{
          province: 'Province or city',
          ward: 'Ward, commune or special zone',
          provincePlaceholder: 'Type to search, e.g. "hcm"',
          provinceFirst: 'Choose a province or city first.',
          loading: 'Loading…',
          empty: 'Nothing found',
          loadError: 'The list of wards did not load.',
          retry: 'Try again',
          clear: 'Clear',
          open: 'Open the list'
        }}
        onValueChange={(value, { province, ward }) =>
          setAddress(province && ward ? `${ward.name}, ${province.name} (codes ${value.ward}, ${value.province})` : '')
        }
      />
      <p role='status' style={{ margin: 0, minBlockSize: '1.5em' }}>
        {address}
      </p>
    </div>
  )
}
