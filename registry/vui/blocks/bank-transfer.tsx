'use client'

import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from 'react'

import { vietQRMemo } from '@/registry/vui/lib/vietqr'
import { formatVND } from '@/registry/vui/lib/vnd'
import { Alert } from '@/registry/vui/ui/alert'
import { Button } from '@/registry/vui/ui/button'
import { Card, type CardProps } from '@/registry/vui/ui/card'
import { Countdown, type CountdownUnit } from '@/registry/vui/ui/countdown'
import { Status } from '@/registry/vui/ui/status'
import { VietQR } from '@/registry/vui/ui/vietqr'

export interface BankTransferProps extends Omit<CardProps, 'children' | 'motif' | 'tone'> {
  /** The bank's 6-digit BIN as NAPAS lists it, such as `970415` (VietinBank). */
  bin: string
  bankName: string
  account: string
  accountName: string
  /** Whole đồng. */
  amount: number
  /** What tells this order from the others, such as `DH2012`. Shown and copied without Vietnamese marks, as the code carries it. */
  memo: string
  /** `received` once your server has seen the money: this block never checks a bank account. */
  status?: 'waiting' | 'received'
  /** The order is held until then; left out, there is no countdown. Past it, the code goes away. */
  expiresAt?: Date | number
  /** The parts of the countdown; the first holds everything above it. */
  countdownUnits?: CountdownUnit[]
  /** Called once when the hold runs out while waiting, or at once when it already has. */
  onExpire?: () => void
  /** Shown once the money is in; a sentence by default. */
  receivedMessage?: ReactNode
  /** Buttons or links once the hold has run out, such as "Đặt lại". */
  expiredActions?: ReactNode
  /** A line under the rows. */
  note?: ReactNode
}

/** True once the clock passes `to`; false on the server and while hydrating. */
function usePast(to: number | undefined) {
  const subscribe = useCallback(
    (changed: () => void) => {
      let timer: ReturnType<typeof setTimeout>
      const arm = () => {
        const left = (to ?? 0) - Date.now()
        if (left <= 0) return changed()
        // A longer timeout than this overflows and fires at once
        timer = setTimeout(arm, Math.min(left, 2 ** 31 - 1))
      }
      if (to !== undefined) arm()
      return () => clearTimeout(timer)
    },
    [to]
  )
  return useSyncExternalStore(subscribe, () => to !== undefined && Date.now() >= to, () => false)
}

/**
 * Paying by bank transfer: a VietQR code beside the same details in rows, each with a copy button
 * for someone paying on the phone they are reading this on. It only shows the details: matching the money
 * to the order is your server's work; tell it with `status`.
 */
