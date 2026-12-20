'use client'

import { mergeProps } from '@base-ui/react/merge-props'
import { useRender } from '@base-ui/react/use-render'

import { cx, type WithClassName } from '@/registry/vui/lib/vui'

export type LinkProps = WithClassName<useRender.ComponentProps<'a'>>

/**
 * A link in running text: underlined, lotus pink once visited. Renders an <a>; to go
 * through your router, pass its link as render: <Link render={<NextLink href='/ho-van' />}>.
 */
export function Link({ render, className, ...props }: LinkProps) {
  return useRender({
    defaultTagName: 'a',
    render,
    props: mergeProps<'a'>({ className: cx('vui-link', className) }, props)
  })
}
