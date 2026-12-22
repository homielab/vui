// A copy button for the tool pages; says whether it worked. Give it a `key` of the text so
// "Copied" goes away when the text changes.
import { useState } from 'react'

import { Button } from '../../../registry/vui/ui/button'

const TEXT = {
  vi: { copied: 'Đã chép', failed: 'Không chép được, hãy bôi đen rồi chép tay' },
  en: { copied: 'Copied', failed: 'Could not copy; select the text and copy it by hand' }
}

export function CopyButton({ text, label, lang }: { text: string; label: string; lang: 'vi' | 'en' }) {
  const [state, setState] = useState<'idle' | 'copied' | 'failed'>('idle')

  async function copy() {
    try {
      await navigator.clipboard.writeText(text)
      setState('copied')
    } catch {
      setState('failed')
    }
  }

  return (
    <div className='vui-tool-actions'>
      <Button variant='secondary' onClick={copy}>
        {label}
      </Button>
      <span role='status' className='vui-tool-status'>
        {state === 'idle' ? '' : TEXT[lang][state]}
      </span>
    </div>
  )
}
