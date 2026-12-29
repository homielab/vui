import { useState, type SubmitEvent } from 'react'
import { ApiError, Page, toast } from '@homielab/vui-admin'
import { Button } from '@homielab/vui-react/button'
import { Input } from '@homielab/vui-react/input'
import { Select } from '@homielab/vui-react/select'
import { Switch } from '@homielab/vui-react/switch'

import { api, type Settings } from '../api'
import { locale, setLocale, t, type Locale } from '../text'

export function SettingsPage({ settings }: { settings: Settings }) {
  const [busy, setBusy] = useState(false)

  async function save(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    const values = new FormData(event.currentTarget)
    setBusy(true)
    try {
      await api.put('/settings', { email: values.get('email'), notify: values.has('notify') })
      const language = values.get('language') as Locale
      if (language !== locale) setLocale(language)
      else toast({ title: t.saved, tone: 'success' })
    } catch (error) {
      if (!(error instanceof ApiError)) throw error
      toast({ title: t.notSaved, description: error.message, tone: 'danger' })
    } finally {
      setBusy(false)
    }
  }

  return (
    <Page title={t.settings} description={t.settingsText}>
      <form onSubmit={save} style={{ display: 'grid', gap: 'var(--vui-space-4)', maxInlineSize: '36rem' }}>
        <Select label={t.language} name='language' defaultValue={locale}>
          <option value='vi'>Tiếng Việt</option>
          <option value='en'>English</option>
        </Select>
        <Input label={t.email} name='email' type='email' defaultValue={settings.email} required />
        <Switch label={t.notify} hint={t.notifyHint} name='notify' defaultChecked={settings.notify} />
        <Button type='submit' loading={busy} style={{ justifySelf: 'start' }}>
          {t.save}
        </Button>
      </form>
    </Page>
  )
}
