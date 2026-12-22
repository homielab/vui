import { LunarConverter } from '@/components/lunar-converter'
import { VuiProvider } from '@/lib/locale'

export default function LunarConverterDemo() {
  return (
    <VuiProvider locale='en'>
      <LunarConverter />
    </VuiProvider>
  )
}
