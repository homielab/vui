'use client'

import { useRef, type ReactNode } from 'react'

import { docSoTienVND, formatVND } from '@/registry/vui/lib/vnd'
import { Button } from '@/registry/vui/ui/button'
import { Card, type CardProps } from '@/registry/vui/ui/card'
import { Seal } from '@/registry/vui/ui/seal'
import { Table } from '@/registry/vui/ui/table'

export interface InvoiceParty {
  name: string
  address?: string
  /** Mã số thuế. */
  taxCode?: string
  phone?: string
}

export interface InvoiceItem {
  id: string
  name: string
  /** What is counted: chiếc, gói, kg. */
  unit?: string
  quantity: number
  /** Đồng for one, before tax. */
  price: number
}

/** What an invoice comes to, each line and the tax rounded to whole đồng. `taxRate` is in per cent: 8 is 8%. */
export function invoiceTotals(items: Pick<InvoiceItem, 'quantity' | 'price'>[], taxRate = 0) {
  const subtotal = items.reduce((sum, item) => sum + Math.round(item.quantity * item.price), 0)
  const tax = Math.round((subtotal * taxRate) / 100)
  return { subtotal, tax, total: subtotal + tax }
}

/**
 * The print rules, scoped to the invoice: A4, dark ink on white paper whatever the theme, no buttons, rows kept
 * whole. While data-invoice-printing is set (the print button does it) the rest of the page stays off the paper.
 */
export const INVOICE_PRINT_CSS = `
@page vui-invoice { size: A4; margin: 14mm; }
@media print {
  [data-invoice] {
    page: vui-invoice;
    color-scheme: light;
    --vui-color-bg-raised: Canvas;
    --vui-color-bg-fill: transparent;
    --vui-color-text-default: var(--vui-color-then-950);
    --vui-color-text-muted: var(--vui-color-then-700);
    --vui-color-border-default: var(--vui-color-then-300);
    --vui-color-border-strong: var(--vui-color-then-700);
    max-inline-size: none !important;
    border: 0;
    box-shadow: none;
    color: var(--vui-color-text-default);
  }
  [data-invoice] > .vui-card-body { padding: 0; }
  [data-invoice] [data-invoice-actions] { display: none !important; }
  [data-invoice] .vui-table-wrap { overflow: visible; }
  [data-invoice] :is(tr, [data-invoice-keep]) { break-inside: avoid; }
  [data-invoice] .vui-seal { margin-inline-start: 4px; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  body:has([data-invoice-printing]) :not(:has([data-invoice-printing]), [data-invoice-printing], [data-invoice-printing] *) { display: none !important; }
  :has([data-invoice-printing]) {
    display: block !important;
    inline-size: auto !important;
    max-inline-size: none !important;
    min-block-size: 0 !important;
    margin: 0 !important;
    padding: 0 !important;
    border: 0 !important;
    background: none !important;
  }
}`

export interface InvoiceProps extends Omit<CardProps, 'children' | 'motif' | 'tone'> {
  /** The invoice's own number, such as `HD-2012`. */
  number: string
  /** `2026-12-20`. */
  date: string
  seller: InvoiceParty
  buyer: InvoiceParty
  items: InvoiceItem[]
  /** VAT in per cent, on the whole; 0 leaves the row out. */
  taxRate?: number
  /** Puts the red seal "Đã thanh toán" by the total. */
  paid?: boolean
  note?: ReactNode
  /** Buttons beside "In hoá đơn"; they are never printed. */
  actions?: ReactNode
}

const SUM = { display: 'flex', flexWrap: 'wrap', alignItems: 'baseline', justifyContent: 'space-between', gap: '0 var(--vui-space-4)' } as const
const NUMBER = new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 3 })

function Party({ label, party }: { label: string; party: InvoiceParty }) {
  const rows = [
    ['Địa chỉ', party.address],
    ['Mã số thuế', party.taxCode],
    ['Điện thoại', party.phone]
  ].filter(([, value]) => value)
  return (
    <div style={{ minInlineSize: 0, overflowWrap: 'anywhere' }}>
      <p className='vui-card-text'>{label}</p>
      <p style={{ margin: 0, fontWeight: 'var(--vui-font-weight-semibold)' }}>{party.name}</p>
      {rows.map(([name, value]) => (
        <p key={name} className='vui-card-text'>
          {name}: {value}
        </p>
      ))}
    </div>
  )
}

