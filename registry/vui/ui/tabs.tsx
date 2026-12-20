'use client'

import { Tabs as BaseTabs } from '@base-ui/react/tabs'
import type { ComponentProps } from 'react'

import { cx, type WithClassName } from '@/registry/vui/lib/vui'

export type TabsProps = WithClassName<ComponentProps<typeof BaseTabs.Root>>

/**
 * Views of the same thing, one at a time. Arrow keys move between tabs (the panel follows),
 * Home / End jump to the first / last, Tab goes into the panel.
 * Name the list: <TabsList aria-label='…'>.
 * orientation='vertical': the list stands beside the panel and the up / down arrows move.
 */
export function Tabs({ className, ...props }: TabsProps) {
  return <BaseTabs.Root className={cx('vui-tabs', className)} {...props} />
}

export type TabsListProps = WithClassName<ComponentProps<typeof BaseTabs.List>>

/** activateOnFocus={false}: arrow keys only move focus, Enter or Space picks the tab. */
export function TabsList({ className, activateOnFocus = true, ...props }: TabsListProps) {
  return <BaseTabs.List className={cx('vui-tablist', className)} activateOnFocus={activateOnFocus} {...props} />
}

export type TabsTriggerProps = WithClassName<ComponentProps<typeof BaseTabs.Tab>>

export function TabsTrigger({ className, ...props }: TabsTriggerProps) {
  return <BaseTabs.Tab className={cx('vui-tab', className)} {...props} />
}

export type TabsContentProps = WithClassName<ComponentProps<typeof BaseTabs.Panel>>

export function TabsContent({ className, ...props }: TabsContentProps) {
  return <BaseTabs.Panel className={cx('vui-tabpanel', className)} {...props} />
}
