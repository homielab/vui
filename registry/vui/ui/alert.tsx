import type { ComponentProps, ReactNode } from 'react'

import { LocaleText } from '@/registry/vui/lib/locale'
import { alertText } from '@/registry/vui/lib/messages'
import { cx } from '@/registry/vui/lib/vui'

type Tone = 'info' | 'success' | 'accent' | 'danger'

export interface AlertProps extends Omit<ComponentProps<'div'>, 'title'> {
  /** info (default), success, accent (a warning) or danger. Each has its own icon. */
  tone?: Tone
  title?: ReactNode
  /** Buttons or links under the text. */
  actions?: ReactNode
  /**
   * The alert appears while the page is open (after saving, on an error) and should be read out:
   * role="alert" for danger, role="status" otherwise. Leave off for alerts that are there on load.
   */
  live?: boolean
  /** Read before the message in place of the icon, e.g. "Lỗi". Default by tone; null for none. */
  toneLabel?: string | null
}

/** A message that stays on the page. */
export function Alert({ tone = 'info', title, actions, live, toneLabel, className, children, ...props }: AlertProps) {
  const words = toneLabel === undefined ? <LocaleText vi={alertText.vi[tone]} en={alertText.en[tone]} /> : toneLabel
  const hidden = words ? <span className='vui-sr-only'>{words}: </span> : null
  const Text = typeof children === 'string' || typeof children === 'number' ? 'p' : 'div'
  return (
    <div
      role={live ? (tone === 'danger' ? 'alert' : 'status') : undefined}
      data-tone={tone}
      className={cx('vui-alert', className)}
      {...props}>
      {title && (
        <p className='vui-alert-title'>
          {hidden}
          {title}
        </p>
      )}
      {children != null && children !== false && (
        <Text className='vui-alert-text'>
          {!title && hidden}
          {children}
        </Text>
      )}
      {actions && <div className='vui-alert-actions'>{actions}</div>}
    </div>
  )
}
