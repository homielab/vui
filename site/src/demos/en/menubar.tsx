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
  const [done, setDone] = useState('nothing yet')
  const [photos, setPhotos] = useState(true)
  const [order, setOrder] = useState('generation')

  return (
    <div style={{ display: 'grid', gap: '0.75rem', justifyItems: 'start' }}>
      <Menubar aria-label='Family book menus'>
        <MenubarMenu>
          <MenubarTrigger>File</MenubarTrigger>
          <MenubarContent>
            <MenubarItem shortcut={['Ctrl', 'N']} keyshortcuts='Control+N' onClick={() => setDone('Add a member')}>
              Add a member
            </MenubarItem>
            <MenubarItem shortcut={['Ctrl', 'S']} keyshortcuts='Control+S' onClick={() => setDone('Save')}>
              Save
            </MenubarItem>
            <MenubarSub>
              <MenubarSubTrigger>Export the family book</MenubarSubTrigger>
              <MenubarSubContent>
                <MenubarItem onClick={() => setDone('Export PDF')}>PDF file</MenubarItem>
                <MenubarItem onClick={() => setDone('Export picture')}>Picture of the tree</MenubarItem>
                <MenubarItem onClick={() => setDone('Export GEDCOM')}>GEDCOM</MenubarItem>
              </MenubarSubContent>
            </MenubarSub>
            <MenubarSeparator />
            <MenubarItem shortcut={['Ctrl', 'P']} keyshortcuts='Control+P' onClick={() => setDone('Print')}>
              Print
            </MenubarItem>
          </MenubarContent>
        </MenubarMenu>
        <MenubarMenu>
          <MenubarTrigger>Edit</MenubarTrigger>
          <MenubarContent>
            <MenubarItem shortcut={['Ctrl', 'Z']} keyshortcuts='Control+Z' onClick={() => setDone('Undo')}>
              Undo
            </MenubarItem>
            <MenubarItem disabled>Redo</MenubarItem>
            <MenubarSeparator />
            <MenubarItem tone='danger' onClick={() => setDone('Remove from tree')}>
              Remove from tree
            </MenubarItem>
          </MenubarContent>
        </MenubarMenu>
        <MenubarMenu>
          <MenubarTrigger>View</MenubarTrigger>
          <MenubarContent>
            <MenubarCheckboxItem checked={photos} onCheckedChange={setPhotos}>
              Show portraits
            </MenubarCheckboxItem>
            <MenubarSeparator />
            <MenubarRadioGroup value={order} onValueChange={(value) => setOrder(String(value))}>
              <MenubarLabel>Sort by</MenubarLabel>
              <MenubarRadioItem value='generation'>Generation</MenubarRadioItem>
              <MenubarRadioItem value='birth-year'>Year of birth</MenubarRadioItem>
              <MenubarRadioItem value='name'>Name</MenubarRadioItem>
            </MenubarRadioGroup>
          </MenubarContent>
        </MenubarMenu>
      </Menubar>
      <p style={{ margin: 0 }}>
        Last picked: <output>{done}</output>
      </p>
    </div>
  )
}
