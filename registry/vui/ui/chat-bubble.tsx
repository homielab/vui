import type { ComponentProps, ReactNode } from 'react'

import { cx } from '@/registry/vui/lib/vui'

export interface ChatBubbleProps extends ComponentProps<'div'> {
  /** 'end' for the reader's own messages. Sides follow the writing direction. */
  side?: 'start' | 'end'
  /** An <Avatar decorative /> when the name is written, or one with a name when it is not. */
  avatar?: ReactNode
  /** Who wrote it, above the bubble. */
  name?: ReactNode
  /** When, beside the name, e.g. '21:14'. */
  time?: ReactNode
  /** Machine-readable time for the <time> element. */
  dateTime?: string
  /** Under the bubble, in words: 'Đã gửi', 'Đã xem', 'Chưa gửi được'. */
  status?: ReactNode
}

/** One message in a conversation: <ChatBubble name='Nguyễn Văn An' time='21:14'>Nhà mình gói bánh chưng chưa?</ChatBubble>. */
export function ChatBubble({ side = 'start', avatar, name, time, dateTime, status, className, children, ...props }: ChatBubbleProps) {
  return (
    <div className={cx('vui-chat', className)} data-side={side === 'end' ? 'end' : undefined} {...props}>
      {avatar ? <span className='vui-chat-avatar'>{avatar}</span> : null}
      {name || time ? (
        <div className='vui-chat-header'>
          {name}
          {time ? <time dateTime={dateTime}>{time}</time> : null}
        </div>
      ) : null}
      <div className='vui-chat-bubble'>{children}</div>
      {status ? <div className='vui-chat-footer'>{status}</div> : null}
    </div>
  )
}

export type ChatListProps = ComponentProps<'ol'>

/** A conversation: an ordered list of messages. Wrap each <ChatBubble> in an <li>. */
export function ChatList({ className, ...props }: ChatListProps) {
  return <ol role='list' className={cx('vui-chat-list', className)} {...props} />
}
