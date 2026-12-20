'use client'

import { PreviewCard as BasePreviewCard } from '@base-ui/react/preview-card'
import type { ComponentProps } from 'react'

import { cx, type WithClassName } from '@/registry/vui/lib/vui'

export const PreviewCard = BasePreviewCard.Root
export type PreviewCardProps = ComponentProps<typeof PreviewCard>

export type PreviewCardTriggerProps = WithClassName<ComponentProps<typeof BasePreviewCard.Trigger>>

/** The link it previews: renders an <a class="vui-link">; the card opens after `delay` ms (600) of hover or focus. */
export function PreviewCardTrigger({ className, ...props }: PreviewCardTriggerProps) {
  return <BasePreviewCard.Trigger className={cx('vui-link', className)} {...props} />
}

type Placement = Pick<ComponentProps<typeof BasePreviewCard.Positioner>, 'side' | 'align' | 'sideOffset' | 'alignOffset' | 'collisionPadding'>

export interface PreviewCardContentProps extends WithClassName<ComponentProps<typeof BasePreviewCard.Popup>>, Placement {}

/**
 * A glance at what the link leads to, for pointer and keyboard users; screen readers follow the
 * link instead, so put nothing here that the linked page does not have, and nothing to click.
 */
export function PreviewCardContent({ className, side, align, sideOffset = 8, alignOffset, collisionPadding, ...props }: PreviewCardContentProps) {
  return (
    <BasePreviewCard.Portal>
      <BasePreviewCard.Positioner
        side={side}
        align={align}
        sideOffset={sideOffset}
        alignOffset={alignOffset}
        collisionPadding={collisionPadding}
        className='vui-positioner'>
        <BasePreviewCard.Popup className={cx('vui-popover vui-preview-card', className)} {...props} />
      </BasePreviewCard.Positioner>
    </BasePreviewCard.Portal>
  )
}
