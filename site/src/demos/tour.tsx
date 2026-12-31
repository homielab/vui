import { useState } from 'react'

import { Button } from '@/components/ui/button'
import { SearchInput } from '@/components/ui/search-input'
import { Tour } from '@/components/ui/tour'

export default function TourDemo() {
  const [open, setOpen] = useState(false)
  return (
    <div
      style={{
        display: 'grid',
        gap: '1rem',
        inlineSize: '100%',
        maxInlineSize: '20rem'
      }}>
      <div id='tour-search'>
        <SearchInput label='Tìm thành viên' />
      </div>
      <Button id='tour-add' variant='secondary'>
        Thêm thành viên
      </Button>
      <Button onClick={() => setOpen(true)}>Xem hướng dẫn</Button>
      <Tour
        open={open}
        onOpenChange={setOpen}
        steps={[
          {
            target: '#tour-search',
            title: 'Tìm người trong họ',
            children: 'Gõ không dấu cũng ra: "duc" tìm thấy Đức.'
          },
          {
            target: '#tour-add',
            title: 'Thêm người mới',
            children: 'Mỗi người gắn với cha mẹ của họ trên cây.'
          },
          {
            title: 'Vậy là đủ để bắt đầu',
            children: 'Mở lại hướng dẫn này bất cứ lúc nào trong mục Trợ giúp.'
          }
        ]}
      />
    </div>
  )
}
