import { Invoice } from '@/components/invoice'

export default function InvoiceDemo() {
  return (
    <Invoice
      number='HD-2012'
      date='2026-12-20'
      seller={{ name: 'Hàng Quê', address: '12 Hàng Bồ, phường Hoàn Kiếm, Hà Nội', taxCode: '0123456789', phone: '0912 345 678' }}
      buyer={{ name: 'Vạn Thị Sen', address: '45 Lê Lợi, phường Sài Gòn, Thành phố Hồ Chí Minh', phone: '0987 654 321' }}
      items={[
        { id: 'am-chen', name: 'Bộ ấm chén Bát Tràng men ngọc', unit: 'bộ', quantity: 1, price: 450000 },
        { id: 'che', name: 'Chè shan tuyết Suối Giàng, gói 200 g', unit: 'gói', quantity: 2, price: 180000 },
        { id: 'non', name: 'Nón lá làng Chuông', unit: 'chiếc', quantity: 3, price: 85000 }
      ]}
      taxRate={8}
      paid
    />
  )
}