export function BankTransfer({
  bin,
  bankName,
  account,
  accountName,
  amount,
  memo,
  status = 'waiting',
  expiresAt,
  countdownUnits = ['minutes', 'seconds'],
  onExpire,
  receivedMessage = 'Bạn không cần làm gì thêm.',
  expiredActions,
  note = 'Đang xem trên chính điện thoại dùng để trả tiền? Chép từng dòng rồi dán vào app ngân hàng.',
  title = 'Chuyển khoản để hoàn tất đơn',
  headingLevel = 2,
  style,
  ...props
}: BankTransferProps) {
  const past = usePast(expiresAt === undefined ? undefined : Number(expiresAt))
  const received = status === 'received'
  const expired = past && !received
  const expire = useRef(onExpire)
  useEffect(() => {
    expire.current = onExpire
  })
  useEffect(() => {
    if (expired) expire.current?.()
  }, [expired])

  const [copied, setCopied] = useState<{ name: string; ok: boolean } | null>(null)
  const content = vietQRMemo(memo)
  // What is shown, and what goes to the clipboard: a bank app wants the amount as bare digits
  const rows: { name: string; shown: string; value: string; strong?: boolean }[] = [
    { name: 'Ngân hàng', shown: bankName, value: bankName },
    { name: 'Số tài khoản', shown: account, value: account },
    { name: 'Chủ tài khoản', shown: accountName, value: accountName },
    { name: 'Số tiền', shown: formatVND(amount), value: String(amount), strong: true },
    { name: 'Nội dung', shown: content, value: content }
  ]
  async function copy({ name, value }: { name: string; value: string }) {
    try {
      await navigator.clipboard.writeText(value)
      setCopied({ name, ok: true })
    } catch {
      setCopied({ name, ok: false })
    }
  }

  return (
    <Card
      title={title}
      headingLevel={headingLevel}
      style={{ inlineSize: '100%', maxInlineSize: '44rem', marginInline: 'auto', ...style }}
      {...props}>
      <div style={{ display: 'grid', gap: 'var(--vui-space-4)', marginBlockStart: 'var(--vui-space-3)' }}>
        {/* Always there, so a change of state is read out; the countdown stays outside it */}
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'baseline', justifyContent: 'space-between', gap: 'var(--vui-space-2) var(--vui-space-4)' }}>
          <div role='status' style={{ flex: received || expired ? '1 1 100%' : undefined }}>
            {received ? (
              <Alert tone='success' title={`Đã nhận ${formatVND(amount)}`}>
                {receivedMessage}
              </Alert>
            ) : expired ? (
              <Alert tone='accent' title='Đã hết thời gian giữ đơn' actions={expiredActions}>
                Đừng chuyển tiền theo thông tin này nữa. Nếu đã chuyển rồi, hãy liên hệ nơi bán và gửi kèm biên lai.
              </Alert>
            ) : (
              <Status tone='accent'>Đang chờ chuyển khoản</Status>
            )}
          </div>
          {expiresAt !== undefined && !received && !expired && (
            <div>
              <span aria-hidden='true'>Giữ đơn trong </span>
              <Countdown to={expiresAt} units={countdownUnits} variant='inline' label='Thời gian giữ đơn còn lại' />
            </div>
          )}
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'start', justifyContent: 'center', gap: 'var(--vui-space-4) var(--vui-space-5)' }}>
          {!received && !expired && (
            <VietQR
              bin={bin}
              bankName={bankName}
              account={account}
              accountName={accountName}
              amount={amount}
              memo={memo}
              details={false}
              style={{ flex: '0 1 15rem' }}
            />
          )}
          <div style={{ flex: '1 1 17rem', minInlineSize: 0, display: 'grid', gap: 'var(--vui-space-2)' }}>
            <dl className='vui-vietqr-details'>
              {rows
                .filter((row) => row.shown)
                .map((row) => (
                  <div className='vui-vietqr-row' key={row.name} style={{ alignItems: 'center' }}>
                    <dt style={{ flex: 'none' }}>{row.name}</dt>
                    <dd style={{ display: 'flex', alignItems: 'center', gap: 'var(--vui-space-2)', marginInlineStart: 'auto' }} className={row.strong ? 'vui-vietqr-amount' : undefined}>
                      <span>{row.shown}</span>
                      <Button
                        variant='secondary'
                        size='sm'
                        // Not disabled: the button just pressed would lose focus when the hold runs out
                        aria-disabled={expired || undefined}
                        style={{ flex: 'none', minInlineSize: '5.5rem' }}
                        onClick={() => copy(row)}>
                        {copied?.ok && copied.name === row.name ? 'Đã chép' : 'Chép'}
                        <span className='vui-sr-only'> {row.name.toLocaleLowerCase('vi')}</span>
                      </Button>
                    </dd>
                  </div>
                ))}
            </dl>
            <p role='status' className={copied && !copied.ok ? undefined : 'vui-sr-only'} style={{ margin: 0 }}>
              {copied &&
                (copied.ok
                  ? `Đã chép ${copied.name.toLocaleLowerCase('vi')}.`
                  : `Không chép được ${copied.name.toLocaleLowerCase('vi')}. Hãy bôi đen rồi chép tay.`)}
            </p>
            {note && !received && !expired && (
              <p className='vui-card-text'>
                {note}
              </p>
            )}
          </div>
        </div>
      </div>
    </Card>
  )
}
