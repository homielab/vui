import type { ComponentProps } from 'react'

import { LocaleNamed } from '@/registry/vui/lib/locale'
import { vnFlagText } from '@/registry/vui/lib/messages'
import { cx } from '@/registry/vui/lib/vui'

export interface VnFlagProps extends Omit<ComponentProps<'svg'>, 'children'> {
  /** Width: a number is pixels, a string any CSS length. The height follows at 2:3. Default 1.5em (one line of text tall). */
  size?: number | string
  /** Read by screen readers. Default 'Cờ Việt Nam' ('Flag of Vietnam' in English). */
  label?: string
  /** Text beside it already names the language or country: hide it from screen readers. */
  decorative?: boolean
}

// The Vietnam flag as the 2013 Constitution (Article 13) and TCVN 2242:1977 draw it: width two thirds of the length, a five-pointed yellow star in the centre, its tips 1/5 of the length from the centre, one tip up. Its colours never follow the theme.
const STAR = 'M15 4L16.347 8.146H20.706L17.18 10.708L18.527 14.854L15 12.292L11.473 14.854L12.82 10.708L9.294 8.146H13.653Z'

/** Cờ đỏ sao vàng, the Vietnam flag: for a language picker or the +84 country code. */
export function VnFlag({ size, label, decorative, className, style, ...props }: VnFlagProps) {
  const shared = {
    viewBox: '0 0 30 20',
    focusable: 'false',
    className: cx('vui-vn-flag', className),
    style: size === undefined ? style : { inlineSize: size, ...style },
    children: (
      <>
        <rect width='30' height='20' fill='#da251d' />
        <path d={STAR} fill='#ff0' />
      </>
    ),
    ...props
  } as const
  if (decorative) return <svg aria-hidden {...shared} />
  return <LocaleNamed as='svg' role='img' names={{ vi: label ?? vnFlagText.vi.label, en: label ?? vnFlagText.en.label }} {...shared} />
}
