'use client'

import { useState, type ComponentProps, type ReactNode } from 'react'

import { cx } from '@/registry/vui/lib/vui'

export interface SwapProps extends Omit<ComponentProps<'button'>, 'children'> {
  /** Shown while pressed. */
  on: ReactNode
  /** Shown while not pressed. */
  off: ReactNode
  /** The name, which stays the same in both states: 'Tắt tiếng', not 'Bật tiếng' / 'Tắt tiếng'. */
  label: string
  pressed?: boolean
  defaultPressed?: boolean
  onPressedChange?: (pressed: boolean) => void
}

/**
 * A button that shows one of two faces and says which through aria-pressed.
 * Its look comes from Button: className='vui-btn' data-variant='quiet' data-icon.
 */
export function Swap({ on, off, label, pressed, defaultPressed = false, onPressedChange, className, onClick, ...props }: SwapProps) {
  const [inner, setInner] = useState(defaultPressed)
  const isPressed = pressed ?? inner
  return (
    <button
      type='button'
      aria-label={label}
      aria-pressed={isPressed}
      className={cx('vui-swap', className)}
      onClick={(event) => {
        onClick?.(event)
        if (event.defaultPrevented) return
        if (pressed === undefined) setInner(!isPressed)
        onPressedChange?.(!isPressed)
      }}
      {...props}>
      <span className='vui-swap-off' aria-hidden='true'>
        {off}
      </span>
      <span className='vui-swap-on' aria-hidden='true'>
        {on}
      </span>
    </button>
  )
}
