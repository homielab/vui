'use client'

import { mergeProps } from '@base-ui/react/merge-props'
import { useRender } from '@base-ui/react/use-render'
import type { CSSProperties, ReactElement } from 'react'

import { cx, type WithClassName } from '@/registry/vui/lib/vui'

export type Hover3DProps = WithClassName<Omit<useRender.ComponentProps<'div'>, 'children'>> & {
  /** The card that tilts: one element, such as a Card. Its links, buttons and fields still take clicks. */
  children: ReactElement
  /** Largest tilt, any CSS angle. Default '8deg'. */
  tilt?: string
}

const zones = Array.from({ length: 9 }, (_, i) => <span key={i} />)

/**
 * A card that tilts towards the pointer, with a glint of gold where the pointer is.
 * Flat on touch screens and with reduced motion. To make the whole card one link,
 * render it as the link: <Hover3D render={<a href='/dinh-bang' />}>.
 */
export function Hover3D({ children, tilt, render, className, style, ...props }: Hover3DProps) {
  return useRender({
    defaultTagName: 'div',
    render,
    props: mergeProps<'div'>(
      {
        className: cx('vui-hover-3d', className),
        style: tilt ? ({ '--vui-hover-3d-tilt': tilt, ...style } as CSSProperties) : style,
        children: [children, ...zones]
      },
      props
    )
  })
}
