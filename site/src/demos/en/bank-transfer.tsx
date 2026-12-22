import { useState } from 'react'

import { BankTransfer } from '@/components/bank-transfer'
import { Button } from '@/components/ui/button'

const inMinutes = (n: number) => Date.now() + n * 60_000

export default function BankTransferDemo() {
  const [received, setReceived] = useState(false)
  const [expiresAt, setExpiresAt] = useState(() => inMinutes(15))
  return (
    <div style={{ display: 'grid', gap: 'var(--vui-space-4)', inlineSize: '100%' }}>
      <BankTransfer
        bin='970415'
        bankName='VietinBank'
        account='CT1111'
        accountName='BAN VAN DONG CUU TRO TRUNG UONG'
        amount={1150200}
        memo='DH2012'
        expiresAt={expiresAt}
        status={received ? 'received' : 'waiting'}
        receivedMessage='Hàng Quê đang gói đơn DH2012 và sẽ nhắn khi giao.'
        expiredActions={
          <Button variant='secondary' onClick={() => setExpiresAt(inMinutes(15))}>
            Giữ đơn thêm 15 phút
          </Button>
        }
      />
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--vui-space-2)', justifyContent: 'center' }}>
        <Button variant='quiet' onClick={() => setReceived(!received)}>
          {received ? 'Try: wait again' : 'Try: the money is in'}
        </Button>
        {!received && (
          <Button variant='quiet' onClick={() => setExpiresAt(Date.now() + 3000)}>
            Try: 3 seconds left
          </Button>
        )}
      </div>
    </div>
  )
}
