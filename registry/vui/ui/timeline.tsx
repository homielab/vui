'use client'

import { createContext, useContext, type ComponentProps, type ReactNode } from 'react'

import { useVuiLocale } from '@/registry/vui/lib/locale'
import { timelineText } from '@/registry/vui/lib/messages'
import { cx } from '@/registry/vui/lib/vui'

export interface TimelineLabels {
  /** Read after the title of a 'done' item. Default "đã qua" ("passed" in English). */
  done: string
}

// Only the words given by hand; the rest come from the nearest VuiProvider
const LabelsContext = createContext<Partial<TimelineLabels>>({})

export interface TimelineProps extends ComponentProps<'ol'> {
  orientation?: 'vertical' | 'horizontal'
  /** 'alternate': content on both sides of the line in turn (one side again when narrower than 32rem). */
  align?: 'start' | 'alternate'
  /** The words screen readers hear after an item's title, for all items at once: labels={{ done: 'passed' }}. */
  labels?: Partial<TimelineLabels>
}

/** Events in the order they happened. Name it: <Timeline aria-label='Các đời họ Nguyễn'>. */
export function Timeline({ orientation = 'vertical', align = 'start', labels, className, ...props }: TimelineProps) {
  const inherited = useContext(LabelsContext)
  return (
    <LabelsContext.Provider value={labels ? { ...inherited, ...labels } : inherited}>
      <ol
        className={cx('vui-timeline', className)}
        data-orientation={orientation === 'horizontal' ? 'horizontal' : undefined}
        data-align={align === 'alternate' ? 'alternate' : undefined}
        {...props}
      />
    </LabelsContext.Provider>
  )
}

export type TimelineStatus = 'done' | 'current' | 'upcoming'

export interface TimelineItemProps extends Omit<ComponentProps<'li'>, 'title'> {
  /** When: a year, a date. With dateTime (the machine-readable value) it is a <time>, without a <span>. */
  time?: ReactNode
  dateTime?: string
  title: ReactNode
  /** The text under the title (children work too). */
  description?: ReactNode
  /** 'done': passed (a filled dot); 'current': now (aria-current); 'upcoming' (default): to come. */
  status?: TimelineStatus
  /**
   * Read after the title for screen readers, since the filled dot is only seen. Defaults to the
   * labels of <Timeline> ("đã qua" for 'done'); the current item is announced by aria-current.
   */
  statusText?: string
}

export function TimelineItem({
  time,
  dateTime,
  title,
  description,
  status = 'upcoming',
  statusText,
  className,
  children,
  ...props
}: TimelineItemProps) {
  const Time = dateTime != null ? 'time' : 'span'
  const provided = useVuiLocale()
  const labels = { ...timelineText[provided ?? 'vi'], ...useContext(LabelsContext) }
  const spoken = statusText ?? (status === 'done' ? labels.done : undefined)
  return (
    <li
      className={cx('vui-timeline-item', className)}
      data-status={status === 'done' ? 'done' : undefined}
      aria-current={status === 'current' ? 'true' : undefined}
      {...props}>
      <span className='vui-timeline-marker' aria-hidden='true' />
      <div className='vui-timeline-content'>
        {time != null && (
          <Time className='vui-timeline-time' dateTime={dateTime}>
            {time}
          </Time>
        )}
        <p className='vui-timeline-title'>
          {title}
          {spoken && <span className='vui-sr-only'>, {spoken}</span>}
        </p>
        {description != null && <p className='vui-timeline-text'>{description}</p>}
        {children}
      </div>
    </li>
  )
}
