import type { ComponentProps, ReactNode } from 'react'

import { cx } from '@/registry/vui/lib/vui'
import type { MotifName } from '@/registry/vui/ui/motif'

export interface CardProps extends Omit<ComponentProps<'article'>, 'title'> {
  /** The card's heading. (For a native tooltip, put `title` on an element inside.) */
  title?: ReactNode
  /** Heading level of the title, to fit the page outline. */
  headingLevel?: 2 | 3 | 4 | 5 | 6
  /** Optional motif band across the top. Use one motif per list. Needs @homielab/vui/patterns.css. */
  motif?: MotifName
  /** Colour of the motif band: only has an effect together with `motif`. */
  tone?: 'primary' | 'accent' | 'success' | 'info' | 'highlight'
  /** sm: less padding and a smaller title, for many cards on a working screen. */
  size?: 'sm' | 'md'
}

export function Card({
  title,
  headingLevel = 3,
  motif,
  tone = 'primary',
  size,
  className,
  children,
  ...props
}: CardProps) {
  const Heading = `h${headingLevel}` as const
  return (
    <article className={cx('vui-card', className)} data-size={size === 'sm' ? 'sm' : undefined} {...props}>
      {motif && (
        <div className='vui-card-band' aria-hidden='true' data-tone={tone === 'primary' ? undefined : tone}>
          <div className={`vui-motif vui-motif-${motif}`} />
        </div>
      )}
      <div className='vui-card-body'>
        {title && <Heading className='vui-card-title'>{title}</Heading>}
        {children}
      </div>
    </article>
  )
}
