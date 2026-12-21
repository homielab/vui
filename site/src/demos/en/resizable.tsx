import { useState } from 'react'

import { Resizable, ResizablePanel } from '@/components/ui/resizable'

const pad = { padding: '0.75rem 1rem' }

export default function ResizableDemo() {
  const [sizes, setSizes] = useState([30, 70])

  return (
    <div style={{ display: 'grid', gap: '0.75rem' }}>
      <Resizable locale='en' style={{ blockSize: '18rem' }} onSizesChange={setSizes}>
        <ResizablePanel defaultSize={30} min={20} max={50} collapsible label='Branches' style={pad}>
          <strong>Branches</strong>
          <p>Eldest · Second · Third</p>
        </ResizablePanel>
        <ResizablePanel min={40}>
          <Resizable locale='en' orientation='vertical'>
            <ResizablePanel defaultSize={60} min={30} label='Member' style={pad}>
              <strong>Vạn Văn Minh</strong>
              <p>7th generation, eldest branch. Born in the year Canh Ngọ (1990).</p>
            </ResizablePanel>
            <ResizablePanel min={20} style={pad}>
              <strong>Notes</strong>
              <p>The founder's death anniversary: the 12th of the third lunar month.</p>
            </ResizablePanel>
          </Resizable>
        </ResizablePanel>
      </Resizable>
      <p style={{ margin: 0 }}>
        Left panel: <output>{Math.round(sizes[0])}%</output>
      </p>
    </div>
  )
}