/**
 * An invoice to read, print or save as PDF: seller and buyer, the goods, the tax and the total in figures and
 * in words. It is not a "hoá đơn điện tử": those are made with e-invoice software and sent to the tax authority.
 */
export function Invoice({
  number,
  date,
  seller,
  buyer,
  items,
  taxRate = 0,
  paid,
  note,
  actions,
  title = 'Hoá đơn bán hàng',
  headingLevel = 2,
  style,
  ...props
}: InvoiceProps) {
  const root = useRef<HTMLDivElement>(null)
  const { subtotal, tax, total } = invoiceTotals(items, taxRate)
  const print = () => {
    const card = root.current?.closest('[data-invoice]')
    card?.setAttribute('data-invoice-printing', '')
    // print() returns at once on some phones: the mark stays until the paper is done
    addEventListener('afterprint', () => card?.removeAttribute('data-invoice-printing'), { once: true })
    window.print()
  }
  const sums: [string, number][] = taxRate
    ? [
        ['Cộng tiền hàng', subtotal],
        [`Thuế GTGT (${NUMBER.format(taxRate)}%)`, tax]
      ]
    : []

  return (
    <Card
      data-invoice=''
      title={title}
      headingLevel={headingLevel}
      style={{ inlineSize: '100%', maxInlineSize: '48rem', marginInline: 'auto', ...style }}
      {...props}>
      <style>{INVOICE_PRINT_CSS}</style>
      <div ref={root} style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 'var(--vui-space-4)' }}>
        <p className='vui-card-text'>
          Số {number} · Ngày <time dateTime={date}>{date.split('-').reverse().join('/')}</time>
        </p>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 14rem), 1fr))', gap: 'var(--vui-space-4)' }}>
          <Party label='Bên bán' party={seller} />
          <Party label='Bên mua' party={buyer} />
        </div>
        <Table caption='Hàng hoá' density='compact'>
          <thead>
            <tr>
              <th scope='col'>Tên hàng</th>
              <th scope='col'>Đơn vị</th>
              <th scope='col' data-align='end'>
                Số lượng
              </th>
              <th scope='col' data-align='end'>
                Đơn giá
              </th>
              <th scope='col' data-align='end'>
                Thành tiền
              </th>
            </tr>
          </thead>
          <tbody>
            {items.map((item) => (
              <tr key={item.id}>
                <th scope='row' style={{ whiteSpace: 'normal', minInlineSize: '8rem' }}>
                  {item.name}
                </th>
                <td>{item.unit}</td>
                <td data-align='end'>{NUMBER.format(item.quantity)}</td>
                <td data-align='end'>{formatVND(item.price)}</td>
                <td data-align='end'>{formatVND(Math.round(item.quantity * item.price))}</td>
              </tr>
            ))}
          </tbody>
        </Table>
        <div data-invoice-keep='' style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 'var(--vui-space-4)' }}>
          {paid && (
            <Seal size='lg' label='Đã thanh toán' style={{ fontSize: 'var(--vui-font-size-small)' }}>
              {['Đã', 'thanh', 'toán']}
            </Seal>
          )}
          <dl style={{ flex: '0 1 20rem', minInlineSize: 0, display: 'grid', gap: 'var(--vui-space-1)', margin: 0, marginInlineStart: 'auto', fontVariantNumeric: 'tabular-nums' }}>
            {sums.map(([name, value]) => (
              <div key={name} style={SUM}>
                <dt className='vui-card-text'>{name}</dt>
                <dd style={{ margin: 0 }}>{formatVND(value)}</dd>
              </div>
            ))}
            <div style={{ ...SUM, paddingBlockStart: 'var(--vui-space-1)', borderBlockStart: '1px solid var(--vui-color-border-strong)' }}>
              <dt>Tổng cộng</dt>
              <dd style={{ margin: 0, fontSize: 'var(--vui-font-size-heading)', fontWeight: 'var(--vui-font-weight-bold)' }}>{formatVND(total)}</dd>
            </div>
          </dl>
        </div>
        {Number.isSafeInteger(total) && total >= 0 && (
          <p style={{ margin: 0 }}>
            <span className='vui-card-text'>Số tiền bằng chữ: </span>
            <strong>{docSoTienVND(total)}.</strong>
          </p>
        )}
        {note && <div className='vui-card-text'>{note}</div>}
        <div data-invoice-actions='' style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--vui-space-2)' }}>
          <Button variant='secondary' onClick={print}>
            In hoá đơn
          </Button>
          {actions}
        </div>
      </div>
    </Card>
  )
}
