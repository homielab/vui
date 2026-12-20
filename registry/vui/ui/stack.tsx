import type { ComponentProps, CSSProperties } from 'react'

import { cx } from '@/registry/vui/lib/vui'

export interface StackProps extends ComponentProps<'div'> {
  /** The side where the ones underneath show. Default 'down'. */
  direction?: 'down' | 'up' | 'end' | 'start'
  /** How much of each one underneath shows, as a CSS length. Default var(--vui-space-2). */
  offset?: string
}

/** Lays its children one over the next, the first on top; reading order stays first to last. */
export function Stack({ direction = 'down', offset, className, style, ...props }: StackProps) {
  return (
    <div
      className={cx('vui-stack', className)}
      data-direction={direction === 'down' ? undefined : direction}
      style={offset ? ({ '--vui-stack-offset': offset, ...style } as CSSProperties) : style}
      {...props}
    />
  )
}
