import type { ComponentProps, ReactNode } from 'react'

import { cx } from '@/registry/vui/lib/vui'

export type AccordionProps = ComponentProps<'div'>

/** A list of sections that open and close: FAQs, long settings. Native <details>, no script. */
export function Accordion({ className, ...props }: AccordionProps) {
  return <div className={cx('vui-accordion', className)} {...props} />
}

export interface AccordionItemProps extends Omit<ComponentProps<'details'>, 'title'> {
  title: ReactNode
  /** Items with the same name: opening one closes the others. */
  name?: string
  /**
   * The title is a heading of this level (default 3), so the item shows in the page outline:
   * pick the level the page needs. false: plain text, no heading.
   */
  headingLevel?: 2 | 3 | 4 | 5 | 6 | false
}

export function AccordionItem({ title, headingLevel = 3, className, children, ...props }: AccordionItemProps) {
  const Heading = headingLevel ? (`h${headingLevel}` as const) : null
  return (
    <details className={cx('vui-accordion-item', className)} {...props}>
      <summary>{Heading ? <Heading>{title}</Heading> : title}</summary>
      <div className='vui-accordion-body'>{children}</div>
    </details>
  )
}
