import { Combobox } from '@/components/ui/combobox'

const tinhThanh = [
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
    <div style={{ display: 'grid', gap: '1rem', maxInlineSize: '24rem' }}>
      <Combobox label='Quê quán' name='que-quan' items={tinhThanh} placeholder='Gõ tên tỉnh, thành' hint='Thử gõ "da" hay "ha noi".' />
      <Combobox label='Nơi con cháu đang sống' items={tinhThanh} multiple defaultValue={[tinhThanh[0]]} />
    </div>
  )
}
