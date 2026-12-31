import { useState } from 'react'

import { tien } from '@/lib/vi'
import { AnimatedNumber } from '@/components/ui/animated-number'
import { NumberField } from '@/components/ui/number-field'

export default function AnimatedNumberDemo() {
  const [count, setCount] = useState(2)
  return (
    <div
      style={{
        display: 'grid',
        gap: '1rem',
        inlineSize: '100%',
        maxInlineSize: '18rem'
      }}>
      <NumberField
        label='Số phần bánh chưng'
        min={1}
        max={99}
        value={count}
        onValueChange={(next) => setCount(next ?? 1)}
      />
      <p
        role='status'
        style={{ margin: 0, fontSize: 'var(--vui-font-size-title)' }}>
        <AnimatedNumber
          value={count * 85000}
          format={(n) => tien(Math.round(n))}
        />
      </p>
    </div>
  )
}
