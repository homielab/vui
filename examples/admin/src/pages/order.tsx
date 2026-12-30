import { useRef, useState, type SubmitEvent } from 'react'
import { ApiError, FieldGrid, Page, SaveBar, StatusBadge, toast, useBreadcrumb, useConfirm, useFormat } from '@homielab/vui-admin'
import { Alert } from '@homielab/vui-react/alert'
import { Button } from '@homielab/vui-react/button'
import { Input } from '@homielab/vui-react/input'
import { Select } from '@homielab/vui-react/select'
import { Textarea } from '@homielab/vui-react/textarea'
import { useNavigate } from '@tanstack/react-router'

import { api, type Order } from '../api'
import { t } from '../text'
import { STATUS } from './orders'

export function OrderPage({ order }: { order: Order }) {
  const { id } = order
  const format = useFormat()
  const confirm = useConfirm()
  const navigate = useNavigate()
  const [dirty, setDirty] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<ApiError | null>(null)
  const form = useRef<HTMLFormElement>(null)
  useBreadcrumb([{ label: t.order(id) }])

  function leave(done: string) {
    toast.success(done)
    return navigate({ to: '/orders' })
  }

  async function save(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    const values = Object.fromEntries(new FormData(event.currentTarget))
    if (!(await confirm({ title: t.saveQuestion(id), description: t.saveText, confirmLabel: t.save }))) return
    setBusy(true)
    setError(null)
    try {
      await api.patch(`/orders/${id}`, values)
      setDirty(false)
      await leave(t.saved)
    } catch (problem) {
      // What the server refuses shows in the form
      if (!(problem instanceof ApiError)) throw problem
      setError(problem)
    } finally {
      setBusy(false)
    }
  }

  async function cancel() {
    const answer = await confirm({
      title: t.cancelQuestion(id),
      description: t.cancelText,
      confirmLabel: t.cancelOrder,
      cancelLabel: t.keepOrder,
      tone: 'danger',
      reason: 'required',
      reasonLabel: t.reason,
      maxReason: 200,
      // The question stays open until this is done, and says why when it fails
      onConfirm: (reason) => api.post(`/orders/${id}/cancel`, { reason })
    })
    if (answer) await leave(t.cancelled)
  }

  const closed = order.status === 'cancelled'
  return (
    <Page
      title={t.order(id)}
      description={`${t.items[order.item]} · ${format.vnd(order.total)} · ${format.dateTime(order.created_at)}`}
      actions={<StatusBadge status={order.status} map={STATUS} />}>
      {closed && <Alert>{t.cancelledText}</Alert>}
      {error && Object.keys(error.fields).length === 0 && (
        <Alert tone='danger' live title={t.notSaved}>
          {error.message}
        </Alert>
      )}
      <form ref={form} onSubmit={save} onInput={() => setDirty(true)} onReset={() => setDirty(false)} style={{ maxInlineSize: '48rem' }}>
        <fieldset disabled={closed} style={{ display: 'grid', gap: 'var(--vui-space-4)', minInlineSize: 0, margin: 0, padding: 0, border: 0 }}>
          <FieldGrid>
            <Input label={t.buyer} name='buyer' defaultValue={order.buyer} required />
            <Input label={t.phone} name='phone' type='tel' defaultValue={order.phone} error={error?.fields.phone} required />
          </FieldGrid>
          <Input label={t.address} name='address' defaultValue={order.address} required />
          {!closed && (
            <Select label={t.status} name='status' defaultValue={order.status}>
              <option value='new'>{t.statuses.new}</option>
              <option value='packed'>{t.statuses.packed}</option>
              <option value='sent'>{t.statuses.sent}</option>
            </Select>
          )}
          <Textarea label={t.note} name='note' defaultValue={order.note} rows={3} />
          {!closed && (
            <SaveBar dirty={dirty} saving={busy} saveLabel={t.save} onDiscard={() => form.current?.reset()}>
              <Button variant='quiet' onClick={cancel} disabled={busy}>
                {t.cancelOrder}
              </Button>
            </SaveBar>
          )}
        </fieldset>
      </form>
    </Page>
  )
}
