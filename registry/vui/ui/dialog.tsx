'use client'

import { AlertDialog as BaseAlertDialog } from '@base-ui/react/alert-dialog'
import { Dialog as BaseDialog } from '@base-ui/react/dialog'
import type { ComponentProps } from 'react'

import { useVuiLocale } from '@/registry/vui/lib/locale'
import { dialogText } from '@/registry/vui/lib/messages'
import { cx, type WithClassName } from '@/registry/vui/lib/vui'

export const Dialog = BaseDialog.Root
export type DialogProps = ComponentProps<typeof Dialog>
/** Renders a <button>; to use your own, pass it as render: <DialogTrigger render={<Button>Open</Button>} />. */
export const DialogTrigger = BaseDialog.Trigger
export type DialogTriggerProps = ComponentProps<typeof DialogTrigger>
export const DialogClose = BaseDialog.Close
export type DialogCloseProps = ComponentProps<typeof DialogClose>

export interface DialogContentProps extends WithClassName<ComponentProps<typeof BaseDialog.Popup>> {
  /** Screen-reader name of the corner close button. Pass null to leave it out. Default 'Đóng' ('Close' in English). */
  closeLabel?: string | null
  /** lg: 42rem wide instead of 32rem, for a form or a preview. */
  size?: 'md' | 'lg'
}

/**
 * The dialog box, with its dim layer and a close button. Focus is trapped inside; Esc and a
 * click outside close it. Give it a DialogTitle; a DialogDescription is linked when there is one.
 */
export function DialogContent({ closeLabel, size, className, children, ...props }: DialogContentProps) {
  const words = dialogText[useVuiLocale() ?? 'vi']
  return (
    <BaseDialog.Portal>
      <BaseDialog.Backdrop className='vui-overlay' />
      <BaseDialog.Popup className={cx('vui-dialog', className)} data-size={size === 'lg' ? 'lg' : undefined} {...props}>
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

export type DialogTitleProps = WithClassName<ComponentProps<typeof BaseDialog.Title>>

export function DialogTitle({ className, ...props }: DialogTitleProps) {
  return <BaseDialog.Title className={cx('vui-dialog-title', className)} {...props} />
}

export type DialogDescriptionProps = WithClassName<ComponentProps<typeof BaseDialog.Description>>

/** A <p>; with lists or paragraphs inside, render={<div />}. */
export function DialogDescription({ className, ...props }: DialogDescriptionProps) {
  return <BaseDialog.Description className={cx('vui-dialog-text', className)} {...props} />
}

export type DialogActionsProps = ComponentProps<'div'>

/** Buttons at the bottom: the main action last (rightmost). */
export function DialogActions({ className, ...props }: DialogActionsProps) {
  return <div className={cx('vui-dialog-actions', className)} {...props} />
}

/**
 * A dialog that must be answered: confirming a delete or another step that cannot be undone.
 * Same parts as Dialog, with role="alertdialog".
 */
export const AlertDialog = BaseAlertDialog.Root
export type AlertDialogProps = ComponentProps<typeof AlertDialog>
/** Renders a <button>; to use your own, pass it as render: <AlertDialogTrigger render={<Button>Open</Button>} />. */
export const AlertDialogTrigger = BaseAlertDialog.Trigger
export type AlertDialogTriggerProps = ComponentProps<typeof AlertDialogTrigger>
/** Closes the dialog: the safe answer ("Giữ lại") and, with onClick, the action itself. */
export const AlertDialogClose = BaseAlertDialog.Close
export type AlertDialogCloseProps = ComponentProps<typeof AlertDialogClose>

export type AlertDialogContentProps = WithClassName<ComponentProps<typeof BaseAlertDialog.Popup>>

/**
 * The box of an AlertDialog. A click outside does not close it and there is no corner button:
 * the person picks one of the answers (Esc is the safe one). Focus starts on the first button,
 * so put the safe answer first in AlertDialogActions. Needs an AlertDialogTitle and an
 * AlertDialogDescription.
 */
export function AlertDialogContent({ className, ...props }: AlertDialogContentProps) {
  return (
    <BaseAlertDialog.Portal>
      <BaseAlertDialog.Backdrop className='vui-overlay' />
      <BaseAlertDialog.Popup className={cx('vui-dialog', className)} {...props} />
    </BaseAlertDialog.Portal>
  )
}

export type AlertDialogTitleProps = WithClassName<ComponentProps<typeof BaseAlertDialog.Title>>

export function AlertDialogTitle({ className, ...props }: AlertDialogTitleProps) {
  return <BaseAlertDialog.Title className={cx('vui-dialog-title', className)} {...props} />
}

export type AlertDialogDescriptionProps = WithClassName<ComponentProps<typeof BaseAlertDialog.Description>>

/** A <p>; with lists or paragraphs inside, render={<div />}. */
export function AlertDialogDescription({ className, ...props }: AlertDialogDescriptionProps) {
  return <BaseAlertDialog.Description className={cx('vui-dialog-text', className)} {...props} />
}

/** Buttons at the bottom: the safe answer first (it takes focus), the action last. */
export const AlertDialogActions = DialogActions
export type AlertDialogActionsProps = ComponentProps<typeof AlertDialogActions>
