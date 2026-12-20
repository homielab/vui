import type { ComponentProps } from 'react'

import { cx } from '@/registry/vui/lib/vui'
import { MERIT_FLOWERS, type MeritFlower } from '@/registry/vui/ui/merit-flowers'

export interface MeritCardProps extends Omit<ComponentProps<'article'>, 'children'> {
  /** The child's name, in script. */
  name: string
  /** The line of praise under the name, e.g. 'Chúc mừng bé ngoan nhất tuần 6' or the class. */
  note?: string
  /** The heading of the card. */
  title?: string
  /** `be-ngoan`: the smiling rainbow flower; `cuc`: daisy; `huong-duong`: sunflowers; `sen`: lotus. */
  flower?: MeritFlower
  /** Colour of the frame, title and name: `vang` (gold) or `sen` (pink). */
  tone?: 'vang' | 'sen'
}

/** Phiếu bé ngoan: the paper merit card a teacher gives a good child, with a flower and the child's name. */
export function MeritCard({ name, note, title = 'Phiếu Bé Ngoan', flower = 'be-ngoan', tone = 'vang', className, ...props }: MeritCardProps) {
  return (
    <article className={cx('vui-merit', className)} data-tone={tone === 'vang' ? undefined : tone} aria-label={`${title}: ${name}`} {...props}>
      <div className='vui-merit-sheet'>
        <p className='vui-merit-title'>{title}</p>
        <svg className='vui-merit-flower' viewBox='0 0 100 110' aria-hidden='true' focusable='false' dangerouslySetInnerHTML={{ __html: MERIT_FLOWERS[flower] }} />
        <p className='vui-merit-name'>{name}</p>
        {note ? <p className='vui-merit-note'>{note}</p> : null}
      </div>
    </article>
  )
}
