'use client'

import { useEffect, useRef, type ComponentProps } from 'react'

import { useVuiLocale } from '@/registry/vui/lib/locale'
import { spinnerText } from '@/registry/vui/lib/messages'
import { cx } from '@/registry/vui/lib/vui'

export interface SpinnerProps extends ComponentProps<'span'> {
  /** Read by screen readers. Default 'Đang tải' ('Loading' in English). */
  label?: string
  size?: 'sm' | 'md' | 'lg'
  /** Shape: `ring` (default), `trong-dong` (the star of a Đông Sơn drum, light moving round its rays), `hoa-thi` (the four-petal flower, turning a quarter at a time), `den-keo-quan` (the Mid-Autumn lantern, figures filing round inside it), `chong-chong` (the paper pinwheel). */
  variant?: 'ring' | 'trong-dong' | 'hoa-thi' | 'den-keo-quan' | 'chong-chong'
}

/** Something is loading and will be ready soon. Over about 2 seconds, prefer Skeleton or Progress. */
export function Spinner({ label, size = 'md', variant = 'ring', className, ...props }: SpinnerProps) {
  const provided = useVuiLocale()
  const spoken = label ?? spinnerText[provided ?? 'vi'].label
  // A status region is read when its text changes, not when it arrives with its text:
  // mount it empty, then write the label into the DOM after paint.
  const text = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    if (text.current) text.current.textContent = spoken
  }, [spoken])
  return (
    <span role='status' className={cx('vui-spinner-wrap', className)} {...props}>
      <span
        className='vui-spinner'
        data-size={size === 'md' ? undefined : size}
        data-variant={variant === 'ring' ? undefined : variant}
        aria-hidden='true'
      />
      <span ref={text} className='vui-sr-only' />
    </span>
  )
}
