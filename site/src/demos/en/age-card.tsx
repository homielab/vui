import { AgeCard } from '@/components/age-card'
import { VuiProvider } from '@/lib/locale'

export default function AgeCardDemo() {
  return (
    <VuiProvider locale='en'>
      <AgeCard defaultValue={new Date(1990, 0, 20)} />
    </VuiProvider>
  )
}
