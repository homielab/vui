// Tool page "an amount of đồng in words": CurrencyInput + docSoTienVND, with a copy button.
import { useState } from 'react'

import { VuiProvider } from '../../../registry/vui/lib/locale'
import { docSoTienVND } from '../../../registry/vui/lib/vnd'
import { Button } from '../../../registry/vui/ui/button'
import { Checkbox } from '../../../registry/vui/ui/checkbox'
import { CurrencyInput } from '../../../registry/vui/ui/currency-input'

const TEXT = {
  vi: {
    label: 'Số tiền',
    hint: 'Chỉ gõ chữ số, tối đa 15 chữ số.',
    south: 'Đọc "lẻ" thay cho "linh" (cách nói miền Nam)',
    result: 'Bằng chữ',
    empty: 'Nhập số tiền để đọc thành chữ.',
    copy: 'Chép',
    copied: 'Đã chép',
    failed: 'Không chép được, hãy bôi đen rồi chép tay'
  },
  en: {
    label: 'Amount (đồng)',
    hint: 'Digits only, up to 15 of them.',
    south: 'Say "lẻ" instead of "linh" (the Southern way)',
    result: 'In words',
    empty: 'Type an amount to read it in words.',
    copy: 'Copy',
    copied: 'Copied',
    failed: 'Could not copy; select the text and copy it by hand'
  }
}

export default function MoneyTool({ lang = 'vi' }: { lang?: 'vi' | 'en' }) {
  const t = TEXT[lang]
  const [amount, setAmount] = useState<number | null>(null)
  const [south, setSouth] = useState(false)
  const [copied, setCopied] = useState<'no' | 'yes' | 'failed'>('no')
  const words = amount === null ? '' : docSoTienVND(amount, { linh: south ? 'lẻ' : 'linh' })

  async function copy() {
    try {
      await navigator.clipboard.writeText(words)
      setCopied('yes')
    } catch {
      setCopied('failed')
    }
  }

  return (
    <VuiProvider locale={lang}>
      <div className='vui-tool-body'>
        <CurrencyInput
          label={t.label}
          hint={t.hint}
          size='lg'
          words={false}
          value={amount}
          onValueChange={(value) => {
            setAmount(value)
            setCopied('no')
          }}
        />
        <Checkbox
          label={t.south}
          checked={south}
          onChange={(event) => {
            setSouth(event.target.checked)
            setCopied('no')
          }}
        />
        <div className='vui-tool-result'>
          <p className='vui-tool-result-label' id='money-tool-result'>
            {t.result}
          </p>
          <output className='vui-tool-result-value' aria-labelledby='money-tool-result' lang={words ? 'vi' : undefined} data-empty={words ? undefined : ''}>
            {words || t.empty}
          </output>
        </div>
        {words && (
          <div className='vui-tool-actions'>
            <Button variant='secondary' onClick={copy}>
              {t.copy}
            </Button>
            <span role='status' className='vui-tool-status'>
              {copied === 'yes' ? t.copied : copied === 'failed' ? t.failed : ''}
            </span>
          </div>
        )}
      </div>
    </VuiProvider>
  )
}
