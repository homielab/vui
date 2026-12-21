import { useState } from 'react'

import { Resizable, ResizablePanel } from '@/components/ui/resizable'

const pad = { padding: '0.75rem 1rem' }

export default function ResizableDemo() {
  const [sizes, setSizes] = useState([30, 70])

  return (
    <div style={{ display: 'grid', gap: '0.75rem' }}>
      <Resizable style={{ blockSize: '18rem' }} onSizesChange={setSizes}>
        <ResizablePanel defaultSize={30} min={20} max={50} collapsible label='Các chi' style={pad}>
          <strong>Các chi</strong>
          <p>Chi trưởng · Chi hai · Chi ba</p>
        </ResizablePanel>
        <ResizablePanel min={40}>
          <Resizable orientation='vertical'>
            <ResizablePanel defaultSize={60} min={30} label='Thành viên' style={pad}>
              <strong>Vạn Văn Minh</strong>
              <p>Đời thứ 7, chi trưởng. Sinh năm Canh Ngọ (1990).</p>
            </ResizablePanel>
            <ResizablePanel min={20} style={pad}>
              <strong>Ghi chú</strong>
              <p>Giỗ cụ tổ: 12 tháng Ba âm lịch.</p>
            </ResizablePanel>
          </Resizable>
        </ResizablePanel>
      </Resizable>
      <p style={{ margin: 0 }}>
        Khung trái: <output>{Math.round(sizes[0])}%</output>
      </p>
    </div>
  )
}
