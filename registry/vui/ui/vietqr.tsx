import type { ComponentProps, ReactNode } from 'react'

import { qrCode, vietQRMemo, vietQRPayload } from '@/registry/vui/lib/vietqr'
import { cx } from '@/registry/vui/lib/vui'

export interface VietQRLabels {
  /** Starts the code's text alternative. */
  code: string
  bank: string
  account: string
  accountName: string
  amount: string
  memo: string
  /** Shown in place of the code when the props cannot make one, such as an empty account. */
  invalid: string
}

const LABELS: VietQRLabels = {
  code: 'Mã QR chuyển khoản',
  bank: 'Ngân hàng',
  account: 'Số tài khoản',
  accountName: 'Chủ tài khoản',
  amount: 'Số tiền',
  memo: 'Nội dung',
  invalid: 'Không tạo được mã QR: thông tin chuyển khoản chưa đúng.',
}

export interface VietQRProps extends Omit<ComponentProps<'figure'>, 'children' | 'title'> {
  /** The bank's 6-digit BIN as NAPAS lists it, such as `970415` (VietinBank). */
  bin: string
  /** The bank's name, shown in the details and read with the code. Without it the BIN is shown. */
  bankName?: string
  /** Account number, 1–19 letters and digits. */
  account: string
  /** The account holder, shown so the person can check it against what their app says. Not part of the code. */
  accountName?: string
  /** Whole đồng. Left out: the person types the amount in their app. */
  amount?: number
  /** Transfer content; the code carries it without Vietnamese marks, and so do the details. */
  memo?: string
  /** `account` is a card number. */
  card?: boolean
  /** A line above the details, such as what the money is for. */
  title?: ReactNode
  /** `false` hides the rows under the code; the code's text alternative still names them. */
  details?: boolean
  /** The words of the rows and of the text alternative; Vietnamese by default. */
  labels?: Partial<VietQRLabels>
}

/** A bank transfer as a VietQR code, made in the browser, with the same details in words under it. */
export function VietQR({
  bin,
  bankName,
  account,
  accountName,
  amount,
  memo,
  card,
  title,
  details = true,
  labels,
  className,
  ...props
}: VietQRProps) {
  const l = { ...LABELS, ...labels }
  // Props that cannot make a code (an empty account, amount 0) show a note instead of breaking the page
  let code: { size: number; path: string } | null = null
  try {
    code = qrCode(vietQRPayload({ bin, account, amount, memo, card }))
  } catch (error) {
    console.error(error)
  }
  const rows: [string, string, string?][] = [[l.bank, bankName ?? bin], [l.account, account]]
  if (accountName) rows.push([l.accountName, accountName])
  if (amount !== undefined) rows.push([l.amount, `${new Intl.NumberFormat('vi-VN').format(amount)} ₫`, 'vui-vietqr-amount'])
  const content = memo ? vietQRMemo(memo) : ''
  if (content) rows.push([l.memo, content])
  return (
    <figure className={cx('vui-vietqr', className)} {...props}>
      {code ? (
        <svg
          className='vui-vietqr-code'
          role='img'
          aria-label={`${l.code}: ${rows.map(([, value]) => value).join(', ')}`}
          viewBox={`-4 -4 ${code.size + 8} ${code.size + 8}`}
        >
          <path d={code.path} />
        </svg>
      ) : (
        <p className='vui-vietqr-code vui-vietqr-invalid' role='alert'>
          {l.invalid}
        </p>
      )}
      {(title || details) && (
        <figcaption>
          {title && <p className='vui-vietqr-title'>{title}</p>}
          {details && (
            <dl className='vui-vietqr-details'>
              {rows.map(([name, value, valueClass]) => (
                <div className='vui-vietqr-row' key={name}>
                  <dt>{name}</dt>
                  <dd className={valueClass}>{value}</dd>
                </div>
              ))}
            </dl>
          )}
        </figcaption>
      )}
    </figure>
  )
}
