// Tool page "make a VietQR transfer code": the VietQR component fed by a form. Everything is
// worked out in the browser; nothing typed here is sent anywhere.
import { useState } from 'react'

import { VuiProvider } from '../../../registry/vui/lib/locale'
import { qrCode, VIETQR_MEMO_MAX, vietQRMemo, vietQRPayload } from '../../../registry/vui/lib/vietqr'
import { Button } from '../../../registry/vui/ui/button'
import { CurrencyInput } from '../../../registry/vui/ui/currency-input'
import { Input } from '../../../registry/vui/ui/input'
import { Select } from '../../../registry/vui/ui/select'
import { VietQR } from '../../../registry/vui/ui/vietqr'
import { BANKS } from './banks'

const OTHER = 'other'

const TEXT = {
  vi: {
    bank: 'Ngân hàng',
    choose: 'Chọn ngân hàng',
    other: 'Ngân hàng khác (tự nhập BIN)',
    bin: 'Mã BIN của ngân hàng',
    binHint: '6 chữ số do NAPAS cấp; hỏi ngân hàng của bạn nếu không rõ.',
    binError: 'BIN gồm đúng 6 chữ số.',
    account: 'Số tài khoản',
    accountHint: 'Số tài khoản của chính bạn, 1–19 chữ cái và chữ số.',
    accountError: 'Số tài khoản chỉ gồm chữ cái không dấu và chữ số, tối đa 19 ký tự.',
    name: 'Chủ tài khoản (không bắt buộc)',
    nameHint: 'Chỉ in dưới mã để người chuyển đối chiếu; không nằm trong mã.',
    amount: 'Số tiền (không bắt buộc)',
    amountHint: 'Để trống thì người chuyển tự nhập số tiền.',
    memo: 'Nội dung chuyển khoản (không bắt buộc)',
    memoHint: `Mã chứa nội dung không dấu, tối đa ${VIETQR_MEMO_MAX} ký tự.`,
    memoError: (n: number) => `Nội dung không dấu dài ${n} ký tự, tối đa ${VIETQR_MEMO_MAX}.`,
    empty: 'Chọn ngân hàng và nhập số tài khoản để tạo mã.',
    download: 'Tải ảnh PNG',
    check: 'Trước khi gửi mã cho ai, hãy quét thử bằng ứng dụng ngân hàng của bạn và xem tên chủ tài khoản hiện ra có đúng không.'
  },
  en: {
    bank: 'Bank',
    choose: 'Choose a bank',
    other: 'Another bank (type its BIN)',
    bin: "The bank's BIN",
    binHint: '6 digits given by NAPAS; ask your bank if unsure.',
    binError: 'A BIN is exactly 6 digits.',
    account: 'Account number',
    accountHint: 'Your own account number, 1–19 letters and digits.',
    accountError: 'An account number has only unaccented letters and digits, at most 19.',
    name: 'Account holder (optional)',
    nameHint: 'Only printed under the code so the payer can check it; not part of the code.',
    amount: 'Amount in đồng (optional)',
    amountHint: 'Left empty, the payer types the amount.',
    memo: 'Transfer content (optional)',
    memoHint: `The code carries it without Vietnamese marks, at most ${VIETQR_MEMO_MAX} characters.`,
    memoError: (n: number) => `Without marks the content is ${n} characters; the most is ${VIETQR_MEMO_MAX}.`,
    empty: 'Choose a bank and type the account number to make the code.',
    download: 'Download PNG',
    check: "Before you send the code to anyone, scan it with your own banking app and check the account holder's name it shows."
  }
}

