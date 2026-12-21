// Tool page "solar date ↔ lunar date": the LunarConverter block, opened on the visitor's today.
import { useSyncExternalStore } from 'react'

import { LunarConverter } from '../../../registry/vui/blocks/lunar-converter'

const subscribe = () => () => {}

export default function LunarTool({ lang = 'vi' }: { lang?: 'vi' | 'en' }) {
  // The visitor's day is known in the browser only: the built page opens on the block's default
  const inBrowser = useSyncExternalStore(subscribe, () => true, () => false)
  return (
    <LunarConverter
      key={inBrowser ? 'today' : 'built'}
      title={lang === 'en' ? 'Solar date, lunar date' : undefined}
      defaultValue={inBrowser ? new Date() : undefined}
    />
  )
}
