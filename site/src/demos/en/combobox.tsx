import { Combobox } from '@/components/ui/combobox'

const provinces = [
  { value: 'HN', label: 'Hà Nội' },
  { value: 'HP', label: 'Hải Phòng' },
  { value: 'HUE', label: 'Huế' },
  { value: 'DN', label: 'Đà Nẵng' },
  { value: 'DL', label: 'Đắk Lắk' },
  { value: 'HCM', label: 'TP. Hồ Chí Minh' },
  { value: 'CT', label: 'Cần Thơ' }
]

const labels = {
  empty: 'No matches',
  loading: 'Loading…',
  clear: 'Clear',
  open: 'Show options',
  remove: (name: string) => `Remove ${name}`
}

export default function ComboboxDemo() {
  return (
    <div style={{ display: 'grid', gap: '1rem', maxInlineSize: '24rem' }}>
      <Combobox label='Home town' name='home-town' items={provinces} placeholder='Type a province or city' hint='Try "da" or "ha noi".' labels={labels} />
      <Combobox label='Where the family lives' items={provinces} multiple defaultValue={[provinces[0]]} labels={labels} />
    </div>
  )
}
