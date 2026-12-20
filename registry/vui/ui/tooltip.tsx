'use client'

import { Tooltip as BaseTooltip } from '@base-ui/react/tooltip'
import type { ComponentProps, ReactElement, ReactNode } from 'react'

import { cx, type WithClassName } from '@/registry/vui/lib/vui'

/** Optional: wrap a group of tooltips so that moving between them shows the next one at once. */
export const TooltipProvider = BaseTooltip.Provider
export type TooltipProviderProps = ComponentProps<typeof TooltipProvider>

type Placement = Pick<ComponentProps<typeof BaseTooltip.Positioner>, 'side' | 'align' | 'sideOffset' | 'alignOffset'>

export interface TooltipProps extends Omit<WithClassName<ComponentProps<typeof BaseTooltip.Popup>>, 'content' | 'children'>, Placement {
  /** A short label, a few words. Never the only place important information lives. */
  content: ReactNode
  /** One focusable element: a button or a link. If the tooltip names it, its aria-label must be the same words. */
  children: ReactElement
  /** Milliseconds before it shows; overrides the provider's. */
  delayDuration?: number
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
}

/**
 * A short label on hover and keyboard focus, often naming an icon button. Esc hides it.
 * Other props (className, ref, side, align…) go to the tooltip itself.
 */
export function Tooltip({
  content,
  children,
  delayDuration,
  open,
  defaultOpen,
  onOpenChange,
  side = 'top',
  align,
  sideOffset = 6,
  alignOffset,
  className,
  ...props
}: TooltipProps) {
  return (
    <BaseTooltip.Root open={open} defaultOpen={defaultOpen} onOpenChange={onOpenChange}>
      <BaseTooltip.Trigger delay={delayDuration} render={children} />
      <BaseTooltip.Portal>
        <BaseTooltip.Positioner
          side={side}
          align={align}
          sideOffset={sideOffset}
          alignOffset={alignOffset}
          className='vui-positioner'
          data-layer='tooltip'>
          <BaseTooltip.Popup className={cx('vui-tooltip', className)} {...props}>
            {content}
            <BaseTooltip.Arrow className='vui-tooltip-arrow'>
              <svg width='10' height='5' viewBox='0 0 10 5' aria-hidden='true'>
                <path d='M0 0h10L5 5z' />
              </svg>
            </BaseTooltip.Arrow>
          </BaseTooltip.Popup>
        </BaseTooltip.Positioner>
      </BaseTooltip.Portal>
    </BaseTooltip.Root>
  )
}
