import { TreeSelect } from '@/components/ui/tree-select'

const departments = [
  {
    id: 'noi',
    label: 'Khoa Nội',
    children: [
      { id: 'tim', label: 'Tim mạch' },
      { id: 'ho-hap', label: 'Hô hấp' }
    ]
  },
  {
    id: 'ngoai',
    label: 'Khoa Ngoại',
    children: [
      { id: 'chinh-hinh', label: 'Chấn thương chỉnh hình' },
      { id: 'tieu-hoa', label: 'Tiêu hoá' }
    ]
  },
  { id: 'nhi', label: 'Khoa Nhi' }
]

export default function TreeSelectDemo() {
  return (
    <div
      style={{
        display: 'grid',
        gap: '1rem',
        inlineSize: '100%',
        maxInlineSize: '20rem'
      }}>
      <TreeSelect
        label='Khoa khám'
        name='department'
        items={departments}
        defaultValue={['tim']}
      />
      <TreeSelect
        label='Nhận tin từ'
        name='news'
        items={departments}
        multiple
        searchable
        required
      />
    </div>
  )
}
