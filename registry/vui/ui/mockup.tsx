import type { ComponentProps, ReactNode } from 'react'

import { LocaleNamed } from '@/registry/vui/lib/locale'
import { mockupText } from '@/registry/vui/lib/messages'
import { cx } from '@/registry/vui/lib/vui'

export interface MockupBrowserProps extends ComponentProps<'div'> {
  /** Shown in the address box. Decoration: screen readers skip the bar. */
  url?: string
}

/** A browser window around your content: a bar with an address box, then the page. */
export function MockupBrowser({ url, className, children, ...props }: MockupBrowserProps) {
  return (
    <div className={cx('vui-mockup', className)} data-variant='browser' {...props}>
      <div className='vui-mockup-bar' aria-hidden='true'>
        <span className='vui-mockup-address'>{url}</span>
      </div>
      <div className='vui-mockup-body'>{children}</div>
    </div>
  )
}

export interface MockupWindowProps extends Omit<ComponentProps<'div'>, 'title'> {
  /** Shown in the title bar. Decoration: screen readers skip the bar. */
  title?: ReactNode
}

/** An app window around your content: a title bar, then the content. */
export function MockupWindow({ title, className, children, ...props }: MockupWindowProps) {
  return (
    <div className={cx('vui-mockup', className)} data-variant='window' {...props}>
      <div className='vui-mockup-bar' aria-hidden='true'>
        <span className='vui-mockup-title'>{title}</span>
      </div>
      <div className='vui-mockup-body'>{children}</div>
    </div>
  )
}

export type MockupPhoneProps = ComponentProps<'div'>

/** A phone around your content: 280px wide, as tall as a phone screen. */
export function MockupPhone({ className, children, ...props }: MockupPhoneProps) {
  return (
    <div className={cx('vui-mockup', className)} data-variant='phone' {...props}>
      <div className='vui-mockup-body'>{children}</div>
    </div>
  )
}

export interface MockupCodeProps extends Omit<ComponentProps<'div'>, 'title'> {
  /** Shown in the title bar, e.g. a file name. Leave out for no bar. */
  title?: ReactNode
  /** Screen-reader name of the code, which scrolls sideways when a line is long. Default 'Mã nguồn' ('Source code' in English). */
  label?: string
}

/** Lines of code or of a terminal in a frame: <MockupCode><MockupLine prefix='$'>bun install</MockupLine></MockupCode>. */
export function MockupCode({ title, label, className, children, ...props }: MockupCodeProps) {
  return (
    <div className={cx('vui-mockup', className)} data-variant='code' {...props}>
      {title != null && (
        <div className='vui-mockup-bar' aria-hidden='true'>
          <span className='vui-mockup-title'>{title}</span>
        </div>
      )}
      {/* Focusable so the keyboard can scroll a long line into view */}
      <LocaleNamed as='pre' className='vui-mockup-body' tabIndex={0} role='group' names={{ vi: label ?? mockupText.vi.code, en: label ?? mockupText.en.code }}>
        <code>{children}</code>
      </LocaleNamed>
    </div>
  )
}

export interface MockupLineProps extends Omit<ComponentProps<'span'>, 'prefix'> {
  /** Drawn before the line and never copied with it: '$', '>', a line number. */
  prefix?: string | number
  /** The line to look at. Visual only: say in the text around it what matters. */
  highlight?: boolean
}

/** One line of a MockupCode. */
export function MockupLine({ prefix, highlight, className, ...props }: MockupLineProps) {
  return <span className={cx('vui-mockup-line', className)} data-prefix={prefix} data-highlight={highlight ? '' : undefined} {...props} />
}
