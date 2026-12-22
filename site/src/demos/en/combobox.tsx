import { Combobox } from '@/components/ui/combobox'
import { VuiProvider } from '@/lib/locale'

const provinces = [
  { value: 'HN', label: 'Hà Nội' },
  { value: 'HP', label: 'Hải Phòng' },
  { value: 'HUE', label: 'Huế' },
  { value: 'DN', label: 'Đà Nẵng' },
  { value: 'DL', label: 'Đắk Lắk' },
  { value: 'HCM', label: 'TP. Hồ Chí Minh' },
  { value: 'CT', label: 'Cần Thơ' }
]

export default function ComboboxDemo() {
  return (
    <VuiProvider locale='en'>
      <div style={{ display: 'grid', gap: '1rem', maxInlineSize: '24rem' }}>
        <Combobox label='Home town' name='home-town' items={provinces} placeholder='Type a province or city' hint='Try "da" or "ha noi".' />
        <Combobox label='Where the family lives' items={provinces} multiple defaultValue={[provinces[0]]} />
      </div>
    </VuiProvider>
  )
}
