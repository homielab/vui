import { cloneElement, isValidElement, type ComponentProps, type ReactElement } from 'react'

import { cx } from '@/registry/vui/lib/vui'

export type IndicatorPlacement =
  | 'top-start'
  | 'top'
  | 'top-end'
  | 'middle-start'
  | 'middle-end'
  | 'bottom-start'
  | 'bottom'
  | 'bottom-end'

export interface IndicatorProps extends ComponentProps<'span'> {
  /**
   * What sits on the edge: a <Badge>, a <Status hideLabel>, a <Tag>. It lets clicks through and comes after
   * children in reading order; when children is a button, put the words in the button and hide the item (aria-hidden).
   */
  item: ReactElement<{ className?: string; 'data-placement'?: string }>
  placement?: IndicatorPlacement
}

/** Puts item on a corner or edge of children: <Indicator item={<Badge>3</Badge>}><Button>Tin họ</Button></Indicator>. */
export function Indicator({ item, placement = 'top-end', className, children, ...props }: IndicatorProps) {
  return (
    <span className={cx('vui-indicator', className)} {...props}>
      {children}
      {isValidElement(item) &&
        cloneElement(item, {
          className: cx('vui-indicator-item', item.props.className),
          'data-placement': placement === 'top-end' ? undefined : placement
        })}
    </span>
  )
}
