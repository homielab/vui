import { CalendarIcon, FileTextIcon, HouseIcon } from '@/components/ui/icons'
import { NavMenuGroup, NavMenuItem, NavMenuSub } from '@/components/ui/nav-menu'
import {
  Sidebar,
  SidebarBody,
  SidebarHeader,
  SidebarNav,
  SidebarTitle,
  SidebarTrigger
} from '@/components/ui/sidebar'

export default function SidebarDemo() {
  return (
    <div style={{ display: 'flex', blockSize: 360 }}>
      <Sidebar>
        <SidebarHeader>
          <SidebarTitle>Quán Sen</SidebarTitle>
          <SidebarTrigger />
        </SidebarHeader>
        <SidebarBody>
          <SidebarNav label='Chính'>
            <NavMenuGroup>
              <NavMenuItem href='#' icon={<HouseIcon size={16} />} current>
                Tổng quan
              </NavMenuItem>
              <NavMenuItem href='#' icon={<CalendarIcon size={16} />}>
                Đặt bàn
              </NavMenuItem>
              <NavMenuSub label='Sổ sách' icon={<FileTextIcon size={16} />}>
                <NavMenuItem href='#'>Hoá đơn</NavMenuItem>
                <NavMenuItem href='#'>Chi phí</NavMenuItem>
              </NavMenuSub>
            </NavMenuGroup>
          </SidebarNav>
        </SidebarBody>
      </Sidebar>
      <main style={{ flex: 1, padding: 'var(--vui-space-5)' }}>Tổng quan</main>
    </div>
  )
}
