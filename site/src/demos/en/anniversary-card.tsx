import { AnniversaryCard } from '@/components/anniversary-card'
import { VuiProvider } from '@/lib/locale'

export default function AnniversaryCardDemo() {
  return (
    <VuiProvider locale='en'>
      <AnniversaryCard name='Vạn Văn Phúc' defaultValue={{ month: 3, day: 10 }} />
    </VuiProvider>
  )
}
