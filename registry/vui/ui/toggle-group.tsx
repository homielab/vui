'use client'

import { Toggle as BaseToggle } from '@base-ui/react/toggle'
import { ToggleGroup as BaseToggleGroup } from '@base-ui/react/toggle-group'
import type { ComponentProps } from 'react'

import { cx, type WithClassName } from '@/registry/vui/lib/vui'

export type ToggleGroupProps = WithClassName<ComponentProps<typeof BaseToggleGroup>> & {
  size?: 'sm' | 'md'
}

/**
 * Toggle buttons joined into one block. One choice by default (a segmented filter);
 * `multiple` lets several stay pressed. Each item reports its state with aria-pressed.
 * Arrow keys move between items, Space or Enter presses one. Name the group:
 * <ToggleGroup aria-label='Lọc theo đời' defaultValue={['tat-ca']}>.
 * The value is always an array of the pressed items' values.
 */
export function ToggleGroup({ size = 'md', className, ...props }: ToggleGroupProps) {
  return (
    <BaseToggleGroup
      className={cx('vui-join vui-toggle-group', className)}
      data-size={size === 'sm' ? 'sm' : undefined}
      {...props}
    />
  )
}

export type ToggleProps = WithClassName<ComponentProps<typeof BaseToggle>>

/** One item; give it a value: <Toggle value='doi-3'>Đời 3</Toggle>. */
export function Toggle({ className, ...props }: ToggleProps) {
  return <BaseToggle className={cx('vui-toggle', className)} {...props} />
}
