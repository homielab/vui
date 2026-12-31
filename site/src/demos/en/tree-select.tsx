import { TreeSelect } from '@/components/ui/tree-select'

const departments = [
  {
    id: 'noi',
    label: 'Internal medicine',
    children: [
      { id: 'tim', label: 'Cardiology' },
      { id: 'ho-hap', label: 'Respiratory' }
    ]
  },
  {
    id: 'ngoai',
    label: 'Surgery',
    children: [
      { id: 'chinh-hinh', label: 'Orthopaedics' },
      { id: 'tieu-hoa', label: 'Digestive' }
    ]
  },
  { id: 'nhi', label: 'Children' }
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
        label='Department'
        name='department'
        items={departments}
        defaultValue={['tim']}
      />
      <TreeSelect
        label='News from'
        name='news'
        items={departments}
        multiple
        searchable
        required
      />
    </div>
  )
}
