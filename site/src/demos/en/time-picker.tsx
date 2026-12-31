import { TimePicker } from '@/components/ui/time-picker'

const taken = ['09:00', '10:30']

export default function TimePickerDemo() {
  return (
    <div style={{ inlineSize: '100%', maxInlineSize: '14rem' }}>
      <TimePicker
        label='Appointment'
        name='time'
        min='08:00'
        max='17:00'
        isTimeDisabled={(time) => taken.includes(time)}
        hint='From 8:00 to 17:00.'
        required
      />
    </div>
  )
}
