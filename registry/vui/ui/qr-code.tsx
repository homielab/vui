import type { ComponentProps, CSSProperties, ReactNode } from 'react'

import { LocaleText } from '@/registry/vui/lib/locale'
import { qrCodeText } from '@/registry/vui/lib/messages'
import { qrCode } from '@/registry/vui/lib/vietqr'
import { cx } from '@/registry/vui/lib/vui'

export interface QrCodeProps extends Omit<
  ComponentProps<'svg'>,
  'children' | 'viewBox'
> {
  /** What the code holds: an address, a text. Up to 412 bytes; a short one makes a code that scans from further away. */
  value: string
  /** What scanning it does: 'Mở trang tải ứng dụng'. Read out in place of the picture. */
  label: string
  /** Width and height: a number is pixels, a string any CSS length. */
  size?: number | string
  /** Shown when the text does not fit. */
  fallback?: ReactNode
}

/** Any text as a QR code, drawn without a server. To take a bank transfer, use VietQR. */
export function QrCode({
  value,
  label,
  size = 160,
  fallback,
  className,
  style,
  ...props
}: QrCodeProps) {
  let code: ReturnType<typeof qrCode> | null = null
  try {
    if (value) code = qrCode(value)
  } catch (error) {
    console.error(error)
  }
  const length = typeof size === 'number' ? `${size}px` : size
  const sized = { ...style, '--vui-qr-size': length } as CSSProperties
  if (!code) {
    return (
      <span
        className={cx('vui-qr-code', className)}
        data-empty=''
        style={sized}>
        {fallback ?? (
          <LocaleText vi={qrCodeText.vi.invalid} en={qrCodeText.en.invalid} />
        )}
      </span>
    )
  }
  return (
    // Four modules of white around it: scanners need them
    <svg
      className={cx('vui-qr-code', className)}
      role='img'
      aria-label={label}
      viewBox={`-4 -4 ${code.size + 8} ${code.size + 8}`}
      style={sized}
      {...props}>
      <path d={code.path} />
    </svg>
  )
}
