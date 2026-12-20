import { useState } from 'react'

import { DatePicker, formatDate } from '@/components/ui/date-picker'

export default function DatePickerDemo() {
  const [ngay, setNgay] = useState<Date | null>(null)

  return (
    <div style={{ display: 'grid', gap: '1rem', maxInlineSize: '24rem' }}>
      <DatePicker label='Ngày họp họ' name='ngay-hop' lunar value={ngay} onValueChange={setNgay} hint='Gõ dd/mm/yyyy hoặc mở lịch.' />
      <p role='status'>{ngay ? `Đã chọn ${formatDate(ngay)}.` : 'Chưa chọn ngày.'}</p>
      <DatePicker mode='range' label='Thời gian về quê' startName='tu-ngay' endName='den-ngay' min={new Date()} />
    </div>
  )
}
