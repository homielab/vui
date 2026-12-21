import { useState } from 'react'

import {
  Menubar,
  MenubarCheckboxItem,
  MenubarContent,
  MenubarItem,
  MenubarLabel,
  MenubarMenu,
  MenubarRadioGroup,
  MenubarRadioItem,
  MenubarSeparator,
  MenubarSub,
  MenubarSubContent,
  MenubarSubTrigger,
  MenubarTrigger
} from '@/components/ui/menubar'

export default function MenubarDemo() {
  const [done, setDone] = useState('chưa có')
  const [photos, setPhotos] = useState(true)
  const [order, setOrder] = useState('doi')

  return (
    <div style={{ display: 'grid', gap: '0.75rem', justifyItems: 'start' }}>
      <Menubar aria-label='Menu của sổ gia phả'>
        <MenubarMenu>
          <MenubarTrigger>Tệp</MenubarTrigger>
          <MenubarContent>
            <MenubarItem shortcut={['Ctrl', 'N']} keyshortcuts='Control+N' onClick={() => setDone('Thêm thành viên')}>
              Thêm thành viên
            </MenubarItem>
            <MenubarItem shortcut={['Ctrl', 'S']} keyshortcuts='Control+S' onClick={() => setDone('Lưu')}>
              Lưu
            </MenubarItem>
            <MenubarSub>
              <MenubarSubTrigger>Xuất gia phả</MenubarSubTrigger>
              <MenubarSubContent>
                <MenubarItem onClick={() => setDone('Xuất PDF')}>Tệp PDF</MenubarItem>
                <MenubarItem onClick={() => setDone('Xuất ảnh')}>Ảnh cây gia phả</MenubarItem>
                <MenubarItem onClick={() => setDone('Xuất GEDCOM')}>GEDCOM</MenubarItem>
              </MenubarSubContent>
            </MenubarSub>
            <MenubarSeparator />
            <MenubarItem shortcut={['Ctrl', 'P']} keyshortcuts='Control+P' onClick={() => setDone('In')}>
              In
            </MenubarItem>
          </MenubarContent>
        </MenubarMenu>
        <MenubarMenu>
          <MenubarTrigger>Sửa</MenubarTrigger>
          <MenubarContent>
            <MenubarItem shortcut={['Ctrl', 'Z']} keyshortcuts='Control+Z' onClick={() => setDone('Hoàn tác')}>
              Hoàn tác
            </MenubarItem>
            <MenubarItem disabled>Làm lại</MenubarItem>
            <MenubarSeparator />
            <MenubarItem tone='danger' onClick={() => setDone('Gỡ khỏi cây')}>
              Gỡ khỏi cây
            </MenubarItem>
          </MenubarContent>
        </MenubarMenu>
        <MenubarMenu>
          <MenubarTrigger>Xem</MenubarTrigger>
          <MenubarContent>
            <MenubarCheckboxItem checked={photos} onCheckedChange={setPhotos}>
              Hiện ảnh chân dung
            </MenubarCheckboxItem>
            <MenubarSeparator />
            <MenubarRadioGroup value={order} onValueChange={(value) => setOrder(String(value))}>
              <MenubarLabel>Xếp theo</MenubarLabel>
              <MenubarRadioItem value='doi'>Đời</MenubarRadioItem>
              <MenubarRadioItem value='nam-sinh'>Năm sinh</MenubarRadioItem>
              <MenubarRadioItem value='ten'>Tên</MenubarRadioItem>
            </MenubarRadioGroup>
          </MenubarContent>
        </MenubarMenu>
      </Menubar>
      <p style={{ margin: 0 }}>
        Vừa chọn: <output>{done}</output>
      </p>
    </div>
  )
}
