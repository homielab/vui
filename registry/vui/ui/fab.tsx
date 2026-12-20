'use client'

import { createContext, useContext, useId, type ComponentProps, type ReactNode } from 'react'

import { cx } from '@/registry/vui/lib/vui'

const ActionsContext = createContext<string | undefined>(undefined)

const PLUS = (
  <svg width='22' height='22' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2.2' strokeLinecap='round' aria-hidden='true'>
    <path d='M12 5v14M5 12h14' />
  </svg>
)

export interface FabProps extends Omit<ComponentProps<'button'>, 'children'> {
  /** What the button does, for screen readers (and seen, with showLabel). */
  label: string
  /** Default: a plus. */
  icon?: ReactNode
  /** Show the label next to the icon (an extended FAB). */
  showLabel?: boolean
  /** FabAction items: with them the button opens a speed dial instead of acting itself. */
  children?: ReactNode
  /** For the wrapper that places the button; className goes to the button. */
  wrapClassName?: string
}

/**
 * The floating action button: the one thing people do most on this screen. Render it last in
 * the page (before the Dock when there is one): it is sticky, so it floats over the page and
 * rests after the last line. With FabAction children it opens them (a native popover: Esc
 * closes and gives focus back to the button).
 */
export function Fab({ label, icon = PLUS, showLabel = false, children, className, wrapClassName, ...props }: FabProps) {
  const id = useId()
  const dial = children != null && children !== false
  return (
    <div className={cx('vui-fab', wrapClassName)}>
      <button
        type='button'
        aria-label={showLabel ? undefined : label}
        popoverTarget={dial ? id : undefined}
        className={cx('vui-btn vui-fab-trigger', className)}
        data-variant='primary'
        data-icon={showLabel ? undefined : ''}
        {...props}>
        {icon}
        {showLabel && label}
      </button>
      {dial && (
        <div className='vui-fab-actions' id={id} popover='auto' role='group' aria-label={label}>
          <ActionsContext.Provider value={id}>{children}</ActionsContext.Provider>
        </div>
      )}
    </div>
  )
}

export interface FabActionProps extends ComponentProps<'button'> {
  /** Seen next to the words; hidden from screen readers. */
  icon: ReactNode
}

/** One action of the speed dial: its words (children) and an icon. Choosing it closes the dial. */
export function FabAction({ icon, className, children, ...props }: FabActionProps) {
  const dial = useContext(ActionsContext)
  return (
    <button type='button' popoverTarget={dial} popoverTargetAction='hide' className={cx('vui-fab-action', className)} {...props}>
      <span className='vui-fab-label'>{children}</span>
      <span className='vui-fab-icon' aria-hidden='true'>
        {icon}
      </span>
    </button>
  )
}
