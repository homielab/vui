import { useState } from 'react'

import { timKhongDau } from '@/lib/vi'
import { SearchInput } from '@/components/ui/search-input'

const people = [
  'Vạn Văn Phúc',
  'Vạn Thị Lan',
  'Nguyễn Thị Hoà',
  'Trần Đức Bình',
  'Lê Ánh Tuyết'
]

export default function SearchInputDemo() {
  const [query, setQuery] = useState('')
  const found = people.filter((name) => timKhongDau(name, query))
  return (
    <div style={{ inlineSize: '100%', maxInlineSize: '20rem' }}>
      <SearchInput
        label='Tìm thành viên'
        hideLabel
        placeholder='Thử gõ "duc" hoặc "tuyet"'
        onSearch={setQuery}
      />
      <p role='status' style={{ margin: '0.75rem 0 0' }}>
        {found.length ? found.join(', ') : 'Không thấy ai tên như vậy.'}
      </p>
    </div>
  )
}
