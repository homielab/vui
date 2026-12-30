'use client'

import { Dialog as BaseDialog } from '@base-ui/react/dialog'
import { useMemo, type ComponentProps } from 'react'

import { useVuiLocale } from '@/registry/vui/lib/locale'
import { dialogText } from '@/registry/vui/lib/messages'
import { cx, keepToastsAbove, mergeRefs, type WithClassName } from '@/registry/vui/lib/vui'

// A side panel without swipe gestures is a dialog placed at an edge (Base UI's advice),
// so Drawer is built on Base UI Dialog.
export const Drawer = BaseDialog.Root
export type DrawerProps = ComponentProps<typeof Drawer>
/** Renders a <button>; to use your own, pass it as render: <DrawerTrigger render={<Button>Open</Button>} />. */
export const DrawerTrigger = BaseDialog.Trigger
export type DrawerTriggerProps = ComponentProps<typeof DrawerTrigger>
export const DrawerClose = BaseDialog.Close
export type DrawerCloseProps = ComponentProps<typeof DrawerClose>

export type DrawerTitleProps = WithClassName<ComponentProps<typeof BaseDialog.Title>>

/** Uses .vui-dialog-title, like Dialog. */
export function DrawerTitle({ className, ...props }: DrawerTitleProps) {
  return <BaseDialog.Title className={cx('vui-dialog-title', className)} {...props} />
}

export type DrawerDescriptionProps = WithClassName<ComponentProps<typeof BaseDialog.Description>>

export function DrawerDescription({ className, ...props }: DrawerDescriptionProps) {
  return <BaseDialog.Description className={cx('vui-dialog-text', className)} {...props} />
}

export interface DrawerContentProps extends WithClassName<ComponentProps<typeof BaseDialog.Popup>> {
  /**
   * Edge it slides from. end (the right in left-to-right text) and start follow the writing
   * direction; right and left stay put; bottom is a sheet, the usual choice on phones.
   */
  side?: 'end' | 'start' | 'bottom' | 'right' | 'left'
  /** lg: 42rem wide instead of 26rem, for a form or a table. A sheet at the bottom is as wide as the window. */
  size?: 'md' | 'lg'
  /** Screen-reader name of the corner close button. Pass null to leave it out. Default 'Đóng' ('Close' in English). */
  closeLabel?: string | null
}

/**
 * A panel from an edge: filters, details of a row, settings on a phone. Focus is trapped inside;
 * Esc and a click outside close it. A DrawerDescription is linked when there is one.
 */
export function DrawerContent({ side = 'end', size, closeLabel, className, children, ...props }: DrawerContentProps) {
  const words = dialogText[useVuiLocale() ?? 'vi']
  return (
    <BaseDialog.Portal>
      <BaseDialog.Backdrop className='vui-overlay' />
      <BaseDialog.Popup data-side={side} data-size={size === 'lg' ? 'lg' : undefined} className={cx('vui-drawer', className)} {...props}>
        {children}
        {closeLabel !== null && (
          <BaseDialog.Close className='vui-btn vui-dialog-close' data-variant='quiet' data-size='sm' data-icon aria-label={closeLabel ?? words.close}>
            <svg width='14' height='14' viewBox='0 0 16 16' aria-hidden='true'>
              <path d='M4 4l8 8M12 4l-8 8' stroke='currentColor' strokeWidth='1.8' strokeLinecap='round' />
            </svg>
          </BaseDialog.Close>
        )}
      </BaseDialog.Popup>
    </BaseDialog.Portal>
  )
}

export type DrawerActionsProps = ComponentProps<'div'>

/** Buttons kept in view at the bottom. Toasts stay above them. */
export function DrawerActions({ className, ref, ...props }: DrawerActionsProps) {
  const refs = useMemo(() => mergeRefs(keepToastsAbove, ref), [ref])
  return <div ref={refs} className={cx('vui-drawer-actions', className)} {...props} />
}
