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
          <SidebarTitle>Lotus Café</SidebarTitle>
          <SidebarTrigger />
        </SidebarHeader>
        <SidebarBody>
          <SidebarNav label='Main'>
            <NavMenuGroup>
              <NavMenuItem href='#' icon={<HouseIcon size={16} />} current>
                Overview
              </NavMenuItem>
              <NavMenuItem href='#' icon={<CalendarIcon size={16} />}>
                Bookings
              </NavMenuItem>
              <NavMenuSub label='Books' icon={<FileTextIcon size={16} />}>
                <NavMenuItem href='#'>Invoices</NavMenuItem>
                <NavMenuItem href='#'>Costs</NavMenuItem>
              </NavMenuSub>
            </NavMenuGroup>
          </SidebarNav>
        </SidebarBody>
      </Sidebar>
      <main style={{ flex: 1, padding: 'var(--vui-space-5)' }}>Overview</main>
    </div>
  )
}
