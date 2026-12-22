import { useState } from 'react'

import { ShippingAddressForm } from '@/components/shipping-address'

export default function ShippingAddressDemo() {
  const [sent, setSent] = useState<[string, string][]>([])
  return (
    <div style={{ display: 'grid', gap: 'var(--vui-space-4)', inlineSize: '100%' }}>
      <ShippingAddressForm
        onSubmit={(event) => {
          // A real page leaves this out: the browser sends the form to `action`
          event.preventDefault()
          setSent([...new FormData(event.currentTarget)].map(([name, value]) => [name, String(value)]))
        }}
      />
      <div role='status' style={{ inlineSize: '100%', maxInlineSize: '36rem', marginInline: 'auto', overflowWrap: 'anywhere' }}>
        {sent.length > 0 && (
          <>
            <p style={{ margin: 0 }}>Server nhận được:</p>
            <ul>
              {sent.map(([name, value]) => (
                <li key={name}>
                  <code>{name}</code>: {value || '(trống)'}
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </div>
  )
}
