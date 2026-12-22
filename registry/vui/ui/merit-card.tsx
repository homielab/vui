import type { ComponentProps } from 'react'

import { LocaleNamed, LocaleText } from '@/registry/vui/lib/locale'
import { meritCardText } from '@/registry/vui/lib/messages'
import { cx } from '@/registry/vui/lib/vui'
import { MERIT_FLOWERS, type MeritFlower } from '@/registry/vui/ui/merit-flowers'

export interface MeritCardProps extends Omit<ComponentProps<'article'>, 'children'> {
  /** The child's name, in script. */
  name: string
  /** The line of praise under the name, e.g. 'Chúc mừng bé ngoan nhất tuần 6' or the class. */
  note?: string
  /** The heading of the card. Default 'Phiếu Bé Ngoan' ('Merit Card' in English). */
  title?: string
  /** `be-ngoan`: the smiling rainbow flower; `cuc`: daisy; `huong-duong`: sunflowers; `sen`: lotus. */
  flower?: MeritFlower
  /** Colour of the frame, title and name: `vang` (gold) or `sen` (pink). */
  tone?: 'vang' | 'sen'
}

/** Phiếu bé ngoan: the paper merit card a teacher gives a good child, with a flower and the child's name. */
export function MeritCard({ name, note, title, flower = 'be-ngoan', tone = 'vang', className, ...props }: MeritCardProps) {
  const { vi, en } = meritCardText
  return (
    <LocaleNamed as='article' className={cx('vui-merit', className)} data-tone={tone === 'vang' ? undefined : tone} names={{ vi: `${title ?? vi.title}: ${name}`, en: `${title ?? en.title}: ${name}` }} {...props}>
      <div className='vui-merit-sheet'>
        <p className='vui-merit-title'>{title ?? <LocaleText vi={vi.title} en={en.title} />}</p>
        <svg className='vui-merit-flower' viewBox='0 0 100 110' aria-hidden='true' focusable='false' dangerouslySetInnerHTML={{ __html: MERIT_FLOWERS[flower] }} />
        <p className='vui-merit-name'>{name}</p>
        {note ? <p className='vui-merit-note'>{note}</p> : null}
      </div>
    </LocaleNamed>
  )
}
