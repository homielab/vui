import { useState } from 'react'

import { HoaGiapPicker } from '@/components/ui/hoa-giap'
import { LunarYear } from '@/components/ui/zodiac'

export default function HoaGiapDemo() {
  const [year, setYear] = useState(1990)
  return (
    <div style={{ display: 'grid', gap: 'var(--vui-space-3)', inlineSize: '100%' }}>
      <HoaGiapPicker legend='Năm sinh' name='nam' value={year} onValueChange={setYear} min={1900} max={2100} today={2026} />
      <p role='status'>
        Tuổi <LunarYear year={year} icon />
      </p>
    </div>
  )
}
