import type { ComponentProps } from 'react'

import { LocaleNamed } from '@/registry/vui/lib/locale'
import { cauDoiText } from '@/registry/vui/lib/messages'
import { cx } from '@/registry/vui/lib/vui'

export interface CauDoiProps extends Omit<ComponentProps<'div'>, 'children'> {
  /** The two parallel lines, the opening one first: ['Thịt mỡ, dưa hành, câu đối đỏ', 'Cây nêu, tràng pháo, bánh chưng xanh']. */
  lines: [string, string]
  /** Hoành phi: a few words on the board across the top. */
  top?: string
  /** Hang the opening line on the right, as with lines in Hán or Nôm script. */
  rightFirst?: boolean
  /** Accessible name of the pair. Default 'Câu đối' ('Parallel lines' in English). */
  label?: string
}

/** Câu đối: two parallel lines on red paper, set one word under another and read as two sentences. */
export function CauDoi({ lines, top, rightFirst, label, className, ...props }: CauDoiProps) {
  return (
    <LocaleNamed as='div' role='group' names={{ vi: label ?? cauDoiText.vi.label, en: label ?? cauDoiText.en.label }} className={cx('vui-cau-doi', className)} data-right-first={rightFirst ? '' : undefined} {...props}>
      {top ? <p className='vui-cau-doi-top'>{top}</p> : null}
      <p className='vui-cau-doi-line'>{lines[0]}</p>
      <p className='vui-cau-doi-line'>{lines[1]}</p>
    </LocaleNamed>
  )
}
