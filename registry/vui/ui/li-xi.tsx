import type { ComponentProps } from 'react'

import { tien } from '@/registry/vui/lib/vi'
import { cx } from '@/registry/vui/lib/vui'
import { Lotus } from '@/registry/vui/ui/lotus'
import { Seal } from '@/registry/vui/ui/seal'

export interface LiXiProps extends Omit<ComponentProps<'article'>, 'children'> {
  /** The wish on the front. */
  greeting?: string
  /** An amount of đồng, written as 100.000 ₫. Left out: the envelope keeps it to itself. */
  amount?: number
  /** Who gives it, e.g. 'Bà ngoại'. */
  from?: string
  /** What closes the flap: a gold lotus or a seal. */
  mark?: 'lotus' | 'seal'
  /** One or two short lines on the seal. */
  seal?: string | string[]
  /** The word for the envelope at the start of its accessible name. */
  label?: string
}

/** Bao lì xì: the red envelope of Tết, with a wish, a seal or a lotus, and an optional amount. */
export function LiXi({
  greeting = 'Chúc mừng năm mới',
  amount,
  from,
  mark = 'lotus',
  seal = 'Tết',
  label = 'Bao lì xì',
  className,
  ...props
}: LiXiProps) {
  return (
    <article className={cx('vui-li-xi', className)} aria-label={`${label}: ${greeting}`} {...props}>
      <div className='vui-li-xi-paper'>
        <div className='vui-li-xi-mark'>
          {mark === 'seal' ? (
            <Seal size='lg' decorative>
              {seal}
            </Seal>
          ) : (
            <Lotus simple />
          )}
        </div>
        <p className='vui-li-xi-greeting'>{greeting}</p>
        {amount === undefined ? null : <p className='vui-li-xi-amount'>{tien(amount)}</p>}
        {from ? <p className='vui-li-xi-from'>{from}</p> : null}
      </div>
    </article>
  )
}