/** The code as a PNG file: dark modules on white with the 4-module margin, whatever the page theme. */
function downloadPng(payload: string, fileName: string) {
  const { size, path } = qrCode(payload)
  const side = size + 8
  const pixels = side * 12
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-4 -4 ${side} ${side}" width="${pixels}" height="${pixels}"><rect x="-4" y="-4" width="${side}" height="${side}" fill="#fff"/><path d="${path}" fill="#000"/></svg>`
  const image = new Image()
  image.onload = () => {
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = pixels
    canvas.getContext('2d')?.drawImage(image, 0, 0)
    canvas.toBlob((blob) => {
      if (!blob) return
      const link = document.createElement('a')
      link.href = URL.createObjectURL(blob)
      link.download = fileName
      link.click()
      URL.revokeObjectURL(link.href)
    }, 'image/png')
  }
  image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
}

export default function VietQRTool({ lang = 'vi' }: { lang?: 'vi' | 'en' }) {
  const t = TEXT[lang]
  const [bank, setBank] = useState('')
  const [otherBin, setOtherBin] = useState('')
  const [account, setAccount] = useState('')
  const [name, setName] = useState('')
  const [amount, setAmount] = useState<number | null>(null)
  const [memo, setMemo] = useState('')

  const bin = bank === OTHER ? otherBin.trim() : bank
  const number = account.replace(/\s+/g, '')
  const content = vietQRMemo(memo)
  const binBad = bank === OTHER && otherBin !== '' && !/^\d{6}$/.test(bin)
  const accountBad = number !== '' && !/^[0-9A-Za-z]{1,19}$/.test(number)
  const memoBad = content.length > VIETQR_MEMO_MAX
  const ready = /^\d{6}$/.test(bin) && number !== '' && !accountBad && !memoBad
  const transfer = { bin, account: number, amount: amount || undefined, memo: content || undefined }

  return (
    <VuiProvider locale={lang}>
      <div className='vui-tool-body vui-tool-split'>
        <form className='vui-tool-form' onSubmit={(event) => event.preventDefault()}>
          <Select label={t.bank} name='bank' autoComplete='off' placeholder={t.choose} value={bank} onChange={(event) => setBank(event.target.value)}>
            {BANKS.map(([code, short, full]) => (
              <option key={code} value={code}>
                {short} · {full}
              </option>
            ))}
            <option value={OTHER}>{t.other}</option>
          </Select>
          {bank === OTHER && (
            <Input
              label={t.bin}
              name='bin'
              inputMode='numeric'
              autoComplete='off'
              maxLength={6}
              hint={t.binHint}
              error={binBad ? t.binError : undefined}
              value={otherBin}
              onChange={(event) => setOtherBin(event.target.value)}
            />
          )}
          <Input
            label={t.account}
            name='account'
            autoComplete='off'
            spellCheck={false}
            hint={t.accountHint}
            error={accountBad ? t.accountError : undefined}
            value={account}
            onChange={(event) => setAccount(event.target.value)}
          />
          <Input label={t.name} name='account-name' autoComplete='off' hint={t.nameHint} value={name} onChange={(event) => setName(event.target.value)} />
          <CurrencyInput label={t.amount} hint={t.amountHint} max={9_999_999_999_999} value={amount} onValueChange={setAmount} />
          <Input
            label={t.memo}
            name='memo'
            autoComplete='off'
            hint={content && content !== memo ? `${t.memoHint} → "${content}"` : t.memoHint}
            error={memoBad ? t.memoError(content.length) : undefined}
            value={memo}
            onChange={(event) => setMemo(event.target.value)}
          />
        </form>
        <div className='vui-tool-output' role='status'>
          {ready ? (
            <>
              <VietQR
                {...transfer}
                bankName={bank === OTHER ? undefined : BANKS.find(([code]) => code === bank)?.[1]}
                accountName={name.trim() || undefined}
              />
              <Button variant='secondary' onClick={() => downloadPng(vietQRPayload(transfer), `vietqr-${number}.png`)}>
                {t.download}
              </Button>
              <p className='vui-tool-note'>{t.check}</p>
            </>
          ) : (
            <p className='vui-tool-empty'>{t.empty}</p>
          )}
        </div>
      </div>
    </VuiProvider>
  )
}
