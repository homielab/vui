import { TransferList } from '@/components/ui/transfer-list'

const columns = [
  'Name',
  'Date of birth',
  'Date of death',
  'Generation',
  'Home town',
  'Burial place',
  'Notes'
]

export default function TransferListDemo() {
  return (
    <TransferList
      label='Columns in the printed family book'
      name='columns'
      items={columns.map((column) => ({ value: column, label: column }))}
      defaultValue={[columns[0], columns[3]]}
      titles={['Left out', 'Printed']}
    />
  )
}
