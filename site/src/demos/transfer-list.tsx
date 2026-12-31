import { TransferList } from '@/components/ui/transfer-list'

const columns = [
  'Họ tên',
  'Ngày sinh',
  'Ngày mất',
  'Đời thứ',
  'Quê quán',
  'Nơi an táng',
  'Ghi chú'
]

export default function TransferListDemo() {
  return (
    <TransferList
      label='Cột trong bản in gia phả'
      name='columns'
      items={columns.map((column) => ({ value: column, label: column }))}
      defaultValue={[columns[0], columns[3]]}
      titles={['Không in', 'Sẽ in']}
    />
  )
}
