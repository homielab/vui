import { useState } from 'react'

import { DatePicker, formatDate } from '@/components/ui/date-picker'

export default function DatePickerDemo() {
  const [date, setDate] = useState<Date | null>(null)

  return (
    <div style={{ display: 'grid', gap: '1rem', maxInlineSize: '24rem' }}>
      <DatePicker locale='en' label='Family meeting' name='meeting' lunar value={date} onValueChange={setDate} hint='Type mm/dd/yyyy or open the calendar.' />
      <p role='status'>{date ? `Picked ${formatDate(date, 'en')}.` : 'No date yet.'}</p>
      <DatePicker locale='en' mode='range' label='Trip home' startName='from' endName='to' min={new Date()} />
    </div>
  )
}
