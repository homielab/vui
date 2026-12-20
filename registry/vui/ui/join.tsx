'use client'

import { mergeProps } from '@base-ui/react/merge-props'
import { useRender } from '@base-ui/react/use-render'
import type { ComponentProps } from 'react'

import { cx, type WithClassName } from '@/registry/vui/lib/vui'

export type JoinProps = WithClassName<useRender.ComponentProps<'div'>> & {
  orientation?: 'horizontal' | 'vertical'
}

/**
 * Buttons, inputs and selects side by side as one block: only the two ends keep the eave
 * corners, neighbours share one border, the focused one sits on top. Put the VUI controls
 * straight inside (Button, Input, Select). The label of an Input or Select is kept for
 * screen readers and not shown. Controls that belong together get a name:
 * <Join role='group' aria-label='Tìm trong gia phả'>.
 */
export function Join({ orientation = 'horizontal', render, className, ...props }: JoinProps) {
  return useRender({
    defaultTagName: 'div',
    render,
    props: mergeProps<'div'>(
      {
        className: cx('vui-join', className),
        'data-orientation': orientation === 'vertical' ? 'vertical' : undefined
      } as ComponentProps<'div'>,
      props
    )
  })
}
