'use client'

import type { ComponentProps, ReactNode } from 'react'

import { buttonProps, cx } from '@/registry/vui/lib/vui'

type ButtonBase = Omit<ComponentProps<'button'>, 'children'> & {
  /** primary: đỏ son, once per screen. danger: outlined, for delete. */
  variant?: 'primary' | 'secondary' | 'quiet' | 'accent' | 'danger'
  /** sm 32px, md 40px, lg 48px (touch screens, sign-in pages, a hero). */
  size?: 'sm' | 'md' | 'lg'
  icon?: ReactNode
  /**
   * Shows a spinner in place of the icon and ignores clicks. The button stays
   * focusable (aria-disabled, not disabled), so focus is not lost while it works.
   * `aria-disabled` alone also ignores clicks and keeps the button focusable.
   */
  loading?: boolean
  /** A button that stays on until pressed again (aria-pressed): bold, mute, "only mine". Its words stay the same in both states. */
  pressed?: boolean
}

/** Icon-only buttons must have an aria-label. */
export type ButtonProps = ButtonBase &
  ({ children: ReactNode } | { children?: undefined; 'aria-label': string })

export function Button({
  variant = 'primary',
  size = 'md',
  icon,
  loading = false,
  pressed,
  className,
  children,
  type = 'button',
  onClick,
  'aria-disabled': ariaDisabled,
  ...props
}: ButtonProps) {
  const iconOnly = children === undefined || children === null
  const off = loading || ariaDisabled === true || ariaDisabled === 'true'
  return (
    <button
      type={type}
      {...buttonProps({ variant, size, iconOnly })}
      className={cx('vui-btn', className)}
      aria-pressed={pressed}
      {...props}
      aria-disabled={off || ariaDisabled}
      aria-busy={loading || undefined}
      // preventDefault also stops a submit button from sending its form
      onClick={off ? (event) => event.preventDefault() : onClick}>
      {loading ? (
        <span className='vui-spinner' data-size='sm' aria-hidden='true' />
      ) : (
        icon && <span aria-hidden='true'>{icon}</span>
      )}
      {children}
    </button>
  )
}
