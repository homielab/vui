'use client'

import { Stat as VuiStat, type StatProps } from '@homielab/vui-react/stat'

import { AppLink } from './provider.js'

/** One figure. With `href`, the whole stat is a link through the app's router. */
export function Stat({ href, render, ...props }: StatProps) {
  return (
    <VuiStat
      render={
        render ?? (href === undefined ? undefined : <AppLink href={href} />)
      }
      href={href}
      {...props}
    />
  )
}
