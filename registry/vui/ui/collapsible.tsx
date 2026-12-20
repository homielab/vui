'use client'

import { Collapsible as BaseCollapsible } from '@base-ui/react/collapsible'
import type { ComponentProps } from 'react'

import { cx, type WithClassName } from '@/registry/vui/lib/vui'

export type CollapsibleProps = WithClassName<ComponentProps<typeof BaseCollapsible.Root>>

/** One region that opens and closes under its button. Several in a row: use Accordion. */
export function Collapsible({ className, ...props }: CollapsibleProps) {
  return <BaseCollapsible.Root className={cx('vui-collapsible', className)} {...props} />
}

export type CollapsibleTriggerProps = WithClassName<ComponentProps<typeof BaseCollapsible.Trigger>>

/** The button that opens and closes it (aria-expanded); a chevron turns at its end. */
export function CollapsibleTrigger({ className, ...props }: CollapsibleTriggerProps) {
  return <BaseCollapsible.Trigger className={cx('vui-collapsible-trigger', className)} {...props} />
}

export type CollapsiblePanelProps = WithClassName<ComponentProps<typeof BaseCollapsible.Panel>>

/**
 * What opens. hiddenUntilFound lets the browser's find-in-page (Ctrl+F) reach the text and open
 * the panel by itself.
 */
export function CollapsiblePanel({ className, ...props }: CollapsiblePanelProps) {
  return <BaseCollapsible.Panel className={cx('vui-collapsible-panel', className)} {...props} />
}
