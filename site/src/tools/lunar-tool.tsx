// Tool page "solar date ↔ lunar date": the LunarConverter block, opened on the visitor's today.
import { useSyncExternalStore } from 'react'

import { LunarConverter } from '../../../registry/vui/blocks/lunar-converter'
import { VuiProvider } from '../../../registry/vui/lib/locale'

const subscribe = () => () => {}

export default function LunarTool({ lang = 'vi' }: { lang?: 'vi' | 'en' }) {
  // The visitor's day is known in the browser only: the built page opens on the block's default
  const inBrowser = useSyncExternalStore(subscribe, () => true, () => false)
  return (
    <VuiProvider locale={lang}>
      <LunarConverter
        key={inBrowser ? 'today' : 'built'}
        defaultValue={inBrowser ? new Date() : undefined}
      />
    </VuiProvider>
  )
}
