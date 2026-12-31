import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'
import {
  BoldIcon,
  ItalicIcon,
  LinkIcon,
  UnderlineIcon
} from '@/components/ui/icons'
import {
  Toolbar,
  ToolbarButton,
  ToolbarGroup,
  ToolbarSeparator,
  ToolbarToggle
} from '@/components/ui/toolbar'

export default function ToolbarDemo() {
  return (
    <Toolbar aria-label='Định dạng chữ'>
      <ToolbarGroup aria-label='Kiểu chữ'>
        <ToolbarToggle icon={<BoldIcon />} aria-label='Đậm' defaultPressed />
        <ToolbarToggle icon={<ItalicIcon />} aria-label='Nghiêng' />
        <ToolbarToggle icon={<UnderlineIcon />} aria-label='Gạch chân' />
      </ToolbarGroup>
      <ToolbarSeparator />
      <ToolbarButton icon={<LinkIcon />}>Liên kết</ToolbarButton>
      <DropdownMenu>
        <ToolbarButton render={<DropdownMenuTrigger />}>Thêm…</ToolbarButton>
        <DropdownMenuContent>
          <DropdownMenuItem>Chèn ảnh</DropdownMenuItem>
          <DropdownMenuItem>Chèn bảng</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </Toolbar>
  )
}
