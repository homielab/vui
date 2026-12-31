import { TimePicker } from '@/components/ui/time-picker'

const taken = ['09:00', '10:30']

export default function TimePickerDemo() {
  return (
    <div style={{ inlineSize: '100%', maxInlineSize: '14rem' }}>
      <TimePicker
        label='Giờ khám'
        name='time'
        min='08:00'
        max='17:00'
        isTimeDisabled={(time) => taken.includes(time)}
        hint='Từ 8:00 đến 17:00.'
        required
      />
    </div>
  )
}
