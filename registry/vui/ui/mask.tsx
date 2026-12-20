'use client'

import { mergeProps } from '@base-ui/react/merge-props'
import { useRender } from '@base-ui/react/use-render'
import type { ComponentProps } from 'react'

import { cx, type WithClassName } from '@/registry/vui/lib/vui'

export type MaskProps = WithClassName<useRender.ComponentProps<'span'>> & {
  /**
   * 'dau-dao' (default): eave corners. 'hoa-thi': the four-petal flower of the lattice window.
   * 'ngoi': eave corners on top, a row of fish-scale tiles as the bottom edge. Or a plain circle / square.
   */
  shape?: 'dau-dao' | 'hoa-thi' | 'ngoi' | 'circle' | 'square'
}

/**
 * Cuts what is inside to a Mái đình shape: <Mask shape='hoa-thi'><img … /></Mask>.
 * To mask an element itself, pass it as render: <Mask shape='circle' render={<Avatar name='…' />} />.
 * The shape is decoration: the picture keeps its own alt text.
 */
export function Mask({ shape = 'dau-dao', render, className, ...props }: MaskProps) {
  return useRender({
    defaultTagName: 'span',
    render,
    props: mergeProps<'span'>(
      {
        className: cx('vui-mask', className),
        'data-shape': shape === 'dau-dao' ? undefined : shape
      } as ComponentProps<'span'>,
      props
    )
  })
}
