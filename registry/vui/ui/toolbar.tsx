'use client'

import { Toggle as BaseToggle } from '@base-ui/react/toggle'
import { Toolbar as BaseToolbar } from '@base-ui/react/toolbar'
import type { ComponentProps, ReactNode } from 'react'

import { cx, type WithClassName } from '@/registry/vui/lib/vui'

export type ToolbarProps = WithClassName<
  ComponentProps<typeof BaseToolbar.Root>
>

/** Buttons that act on one thing, such as the text of an editor. One Tab stop; ← → move inside it. Name it with aria-label. */
export function Toolbar({ className, ...props }: ToolbarProps) {
  return (
    <BaseToolbar.Root className={cx('vui-toolbar', className)} {...props} />
  )
}

export type ToolbarGroupProps = WithClassName<
  ComponentProps<typeof BaseToolbar.Group>
>

/** Buttons that belong together. Name it with aria-label. */
export function ToolbarGroup({ className, ...props }: ToolbarGroupProps) {
  return (
    <BaseToolbar.Group
      className={cx('vui-toolbar-group', className)}
      {...props}
    />
  )
}

type Look = {
  /** Before the words. A button with only an icon needs an aria-label. */
  icon?: ReactNode
}

const look = (iconOnly: boolean) => ({
  'data-variant': 'quiet',
  'data-size': 'sm',
  'data-icon': iconOnly ? '' : undefined
})
const face = (icon: ReactNode, children: ReactNode) => (
  <>
    {icon && <span aria-hidden='true'>{icon}</span>}
    {children}
  </>
)

export type ToolbarButtonProps = WithClassName<
  ComponentProps<typeof BaseToolbar.Button>
> &
  Look

/** One action. To open a menu or a dialog from it: <ToolbarButton render={<DropdownMenuTrigger />}>. */
export function ToolbarButton({
  icon,
  className,
  children,
  ...props
}: ToolbarButtonProps) {
  return (
    <BaseToolbar.Button
      className={cx('vui-btn', className)}
      {...look(children == null)}
      {...props}>
      {face(icon, children)}
    </BaseToolbar.Button>
  )
}

export type ToolbarToggleProps = WithClassName<
  ComponentProps<typeof BaseToggle>
> &
  Look

/** On until pressed again (aria-pressed): bold, a grid. Give it a `value` inside a ToggleGroup. */
export function ToolbarToggle({
  icon,
  className,
  children,
  ...props
}: ToolbarToggleProps) {
  return (
    <BaseToolbar.Button
      disabled={props.disabled}
      render={
        <BaseToggle
          className={cx('vui-btn', className)}
          {...look(children == null)}
          {...props}
        />
      }>
      {face(icon, children)}
    </BaseToolbar.Button>
  )
}

export type ToolbarLinkProps = WithClassName<
  ComponentProps<typeof BaseToolbar.Link>
> &
  Look

export function ToolbarLink({
  icon,
  className,
  children,
  ...props
}: ToolbarLinkProps) {
  return (
    <BaseToolbar.Link
      className={cx('vui-btn', className)}
      {...look(children == null)}
      {...props}>
      {face(icon, children)}
    </BaseToolbar.Link>
  )
}

export type ToolbarSeparatorProps = WithClassName<
  ComponentProps<typeof BaseToolbar.Separator>
>

export function ToolbarSeparator({
  className,
  ...props
}: ToolbarSeparatorProps) {
  return (
    <BaseToolbar.Separator
      className={cx('vui-toolbar-separator', className)}
      {...props}
    />
  )
}
